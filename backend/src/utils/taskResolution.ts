import { Document, VectorStoreIndex, MetadataMode } from 'llamaindex';
import prisma from '../lib/prisma';
import { STATUS_LABELS_FR, VALID_STATUSES, MemberCandidate } from '../types';

type TaskStatus = (typeof VALID_STATUSES)[number];

/**
 * Construit le contexte des tâches existantes les plus pertinentes pour le message
 * de l'utilisateur, via une recherche vectorielle (RAG) sur les tâches du projet.
 */
export async function buildExistingTasksContext(
  projectId: string,
  sanitizedMessage: string,
): Promise<string> {
  const existingTasksRaw = await prisma.task.findMany({
    where: { projectId },
    select: { id: true, title: true, status: true, description: true },
    orderBy: { createdAt: 'desc' },
    take: 200,
  });

  if (existingTasksRaw.length === 0) {
    return "Aucune tâche pour l'instant.";
  }

  const documents = existingTasksRaw.map(
    (t) =>
      new Document({
        text: `Tâche: ${t.title}\nStatut: ${STATUS_LABELS_FR[t.status as TaskStatus] ?? t.status}\nDescription: ${t.description ?? ''}`,
        id_: t.id,
      }),
  );

  // List to vector index
  // Document goes to Mistral Embedding Api, which returns a vector(embedding)
  const index = await VectorStoreIndex.fromDocuments(documents);

  // Retriever: returns the most similar nodes (ex 8)
  const retriever = index.asRetriever({ similarityTopK: 8 });

  // Search: user message converts to a vector, then gets compared with vectors of
  // existing tasks via cosine similarity. The closer the vectors, the more similar the tasks.
  const relevantNodes = await retriever.retrieve(sanitizedMessage);

  return relevantNodes.length
    ? relevantNodes
        .map((n) => `- ${n.node.getContent(MetadataMode.NONE).replace(/\n/g, ' ')}`) // Remove newlines, return only the text
        .join('\n')
    : 'Aucune tâche similaire trouvée.';
}

/**
 * Résout un nom libre donné par l'IA vers un vrai userId,
 * en appliquant les règles métier : owner peut assigner n'importe qui,
 * collaborator ne peut s'assigner qu'à lui-même.
 */
export function resolveAssignees(
  assigneeNames: string[] | undefined,
  candidates: MemberCandidate[],
  currentUserId: string,
  currentUserIsOwner: boolean,
): { id: string; name: string }[] {
  if (!assigneeNames || assigneeNames.length === 0) {
    const self = candidates.find((c) => c.id === currentUserId);
    return self ? [{ id: self.id, name: self.name ?? self.email }] : [];
  }

  const resolved: { id: string; name: string }[] = [];
  const seenIds = new Set<string>();

  for (const rawName of assigneeNames) {
    const query = rawName.trim().toLowerCase();
    if (!query) continue;

    const match = candidates.find((c) => {
      const name = (c.name ?? '').toLowerCase();
      const email = c.email.toLowerCase();

      if (name === query || email === query) return true;

      if (query.length > 2 && (name.includes(query) || email.includes(query))) {
        return true;
      }

      return false;
    });

    if (!match || seenIds.has(match.id)) continue;

    const allowed = currentUserIsOwner || match.id === currentUserId;
    if (!allowed) continue;

    resolved.push({ id: match.id, name: match.name ?? match.email });
    seenIds.add(match.id);
  }

  return resolved;
}
