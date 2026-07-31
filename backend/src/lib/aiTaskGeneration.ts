import { generateText, Output, APICallError, NoObjectGeneratedError } from 'ai';
import { mistral } from '@ai-sdk/mistral';
import { z } from 'zod';
import { AiResponse, VALID_STATUSES } from '../types';

// Schéma requis par Output.object() (Vercel AI SDK, via generateText) pour la génération structurée.
export const aiResponseSchema = z.object({
  reply: z.string(),
  tasks: z
    .array(
      z.object({
        title: z.string(),
        description: z.string().optional(),
        status: z.enum(VALID_STATUSES),
        dueDate: z.string().optional(),
        assigneeNames: z.array(z.string()).optional(),
      }),
    )
    .nullable(),
});

export function isValidAiResponse(data: any): data is AiResponse {
  if (typeof data !== 'object' || data === null) return false;
  if (typeof data.reply !== 'string') return false;
  if (data.tasks === null) return true;
  if (!Array.isArray(data.tasks)) return false;
  return data.tasks.every((t: any) => {
    if (typeof t.title !== 'string' || !t.title.trim()) return false;
    if (t.description !== undefined && typeof t.description !== 'string') return false;
    if (!VALID_STATUSES.includes(t.status)) return false;
    if (typeof t.dueDate !== 'string' || isNaN(Date.parse(t.dueDate))) return false;
    if (t.assigneeNames !== undefined) {
      if (!Array.isArray(t.assigneeNames)) return false;
      if (!t.assigneeNames.every((n: any) => typeof n === 'string')) return false;
    }
    return true;
  });
}

/** Le modèle n'a pas renvoyé un JSON exploitable / conforme au schéma. */
export class AiUnparsableResponseError extends Error {
  constructor(
    message: string,
    public readonly cause?: unknown,
  ) {
    super(message);
    this.name = 'AiUnparsableResponseError';
  }
}

/** Erreur côté fournisseur (Mistral) : quota, 5xx, réseau, etc. */
export class AiServiceError extends Error {
  constructor(
    message: string,
    public readonly statusCode?: number,
  ) {
    super(message);
    this.name = 'AiServiceError';
  }
}

export interface GenerateAiTaskReplyParams {
  systemMessage: string;
  history: { role: 'user' | 'assistant'; content: string }[];
  userMessage: string;
  abortSignal: AbortSignal;
}

/**
 * Appelle Mistral via le Vercel AI SDK et retourne l'objet structuré brut
 * (non encore validé métier — voir isValidAiResponse ci-dessus).
 * Lève AiUnparsableResponseError / AiServiceError en cas d'échec ; les erreurs
 * d'abort (timeout) remontent telles quelles pour être gérées par l'appelant.
 */
export async function generateAiTaskReply({
  systemMessage,
  history,
  userMessage,
  abortSignal,
}: GenerateAiTaskReplyParams): Promise<unknown> {
  try {
    const { output } = await generateText({
      model: mistral('mistral-small-latest'),
      output: Output.object({ schema: aiResponseSchema }),
      system: systemMessage,
      messages: [...history, { role: 'user', content: userMessage }],
      temperature: 0.3,
      maxOutputTokens: 2000,
      abortSignal,
    });
    return output;
  } catch (err) {
    if (NoObjectGeneratedError.isInstance(err)) {
      throw new AiUnparsableResponseError('AI returned unparsable content', err);
    }
    if (APICallError.isInstance(err)) {
      throw new AiServiceError(`Mistral API error: ${err.message}`, err.statusCode);
    }
    throw err;
  }
}
