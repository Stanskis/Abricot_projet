'use client';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { projectsApi, usersApi } from '@/lib/api';
import { UserRef } from '@/types/types';

interface Props {
  onClose: () => void;
  onCreated: () => void;
}

interface CreateProjectForm {
  title: string;
  description: string;
}

export default function CreateProjectModal({ onClose, onCreated }: Props) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<CreateProjectForm>({
    defaultValues: {
      title: '',
      description: '',
    },
  });

  const [apiError, setApiError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<UserRef[]>([]);
  const [selectedUsers, setSelectedUsers] = useState<UserRef[]>([]);
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const handleSearch = async (query: string) => {
    setSearchQuery(query);

    if (query.length < 2) {
      setSearchResults([]);
      return;
    }

    try {
      const res = await usersApi.search(query);
      setSearchResults(res.users ?? res ?? []);
    } catch {
      setSearchResults([]);
    }
  };

  const filteredResults = searchResults.filter((user) =>
    (user.name ?? user.email).toLowerCase().includes(searchQuery.toLowerCase()),
  );

  const toggleUser = (user: UserRef) => {
    setSelectedUsers((prev) =>
      prev.some((u) => u.id === user.id)
        ? prev.filter((u) => u.id !== user.id)
        : [...prev, user],
    );
  };

  const onSubmit = async (data: CreateProjectForm) => {
    setApiError('');

    try {
      await projectsApi.createProject({
        name: data.title.trim(),
        description: data.description.trim(),
        contributors: selectedUsers.map((u) => u.email),
      });

      onCreated();
      onClose();
    } catch (err: any) {
      setApiError(err.message || 'Erreur lors de la création');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/20 backdrop-blur-sm">
      <div className="relative w-full max-w-md mx-4 rounded-2xl bg-white p-8 shadow-xl">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-5 right-5 cursor-pointer text-gray-600 transition-colors hover:text-gray-600"
        >
          ✕
        </button>

        <h2 className="mb-6 text-xl font-bold text-gray-900">Créer un projet</h2>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <div>
            <label className="mb-1.5 block text-sm text-gray-700">Titre*</label>

            <input
              type="text"
              {...register('title', {
                required: 'Le titre est requis',
              })}
              className="w-full rounded-lg border border-gray-500 px-3 py-2.5 text-sm outline-none transition-all focus:border-orange-400 focus:ring-1 focus:ring-orange-100"
            />

            {errors.title && (
              <p className="mt-1 text-xs text-red-600">{errors.title.message}</p>
            )}
          </div>

          <div>
            <label className="mb-1.5 block text-sm text-gray-700">Description*</label>

            <input
              type="text"
              {...register('description', {
                required: 'La description est requise',
              })}
              className="w-full rounded-lg border border-gray-500 px-3 py-2.5 text-sm outline-none transition-all focus:border-orange-400 focus:ring-1 focus:ring-orange-100"
            />

            {errors.description && (
              <p className="mt-1 text-xs text-red-600">{errors.description.message}</p>
            )}
          </div>

          <div>
            <label className="mb-1.5 block text-sm text-gray-700">Contributeurs</label>

            <div className="relative">
              <div
                className="flex w-full cursor-pointer items-center justify-between rounded-lg border border-gray-500 px-3 py-2.5 text-sm"
                onClick={() => setDropdownOpen((prev) => !prev)}
              >
                <span className="text-gray-600">
                  {selectedUsers.length
                    ? selectedUsers.map((u) => u.name ?? u.email).join(', ')
                    : 'Choisir un ou plusieurs collaborateurs'}
                </span>

                <svg
                  width="12"
                  height="12"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <polyline points="6 9 12 15 18 9" />
                </svg>
              </div>

              {dropdownOpen && (
                <div className="absolute z-10 mt-1 w-full rounded-lg border border-gray-500 bg-white shadow-lg">
                  <div className="border-b border-gray-100 p-2">
                    <input
                      type="text"
                      placeholder="Rechercher un utilisateur..."
                      value={searchQuery}
                      onClick={(e) => e.stopPropagation()}
                      onChange={(e) => handleSearch(e.target.value)}
                      className="w-full px-2 py-1.5 text-sm outline-none"
                    />
                  </div>

                  <div className="max-h-40 overflow-y-auto divide-y divide-gray-50">
                    {filteredResults.map((user) => (
                      <label
                        key={user.id}
                        className="flex cursor-pointer items-center gap-2.5 px-3 py-2 hover:bg-gray-50"
                      >
                        <input
                          type="checkbox"
                          checked={selectedUsers.some((u) => u.id === user.id)}
                          onChange={() => toggleUser(user)}
                          className="accent-orange-500"
                        />

                        <span className="text-sm text-gray-700">
                          {user.name ?? user.email}
                        </span>
                      </label>
                    ))}

                    {searchQuery.length >= 2 && filteredResults.length === 0 && (
                      <p className="py-3 text-center text-xs text-gray-600">
                        Aucun résultat
                      </p>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>

          {apiError && <p className="text-xs text-red-600">{apiError}</p>}

          <button
            type="submit"
            disabled={isSubmitting}
            className="cursor-pointer rounded-xl bg-gray-200 px-5 py-2.5 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-300 disabled:opacity-50"
          >
            {isSubmitting ? 'Création...' : '+ Ajouter un projet'}
          </button>
        </form>
      </div>
    </div>
  );
}
