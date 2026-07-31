'use client';
import { useState } from 'react';
import Image from 'next/image';
import { ProjectWithDetails } from '@/types/types';
import CreateTaskAiModal from '@/components/modals/CreateTaskAiModal';

interface ButtonProps {
  project: ProjectWithDetails;
  disabled?: boolean;
  onCreated?: () => void;
}

export default function CreateTaskAiButton({
  project,
  disabled,
  onCreated,
}: ButtonProps) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        disabled={disabled}
        className="flex items-center px-6 py-4 rounded-xl bg-orange-500 text-white text-sm font-semibold hover:bg-orange-600 transition-colors shadow-sm cursor-pointer"
      >
        <Image src="/svg/AiIcon.svg" alt="IA" width={21} height={21} className="mr-1" />{' '}
        IA
      </button>

      {open && (
        <CreateTaskAiModal
          projectId={project.id}
          members={project.members}
          owner={project.owner}
          tasks={project.tasks ?? []}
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
