'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { projectsApi } from '@/lib/api';
import { ProjectWithDetails } from '@/types/types';

export default function ProjetsList() {
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [projects, setProjects] = useState<ProjectWithDetails[]>([]);

  useEffect(() => {
    async function loadProjects(): Promise<void> {
      try {
        const response = await projectsApi.getProjects();
        setProjects(response.projects ?? response ?? []);
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : 'Erreur');
      } finally {
        setLoading(false);
      }
    }
    loadProjects();
  }, []);

  if (loading) return <div className="p-8 text-center">Chargement...</div>;
  if (error) return <div className="p-8 text-red-600 text-center" role="alert">Erreur: {error}</div>;

  return (
    <>
      {projects.length === 0 ? (
        <p className="text-gray-400 text-center py-20">Aucun projet trouvé</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 w-full">
          {projects.map((project) => {
            const allMembers = [
              {
                id: 'owner',
                name: project.owner.name ?? project.owner.email,
                isOwner: true,
              },
              ...project.members.map((m) => ({
                id: m.id,
                name: m.user.name ?? m.user.email,
                isOwner: false,
              })),
            ];

            return (
              <Link
                href={`/projets/${project.id}`}
                key={project.id}
                className="block h-full"
              >
                <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow cursor-pointer flex flex-col h-full min-h-[320px]">
                  <div className="mb-6 h-[90px] overflow-hidden">
                    <h2 className="font-bold text-gray-900 text-lg mb-2 line-clamp-1 overflow-hidden text-ellipsis whitespace-nowrap">
                      {project.name}
                    </h2>
                    <p className="text-gray-500 text-sm leading-relaxed line-clamp-2 overflow-hidden">
                      {project.description ?? 'Description'}
                    </p>
                  </div>

                  <div className="space-y-3">
                    <div className="flex justify-between items-center text-xs font-medium">
                      <span className="text-gray-500">Tâches</span>
                      <span className="text-gray-900">{project._count.tasks}</span>
                    </div>
                    <div className="w-full bg-gray-100 h-1.5 rounded-full overflow-hidden">
                      <div className="bg-black h-full w-0" />
                    </div>
                    <p className="text-gray-500 text-xs font-medium">
                      {project._count.tasks} tâche{project._count.tasks !== 1 ? 's' : ''}{' '}
                      au total
                    </p>
                  </div>

                  <div className="mt-auto pt-6 flex flex-col gap-2">
                    <span className="text-xs text-gray-500">
                      Équipe ({allMembers.length})
                    </span>
                    <div className="flex flex-wrap gap-1 items-center">
                      {allMembers.slice(0, 2).map((m) => (
                        <span
                          key={m.id}
                          className={`text-xs font-bold px-2 py-1 rounded-md truncate max-w-[160px] ${
                            m.isOwner
                              ? 'bg-orange-50 text-orange-800'
                              : 'bg-gray-100 text-gray-700'
                          }`}
                        >
                          {m.name}
                          {m.isOwner ? ' · Propriétaire' : ''}
                        </span>
                      ))}
                      {allMembers.length > 2 && (
                        <span className="text-xs font-bold px-2 py-1 rounded-md bg-gray-100 text-gray-400">
                          +{allMembers.length - 2}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </>
  );
}
