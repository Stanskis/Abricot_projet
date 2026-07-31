'use client';
import { useState, useRef, useEffect } from 'react';
import Image from 'next/image';
import { statusColorMap, statusLabelMap } from '@/lib/taskUtils';
import { projectsApi } from '@/lib/api';
import { ProjectMember, UserRef, Task } from '@/types/types';

interface Props {
  projectId: string;
  members: ProjectMember[];
  owner: UserRef;
  tasks: Task[];
  onClose: () => void;
  onCreated: () => void;
}

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

interface GeneratedTask {
  title: string;
  description?: string;
  status: string;
  dueDate?: string;
  assignees: { id: string; name: string }[];
}

export default function CreateTaskAiModal({
  projectId,
  members,
  owner,
  tasks,
  onClose,
  onCreated,
}: Props) {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'assistant',
      content:
        'Décrivez les tâches que vous souhaitez ajouter. Je peux en créer plusieurs à la fois !',
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [pendingTasks, setPendingTasks] = useState<GeneratedTask[] | null>(null);
  const [saving, setSaving] = useState(false);
  const chatRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (chatRef.current) {
      chatRef.current.scrollTop = chatRef.current.scrollHeight;
    }
  }, [messages, loading, pendingTasks]);

  const sendMessage = async () => {
    const val = input.trim();
    if (!val || loading) return;

    const newMessages: Message[] = [...messages, { role: 'user', content: val }];
    setMessages(newMessages);
    setInput('');
    setLoading(true);
    setPendingTasks(null);

    try {
      const result = await projectsApi.generateAiTasks(projectId, {
        message: val,
        history: newMessages.slice(-8),
      });

      setMessages((prev) => [...prev, { role: 'assistant', content: result.reply }]);

      if (result.tasks && result.tasks.length > 0) {
        setPendingTasks(result.tasks);
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: 'Une erreur est survenue. Veuillez réessayer.' },
      ]);
    } finally {
      setLoading(false);
    }
  };
  const handleAccept = async () => {
    if (!pendingTasks) return;
    setSaving(true);
    try {
      await Promise.all(
        pendingTasks.map((task) =>
          projectsApi.createTask(projectId, {
            title: task.title,
            description: task.description ?? '',
            status: task.status,
            dueDate: task.dueDate,
            assigneeIds: task.assignees.map((a) => a.id),
          }),
        ),
      );
      setPendingTasks(null);
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: `✓ ${pendingTasks.length} tâche${pendingTasks.length > 1 ? 's' : ''} ajoutée${pendingTasks.length > 1 ? 's' : ''} ! Voulez-vous en ajouter d'autres ?`,
        },
      ]);
      onCreated();
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: 'Erreur lors de la création des tâches.' },
      ]);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/20 backdrop-blur-sm">
      <div
        className="bg-white rounded-2xl shadow-xl w-full max-w-md mx-4 flex flex-col overflow-hidden"
        style={{ height: '580px' }}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 pt-5 pb-0 flex-shrink-0">
          <div className="flex items-center gap-2 text-lg font-semibold text-gray-900">
            <span className="text-orange-500">✦</span>
            Créer une tâche
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors text-lg leading-none cursor-pointer"
          >
            ✕
          </button>
        </div>

        {/* Chat */}
        <div
          ref={chatRef}
          className="flex-1 overflow-y-auto px-5 py-4 flex flex-col gap-3"
        >
          {messages.map((msg, i) => (
            <div
              key={i}
              className={`flex gap-2.5 items-start ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}
            >
              {msg.role === 'assistant' ? (
                <div className="w-7 h-7 rounded-full bg-orange-500 flex items-center justify-center text-white text-xs flex-shrink-0">
                  ✦
                </div>
              ) : (
                <div className="w-7 h-7 rounded-full bg-gray-200 flex items-center justify-center text-gray-500 text-xs flex-shrink-0">
                  M
                </div>
              )}
              <div
                className={`px-3.5 py-2.5 text-sm leading-relaxed max-w-xs ${
                  msg.role === 'user'
                    ? 'bg-orange-500 text-white rounded-xl rounded-tr-sm'
                    : 'bg-gray-50 border border-gray-100 text-gray-700 rounded-xl rounded-tl-sm'
                }`}
              >
                {msg.content}
              </div>
            </div>
          ))}

          {/* Typing indicator */}
          {loading && (
            <div className="flex gap-2.5 items-start">
              <div className="w-7 h-7 rounded-full bg-orange-500 flex items-center justify-center text-white text-xs flex-shrink-0">
                ✦
              </div>
              <div className="bg-gray-50 border border-gray-100 rounded-xl rounded-tl-sm px-3.5 py-3 flex gap-1 items-center">
                {[0, 1, 2].map((i) => (
                  <span
                    key={i}
                    className="w-1.5 h-1.5 rounded-full bg-gray-300 animate-bounce"
                    style={{ animationDelay: `${i * 0.15}s` }}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Task cards */}
          {pendingTasks && (
            <div className="flex flex-col gap-2 ml-9">
              {pendingTasks.map((task, i) => (
                <div
                  key={i}
                  className="bg-white border border-gray-200 rounded-xl p-3 flex flex-col gap-1.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-gray-900">
                      {task.title}
                    </span>
                    <span
                      className={`text-[10px] font-medium px-2 py-0.5 rounded-full ${statusColorMap[task.status]}`}
                    >
                      {statusLabelMap[task.status]}
                    </span>
                  </div>
                  {task.description && (
                    <p className="text-xs text-gray-500 leading-snug">
                      {task.description}
                    </p>
                  )}
                  {task.dueDate && (
                    <p className="text-xs text-gray-400">
                      Échéance : {new Date(task.dueDate).toLocaleDateString('fr-FR')}
                    </p>
                  )}
                  {task.assignees && task.assignees.length > 0 && (
                    <p className="text-xs text-gray-400">
                      Assigné à : {task.assignees.map((a) => a.name).join(', ')}
                    </p>
                  )}
                </div>
              ))}
              <div className="flex gap-2 mt-1">
                <button
                  onClick={handleAccept}
                  disabled={saving}
                  className="bg-gray-900 hover:bg-gray-700 text-white text-xs font-medium px-4 py-2 rounded-lg transition-colors disabled:opacity-50 cursor-pointer"
                >
                  {saving
                    ? 'Ajout...'
                    : `✓ Ajouter ${pendingTasks.length > 1 ? `les ${pendingTasks.length} tâches` : 'la tâche'}`}
                </button>
                <button
                  onClick={() => setPendingTasks(null)}
                  className="bg-gray-100 hover:bg-gray-200 text-gray-600 text-xs font-medium px-4 py-2 rounded-lg transition-colors cursor-pointer"
                >
                  Annuler
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Input */}
        <div className="px-4 pb-4 pt-2 flex-shrink-0 border-t border-gray-50">
          <div className="flex items-center gap-2 bg-gray-50 border border-gray-200 rounded-full px-4 py-2 focus-within:border-orange-400 focus-within:ring-2 focus-within:ring-orange-50 transition-all">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
              placeholder="Décrivez les tâches que vous souhaitez ajouter..."
              className="flex-1 bg-transparent text-sm text-gray-800 outline-none placeholder:text-gray-400"
            />
            <button
              onClick={sendMessage}
              disabled={loading || !input.trim()}
              className="w-8 h-8 rounded-full bg-orange-500 hover:bg-orange-600 disabled:opacity-40 flex items-center justify-center text-white transition-colors flex-shrink-0 cursor-pointer"
            >
              <Image src="/svg/AiIcon.svg" alt="IA" width={12} height={12} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
