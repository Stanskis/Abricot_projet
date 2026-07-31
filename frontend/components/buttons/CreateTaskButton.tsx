'use client';
import { useState } from 'react';
import { ProjectWithDetails } from '@/types/types';
import CreateTaskModal from '@/components/modals/CreateTaskModal';

interface ButtonProps {
  project: ProjectWithDetails;
  disabled?: boolean;
  onCreated?: () => void;
}

export default function CreateTaskButton({ project, disabled, onCreated }: ButtonProps) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        disabled={disabled}
        className="bg-black text-white px-6 py-4 md:px-2 md:py-4 sm:px-2 sm:py-4 rounded-xl font-semibold text-sm hover:bg-gray-800/90 transition-all shadow-lg active:scale-95 cursor-pointer disabled:opacity-50"
      >
        Créer une tâche
      </button>

      {open && (
        <CreateTaskModal
          projectId={project.id}
          members={project.members}
          owner={project.owner}
          onClose={() => setOpen(false)}
          onCreated={() => {
            setOpen(false);
            onCreated?.();
          }}
        />
      )}
    </>
  );
}
