'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { projectsApi, usersApi } from '@/lib/api';
import { ProjectWithDetails, ProjectMember, UserRef } from '@/types/types';
import { getInitials } from '@/utils/utils';

interface Props {
  project: ProjectWithDetails;
  onClose: () => void;
  onUpdated: (updated: ProjectWithDetails) => void;
}

export default function EditProjectModal({ project, onClose, onUpdated }: Props) {
  const [name, setName] = useState(project.name);
  const [description, setDescription] = useState(project.description ?? '');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const router = useRouter();

  // Contributors
  const [members, setMembers] = useState<ProjectMember[]>(project.members);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<UserRef[]>([]);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [memberLoading, setMemberLoading] = useState<string | null>(null);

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

  const filteredResults = searchResults.filter(
    (u) => !members.find((m) => m.user.id === u.id) && u.id !== project.owner.id,
  );

  const handleAddMember = async (user: UserRef) => {
    setMemberLoading(user.id);
    try {
      await projectsApi.addContributor(project.id, user.email);
      setMembers((prev) => [...prev, { id: user.id, role: 'CONTRIBUTOR', user }]);
      setSearchQuery('');
      setSearchResults([]);
      setDropdownOpen(false);
    } catch (err: any) {
      setError(err.message || 'Erreur');
    } finally {
      setMemberLoading(null);
    }
  };

  const handleRemoveMember = async (member: ProjectMember) => {
    setMemberLoading(member.user.id);
    try {
      await projectsApi.removeContributor(project.id, member.user.id);
      setMembers((prev) => prev.filter((m) => m.user.id !== member.user.id));
    } catch (err: any) {
      setError(err.message || 'Erreur');
    } finally {
      setMemberLoading(null);
    }
  };

  const handleSubmit = async () => {
    if (!name.trim()) {
      setError('Le titre est requis');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const res = await projectsApi.updateProject(project.id, {
        name: name.trim(),
        description: description.trim(),
      });
      onUpdated(res.project ?? res);
      router.refresh();
      onClose();
    } catch (err: any) {
      setError(err.message || 'Erreur lors de la mise à jour');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/20 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-xl w-full md:max-w-md min-h-[400px] mx-4 p-8 relative">
        <button
          onClick={onClose}
          className="absolute top-5 right-5 text-gray-400 hover:text-gray-600 transition-colors cursor-pointer"
        >
          ✕
        </button>

        <h2 className="text-xl font-bold text-gray-900 mb-6">Modifier le projet</h2>

        <div className="space-y-5">
          {/* Titre */}
          <div>
            <label className="block text-sm text-gray-700 mb-1.5">Titre*</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-orange-400 focus:ring-1 focus:ring-orange-100 transition-all"
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm text-gray-700 mb-1.5">Description</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-orange-400 focus:ring-1 focus:ring-orange-100 transition-all"
            />
          </div>

          {/* Contributeurs */}
          <div>
            <label className="block text-sm text-gray-700 mb-1.5">Contributeurs</label>

            {/* Liste actuelle */}
            {members.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-2">
                {members.map((member) => (
                  <span
                    key={member.user.id}
                    className="inline-flex items-center gap-1.5 text-xs bg-gray-50 text-gray-600 border border-gray-200 rounded-full pl-1.5 pr-2 py-1"
                  >
                    <span className="w-5 h-5 rounded-full bg-indigo-500 inline-flex items-center justify-center text-white text-[9px] font-bold">
                      {getInitials(member.user.name)}
                    </span>
                    {member.user.name ?? member.user.email}
                    <button
                      onClick={() => handleRemoveMember(member)}
                      disabled={memberLoading === member.user.id}
                      className="ml-0.5 text-gray-400 hover:text-red-500 transition-colors cursor-pointer"
                    >
                      ✕
                    </button>
                  </span>
                ))}
              </div>
            )}

            {/* Dropdown ajout */}
            <div className="relative">
              <div
                className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm flex items-center justify-between cursor-pointer"
                onClick={() => setDropdownOpen(!dropdownOpen)}
              >
                <span className="text-gray-400">Ajouter un collaborateur</span>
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
                <div className="absolute z-10 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg z-150">
                  <div className="p-2 border-b border-gray-100">
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => handleSearch(e.target.value)}
                      className="w-full px-2 py-1.5 text-sm outline-none"
                      onClick={(e) => e.stopPropagation()}
                      autoFocus
                    />
                  </div>
                  <div className="max-h-40 overflow-y-auto divide-y divide-gray-50">
                    {filteredResults.map((user) => (
                      <button
                        key={user.id}
                        onClick={() => handleAddMember(user)}
                        disabled={memberLoading === user.id}
                        className="w-full flex items-center gap-2.5 px-3 py-2 hover:bg-gray-50 text-left text-sm text-gray-700 cursor-pointer disabled:opacity-50"
                      >
                        <span className="w-5 h-5 rounded-full bg-indigo-500 inline-flex items-center justify-center text-white text-[9px] font-bold flex-shrink-0">
                          {getInitials(user.name)}
                        </span>
                        {user.name ?? user.email}
                      </button>
                    ))}
                    {searchQuery.length >= 2 && filteredResults.length === 0 && (
                      <p className="text-xs text-gray-400 text-center py-3">
                        Aucun résultat
                      </p>
                    )}
                    {searchQuery.length < 2 && (
                      <p className="text-xs text-gray-400 text-center py-3">
                        Tapez au moins 2 caractères...
                      </p>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>

          {error && <p className="text-red-500 text-xs">{error}</p>}

          <button
            onClick={handleSubmit}
            disabled={loading}
            className="px-5 py-2.5 bg-gray-900 hover:bg-gray-700 disabled:opacity-50 text-white text-sm font-medium rounded-xl transition-colors cursor-pointer"
          >
            Enregistrer
          </button>
        </div>
      </div>
    </div>
  );
}
