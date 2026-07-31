'use client';
import { useState, useRef, useEffect } from 'react';
import Image from 'next/image';
import { Task } from '@/types/types';
import Comment from '@/components/comments/Comment';
import { statusLabelMap, statusColorMap } from '@/lib/taskUtils';
import { getInitials } from '@/utils/utils';

export default function ProjetCard({ task }: { task: Task }) {
  const [commentsOpen, setCommentsOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setEditOpen(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  return (
    <div className="border border-gray-100 rounded-xl overflow-hidden ">
      <div className="px-5 py-4">
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2 flex-wrap min-w-0">
            <span className="text-sm font-semibold text-gray-900 break-words">
              {task.title}
            </span>
            <span
              className={`text-xs font-medium px-2.5 py-0.5 rounded-full whitespace-nowrap ${
                statusColorMap[task.status] ?? 'text-gray-500 bg-gray-100'
              }`}
            >
              {statusLabelMap[task.status] ?? task.status}
            </span>
          </div>
          <div className="relative shrink-0" ref={menuRef}>
            <button
              className="text-gray-400 hover:text-gray-600 transition-colors flex-shrink-0 cursor-pointer"
              onClick={() => setEditOpen((prev) => !prev)}
            >
              <Image src="/svg/MoreIcon.svg" alt="More" width={40} height={40} />
            </button>

            {editOpen && (
              <div className="absolute right-0 top-10 z-10 bg-white border border-gray-100 rounded-xl shadow-lg py-1 w-36">
                <button className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors">
                  Modifier
                </button>
                <button className="w-full text-left px-4 py-2 text-sm text-red-500 hover:bg-red-50 transition-colors">
                  Supprimer
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Description */}
        {task.description && (
          <p className="text-xs text-gray-400 break-words">{task.description}</p>
        )}

        {/* Échéance */}
        <div className="flex items-center gap-1.5 mt-3">
          <span className="text-xs text-gray-400">Échéance :</span>
          <span className="inline-flex items-center gap-1 text-xs text-gray-600">
            <svg
              width="12"
              height="12"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <rect x="3" y="4" width="18" height="18" rx="2" />
              <line x1="16" y1="2" x2="16" y2="6" />
              <line x1="8" y1="2" x2="8" y2="6" />
              <line x1="3" y1="10" x2="21" y2="10" />
            </svg>
            {task.dueDate
              ? new Date(task.dueDate).toLocaleDateString('fr-FR', {
                  day: 'numeric',
                  month: 'long',
                })
              : '—'}
          </span>
        </div>

        {/* Assignees */}
        {task.assignees && task.assignees.length > 0 && (
          <div className="flex items-center gap-2 mt-3 flex-wrap">
            <span className="text-xs text-gray-400">Assigné à :</span>
            {task.assignees.map((a) => (
              <span
                key={a.user.id}
                className="inline-flex items-center gap-1.5 text-xs bg-gray-50 text-gray-600 border border-gray-200 rounded-full px-2 py-0.5"
              >
                <span className="w-4 h-4 rounded-full bg-indigo-500 inline-flex items-center justify-center text-white text-[8px] font-bold shrink-0">
                  {getInitials(a.user.name)}
                </span>
                {a.user.name}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Comments toggle */}
      <button
        onClick={() => setCommentsOpen(!commentsOpen)}
        className="w-full flex items-center justify-between px-5 py-3 border-t border-gray-100 text-xs text-gray-500 hover:bg-gray-50 transition-colors"
      >
        <span>Commentaires ({task.comments?.length ?? 0})</span>
        <svg
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          className={`transition-transform shrink-0 ${commentsOpen ? 'rotate-180' : ''}`}
        >
          <polyline points="18 15 12 9 6 15" />
        </svg>
      </button>

      {/* Comments list */}
      {commentsOpen && (
        <Comment
          comments={task.comments ?? []}
          projectId={task.project?.id ?? ''}
          taskId={task.id}
        />
      )}
    </div>
  );
}
