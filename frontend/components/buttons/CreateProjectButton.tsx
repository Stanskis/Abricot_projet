'use client';
import { useState } from 'react';
import CreateProjectModal from '@/components/modals/CreateProjectModal';

interface ButtonProps {
  disabled?: boolean;
}

export default function CreateProjectButton({ disabled }: ButtonProps) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        disabled={disabled}
        className="bg-black text-white px-6 py-4 rounded-xl font-semibold text-sm hover:bg-gray-800/90 transition-all shadow-lg active:scale-95 cursor-pointer disabled:opacity-50"
      >
        + Créer un projet
      </button>

      {open && (
        <CreateProjectModal
          onClose={() => setOpen(false)}
          onCreated={() => setOpen(false)}
        />
      )}
    </>
  );
}
