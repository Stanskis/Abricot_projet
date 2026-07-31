'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { projectsApi } from '@/lib/api';
import { ProjectMember, UserRef } from '@/types/types';
import { statusColorMap, statusLabelMap } from '@/lib/taskUtils';
import { TASK_STATUSES } from '@/types/types';

interface Props {
  projectId: string;
  members: ProjectMember[];
  owner: UserRef;
  onClose: () => void;
  onCreated: () => void;
}

const STATUSES = ['TODO', 'IN_PROGRESS', 'DONE', 'CANCELLED'] as const;

interface CreateTaskForm {
  title: string;
  description: string;
  dueDate: string;
  status: string;
  assigneeIds: string[];
}

export default function CreateTaskModal({
  projectId,
  members,
  owner,
  onClose,
  onCreated,
}: Props) {
  const [apiError, setApiError] = useState('');

  const allMembers = [owner, ...members.map((m) => m.user)];

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<CreateTaskForm>({
    defaultValues: {
      title: '',
      description: '',
      dueDate: '',
      assigneeIds: [],
    },
  });

  const status = watch('status');
  const assigneeIds = watch('assigneeIds');

  const toggleAssignee = (id: string) => {
    if (assigneeIds.includes(id)) {
      setValue(
        'assigneeIds',
        assigneeIds.filter((a) => a !== id),
      );
    } else {
      setValue('assigneeIds', [...assigneeIds, id]);
    }
  };

  const onSubmit = async (data: CreateTaskForm) => {
    console.log('Submitting data:', data);
    setApiError('');
    try {
      await projectsApi.createTask(projectId, {
        title: data.title.trim(),
        description: data.description.trim(),
        dueDate: data.dueDate || undefined,
        status: data.status,
        assigneeIds: data.assigneeIds,
      });

      onCreated();
      onClose();
    } catch (err: any) {
      setApiError(err.message || 'Erreur lors de la création');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/20 backdrop-blur-sm">
      <div className="relative w-full max-w-md rounded-md bg-white p-8 shadow-xl">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-5 right-5 cursor-pointer text-gray-400 transition-colors hover:text-gray-600"
        >
          ✕
        </button>

        <h2 className="mb-6 text-xl font-bold text-gray-900">Créer une tâche</h2>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <input type="hidden" {...register('status')} />
          <div>
            <label className="mb-1.5 block text-sm text-gray-700">Titre*</label>

            <input
              {...register('title', {
                required: 'Le titre est requis',
              })}
              className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none transition-all focus:border-orange-400 focus:ring-1 focus:ring-orange-100"
            />

            {errors.title && (
              <p className="mt-1 text-xs text-red-500">{errors.title.message}</p>
            )}
          </div>

          <div>
            <label className="mb-1.5 block text-sm text-gray-700">Description</label>

            <input
              {...register('description')}
              className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none transition-all focus:border-orange-400 focus:ring-1 focus:ring-orange-100"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm text-gray-700">Échéance</label>

            <input
              type="date"
              {...register('dueDate')}
              className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none transition-all focus:border-orange-400 focus:ring-1 focus:ring-orange-100"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm text-gray-700">Assigné à :</label>

            <div className="max-h-36 overflow-y-auto rounded-lg border border-gray-200 divide-y divide-gray-100">
              {allMembers.map((user) => (
                <label
                  key={user.id}
                  className="flex cursor-pointer items-center gap-2.5 px-3 py-2 transition-colors hover:bg-gray-50"
                >
                  <input
                    type="checkbox"
                    checked={assigneeIds.includes(user.id)}
                    onChange={() => toggleAssignee(user.id)}
                    className="accent-orange-500"
                  />

                  <span className="text-sm text-gray-700">{user.name ?? user.email}</span>
                </label>
              ))}
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-sm text-gray-700">Statut :</label>

            <div className="flex gap-2">
              {STATUSES.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setValue('status', s)}
                  className={`cursor-pointer rounded-full px-3 py-1 text-xs font-medium transition-all ${
                    statusColorMap[s]
                  } ${
                    status === s ? 'ring-2 ring-orange-300 ring-offset-1' : 'opacity-50'
                  }`}
                >
                  {statusLabelMap[s]}
                </button>
              ))}
            </div>
          </div>

          {apiError && <p className="text-xs text-red-500">{apiError}</p>}

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-auto cursor-pointer rounded-xl bg-gray-200 px-5 py-2.5 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-300 disabled:opacity-50"
          >
            + Ajouter une tâche
          </button>
        </form>
      </div>
    </div>
  );
}
