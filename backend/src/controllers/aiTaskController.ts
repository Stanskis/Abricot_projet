import { Request, Response } from 'express';
import prisma from '../lib/prisma';
import { AuthRequest, ResolvedTask, MemberCandidate } from '../types';
import { sanitizeInput } from '../utils/utils';
import { buildSystemMessage } from '../lib/prompt';
import { hasProjectAccess, canCreateTasks, isProjectOwner } from '../utils/permissions';
import { sendSuccess, sendError, sendServerError } from '../utils/response';
import {
  generateAiTaskReply,
  isValidAiResponse,
  AiUnparsableResponseError,
  AiServiceError,
} from '../lib/aiTaskGeneration';
import { buildExistingTasksContext, resolveAssignees } from '../utils/taskResolution';

/*
 * Générer des tâches via IA (RAG: contexte du projet + Mistral)
 */
export const generateAiTasks = async (req: Request, res: Response): Promise<void> => {
  try {
    const projectId = req.params.id;
    const { message, history } = req.body;
    const authReq = req as AuthRequest;

    if (!authReq.user) {
      sendError(res, 'Utilisateur non authentifié', 'UNAUTHORIZED', 401);
      return;
    }

    if (!message || typeof message !== 'string' || !message.trim()) {
      sendError(res, 'Message requis', 'INVALID_MESSAGE', 400);
      return;
    }

    const hasAccess = await hasProjectAccess(authReq.user.id, projectId);
    if (!hasAccess) {
      sendError(res, 'Accès refusé au projet', 'FORBIDDEN', 403);
      return;
    }

    const canCreate = await canCreateTasks(authReq.user.id, projectId);
    if (!canCreate) {
      sendError(
        res,
        "Vous n'avez pas les permissions pour créer des tâches dans ce projet",
        'FORBIDDEN',
        403,
      );
      return;
    }

    // --- RETRIEVAL ---
    const project = await prisma.project.findUnique({
      where: { id: projectId },
      select: {
        ownerId: true,
        owner: { select: { id: true, name: true, email: true } },
        members: {
          select: { user: { select: { id: true, name: true, email: true } } },
        },
      },
    });

    if (!project) {
      sendError(res, 'Projet non trouvé', 'PROJECT_NOT_FOUND', 404);
      return;
    }

    const sanitizedMessage = sanitizeInput(message);
    const existingTasksContext = await buildExistingTasksContext(
      projectId,
      sanitizedMessage,
    );

    const candidates: MemberCandidate[] = [
      project.owner,
      ...project.members.map((m) => m.user),
    ];

    const currentUserIsOwner = await isProjectOwner(authReq.user.id, projectId);

    // --- AUGMENTATION ---
    const membersContext = currentUserIsOwner
      ? candidates.map((c) => `- ${c.name ?? c.email}`).join('\n')
      : `- ${authReq.user.name ?? authReq.user.email} (vous-même — en tant que collaborateur, vous ne pouvez assigner une tâche qu'à vous-même)`;

    const todayIso = new Date().toISOString().slice(0, 10);

    const safeHistory: { role: 'user' | 'assistant'; content: string }[] = Array.isArray(
      history,
    )
      ? history.slice(-8).map((h: any) => ({
          role: (h.role === 'assistant' ? 'assistant' : 'user') as 'user' | 'assistant',
          content: sanitizeInput(h.content || '', 500),
        }))
      : [];

    // console.log('DEBUG candidates:', JSON.stringify(candidates, null, 2));
    // console.log('DEBUG existingTasksContext:', existingTasksContext);
    // console.log('DEBUG safeHistory:', JSON.stringify(safeHistory, null, 2));

    const systemMessage = buildSystemMessage({
      existingTasksContext,
      membersContext,
      todayIso,
    });

    // --- GENERATION (via Vercel AI SDK) ---
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15000);

    let parsed: unknown;
    try {
      parsed = await generateAiTaskReply({
        systemMessage,
        history: safeHistory,
        userMessage: sanitizedMessage,
        abortSignal: controller.signal,
      });
    } catch (err) {
      if (err instanceof AiUnparsableResponseError) {
        console.error('Failed to parse AI JSON:', err.cause);
        sendSuccess(res, 'Réponse IA non exploitable', {
          reply: "Je n'ai pas compris, pouvez-vous reformuler ?",
          tasks: null,
        });
        return;
      }
      if (err instanceof AiServiceError) {
        console.error('Mistral API error:', err.message);
        sendError(res, 'Erreur du service IA', 'AI_SERVICE_ERROR', 502);
        return;
      }
      throw err;
    } finally {
      clearTimeout(timeout);
    }

    if (!isValidAiResponse(parsed)) {
      console.error('AI returned invalid schema:', parsed);
      sendSuccess(res, 'Réponse IA invalide', {
        reply: 'Une erreur est survenue, pouvez-vous réessayer ?',
        tasks: null,
      });
      return;
    }

    // console.log('DEBUG parsed.tasks:', JSON.stringify(parsed.tasks, null, 2));

    // --- RÉSOLUTION assigneeName -> assigneeIds (côté serveur, pas confiance en l'IA) ---
    const resolvedTasks: ResolvedTask[] | null = parsed.tasks
      ? parsed.tasks.map((t) => ({
          title: t.title.trim(),
          description: t.description?.trim(),
          status: t.status,
          dueDate: t.dueDate,
          assignees: resolveAssignees(
            t.assigneeNames,
            candidates,
            authReq.user!.id,
            currentUserIsOwner,
          ),
        }))
      : null;

    // console.log('DEBUG resolvedTasks:', JSON.stringify(resolvedTasks, null, 2));

    sendSuccess(res, 'Réponse IA générée', {
      reply: parsed.reply,
      tasks: resolvedTasks,
    });
  } catch (error: any) {
    if (error.name === 'AbortError') {
      console.warn('AI timeout');
      sendError(res, 'Le service IA a mis trop de temps à répondre', 'AI_TIMEOUT', 504);
      return;
    }
    console.error('Erreur lors de la génération IA:', error);
    sendServerError(res, 'Erreur lors de la génération IA');
  }
};
