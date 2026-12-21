'use client';
import { useState, useRef, useEffect, KeyboardEvent } from 'react';
import { TaskComment, UserRef } from '@/types/types';
import { authApi, commentsApi } from '@/lib/api';

interface CommentProps {
  comments: TaskComment[];
  projectId: string;
  taskId: string;
}

export default function Comment({
  comments: initialComments,
  projectId,
  taskId,
}: CommentProps) {
  const [comments, setComments] = useState<TaskComment[]>(initialComments);
  const [draft, setDraft] = useState('');
  const [loading, setLoading] = useState(false);
  const [currentUser, setCurrentUser] = useState<UserRef | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    authApi
      .getProfile()
      .then((res) => setCurrentUser(res.user ?? null))
      .catch(() => null);
  }, []);

  async function submitComment() {
    const trimmed = draft.trim();
    if (!trimmed || loading) return;

    setLoading(true);
    try {
      const res = await commentsApi.createComment(projectId, taskId, trimmed);
      setComments((prev) => [...prev, res.comment]);
      setDraft('');
      textareaRef.current?.focus();
    } catch (err) {
      console.error("Erreur lors de l'envoi du commentaire:", err);
    } finally {
      setLoading(false);
    }
  }

  function handleKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      submitComment();
    }
  }

  return (
    <div className="border-t border-gray-100 bg-gray-50">
      {/* List */}
      <div className="px-5 pt-3 pb-2 space-y-2">
        {comments.length > 0 ? (
          comments.map((comment) => (
            <div key={comment.id} className="text-xs text-gray-600 break-words">
              <span className="font-medium">{comment.author?.name ?? 'Utilisateur'}</span>
              <span className="text-gray-600 mx-1">·</span>
              {comment.content}
            </div>
          ))
        ) : (
          <p className="text-xs text-gray-600">Aucun commentaire</p>
        )}
      </div>

      {/* Input */}
      <div className="px-5 pb-3 pt-1">
        <textarea
          ref={textareaRef}
          rows={1}
          value={draft}
          onChange={(e) => {
            setDraft(e.target.value);
            e.target.style.height = 'auto';
            e.target.style.height = `${e.target.scrollHeight}px`;
          }}
          onKeyDown={handleKeyDown}
          placeholder="Écrire un commentaire…"
          disabled={loading}
          className="w-full resize-none text-xs text-gray-700 bg-white border border-gray-500 rounded-lg px-3 py-2 outline-none focus:border-orange-400 focus:ring-1 focus:ring-orange-100 transition-all placeholder:text-gray-600 leading-relaxed overflow-hidden disabled:opacity-50"
        />
        {draft.trim() && (
          <div className="flex items-center justify-between mt-1.5">
            <div className="flex gap-1.5">
              <button
                onClick={() => setDraft('')}
                disabled={loading}
                className="px-2.5 py-1 text-[11px] text-gray-500 hover:text-gray-700 rounded-md hover:bg-gray-100 transition-colors disabled:opacity-50 cursor-pointer"
              >
                Annuler
              </button>
              <button
                onClick={submitComment}
                disabled={loading}
                className="px-2.5 py-1 text-[11px] font-medium bg-orange-500 text-white rounded-md hover:bg-orange-600 transition-colors disabled:opacity-70 cursor-pointer"
              >
                {loading ? '…' : 'Envoyer'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
