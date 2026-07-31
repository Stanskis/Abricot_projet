'use client';
import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { projectsApi } from '@/lib/api';
import { ProjectWithDetails } from '@/types/types';
import { getInitials } from '@/utils/utils';
import Image from 'next/image';
import ProjetCard from '@/components/projetcard/ProjetCard';
import EditProjectModal from '@/components/modals/EditProjectModal';
import CreateTaskButton from '@/components/buttons/CreateTaskButton';
import CreateTaskAiButton from '@/components/buttons/CreateTaskAiButton';

export default function Projet() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [project, setProject] = useState<ProjectWithDetails | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [view, setView] = useState<'list' | 'calendar'>('list');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [showEdit, setShowEdit] = useState(false);

  async function reloadProject() {
    const [projectRes, tasksRes] = await Promise.all([
      projectsApi.getProject(id),
      projectsApi.getTasks(id),
    ]);
    const proj = projectRes.project ?? projectRes;
    proj.tasks = tasksRes.tasks ?? tasksRes ?? [];
    setProject(proj);
  }

  useEffect(() => {
    async function loadProject(): Promise<void> {
      try {
        const [projectRes, tasksRes] = await Promise.all([
          projectsApi.getProject(id),
          projectsApi.getTasks(id),
        ]);
        const proj = projectRes.project ?? projectRes;
        proj.tasks = tasksRes.tasks ?? tasksRes ?? [];
        setProject(proj);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Erreur');
      } finally {
        setLoading(false);
      }
    }
    loadProject();
  }, [id]);

  if (loading)
    return (
      <div className="p-8 text-center" role="status">
        Chargement...
      </div>
    );
  if (error)
    return (
      <div className="p-8 text-red-500 text-center" role="alert">
        Erreur: {error}
      </div>
    );
  if (!project) return <div className="p-8 text-center">Projet non trouvé</div>;

  const filteredTasks = (project.tasks ?? []).filter((task) =>
    task.title.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  return (
    <div className="flex flex-col items-center w-full px-4 sm:px-6 py-8 sm:py-12 min-h-screen bg-gray-50">
      <div className="max-w-6xl w-full">
        <div className="flex flex-col sm:flex-row gap-4 w-full">
          <div className="hidden sm:flex sm:flex-col gap-4 sm:w-12">
            <button
              onClick={() => router.back()}
              className="text-gray-400 hover:text-gray-600 cursor-pointer flex-shrink-0"
              aria-label="Retour à la page précédente"
            >
              <Image src="/svg/BackButton.svg" alt="" width={50} height={50} />
            </button>
          </div>

          <div className="flex-1 space-y-5">
            <section className="flex flex-col justify-between md:flex-row md:items-center gap-4">
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h1 className="text-2xl font-bold text-gray-900 tracking-tight break-words">
                    {project.name}
                  </h1>
                  <button
                    onClick={() => setShowEdit(true)}
                    className="text-xs text-orange-500 underline underline-offset-2 hover:text-orange-600 cursor-pointer"
                    aria-label="Modifier le nom du projet"
                  >
                    Modifier
                  </button>
                  {showEdit && (
                    <EditProjectModal
                      project={project}
                      onClose={() => setShowEdit(false)}
                      onUpdated={(updated) => setProject(updated)}
                    />
                  )}
                </div>
                <p className="text-gray-400 mt-1 text-sm">{project.description ?? '—'}</p>
              </div>
              <div className="flex items-center gap-2 flex-wrap md:flex-nowrap">
                <CreateTaskButton project={project} onCreated={reloadProject} />
                <CreateTaskAiButton project={project} onCreated={reloadProject} />
              </div>
            </section>

            {/* Contributors */}
            <div className="bg-gray-100 rounded-xl px-10 py-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 w-full">
              <div className="flex items-center gap-1.5">
                <span className="text-sm font-bold text-gray-700">Contributeurs</span>
                <span className="text-xs text-gray-500 font-normal">
                  {project.members.length + 1} personne
                  {project.members.length + 1 > 1 ? 's' : ''}
                </span>
              </div>
              <div className="flex items-center flex-wrap">
                {/* Owner */}
                <span className="inline-flex items-center gap-1 text-xs text-orange-600 px-2.5 py-1 font-medium">
                  <span className="w-6 h-6 rounded-full bg-user-icon inline-flex items-center justify-center text-black text-[10px] font-medium shrink-0">
                    {getInitials(project.owner.name)}
                  </span>
                  <span className="rounded-full bg-user-icon px-4 py-1 ">
                    Propriétaire
                  </span>
                </span>
                {/* Members */}
                {project.members.map((member) => (
                  <span
                    key={member.id}
                    className="inline-flex items-center gap-1 text-xs text-gray-600 px-2.5 py-1"
                  >
                    <span className="w-6 h-6 rounded-full bg-gray-200 inline-flex items-center justify-center text-black text-[10px] font-medium shrink-0">
                      {getInitials(member.user.name)}
                    </span>
                    <span className="rounded-full bg-gray-200 px-4 py-1 ">
                      {member.user.name}
                    </span>
                  </span>
                ))}
              </div>
            </div>

            {/* Tasks panel */}
            <div className="bg-white border border-gray-100 rounded-xl overflow-hidden max-w-6xl mx-auto w-full">
              {/* Tasks header */}
              <div className="px-10 py-6 border-b border-gray-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 flex-wrap">
                <div>
                  <h2 className="text-sm font-semibold text-gray-800">Tâches</h2>
                  <p className="text-xs text-gray-400 mt-0.5">Par ordre de priorité</p>
                </div>
                <div className="flex items-center gap-2 flex-wrap">
                  {/* View toggle */}
                  <div
                    className="flex gap-2 overflow-hidden"
                    role="group"
                    aria-label="Modes d'affichage des tâches"
                  >
                    {/* List view button */}
                    <button
                      onClick={() => setView('list')}
                      aria-label="Afficher la liste des tâches"
                      aria-pressed={view === 'list'}
                      className={`flex items-center gap-2 px-3 py-2 text-sm font-medium rounded-md transition-all cursor-pointer ${
                        view === 'list'
                          ? 'bg-user-icon text-orange-500'
                          : 'text-orange-500 bg-white hover:text-black'
                      }`}
                    >
                      <Image
                        src="/svg/ListImg.svg"
                        alt=""
                        width={15}
                        height={15}
                        className="mr-1"
                      />{' '}
                      Liste
                    </button>

                    {/* Calendar view button */}
                    <button
                      onClick={() => setView('calendar')}
                      aria-label="Afficher le calendrier des tâches"
                      aria-pressed={view === 'calendar'}
                      className={`flex items-center gap-2 px-3 py-2 text-sm font-medium rounded-md transition-all cursor-pointer ${
                        view === 'calendar'
                          ? 'bg-user-icon text-orange-500'
                          : 'text-orange-500 bg-white hover:text-black'
                      }`}
                    >
                      <Image
                        src="/svg/KanbanImg.svg"
                        alt=""
                        width={15}
                        height={15}
                        className="mr-1"
                      />{' '}
                      Calendrier
                    </button>
                  </div>

                  {/* Status filter placeholder */}
                  <button
                    className="flex items-center px-6 py-4 text-xs font-medium border border-gray-200 rounded-lg text-gray-500 hover:bg-gray-50 transition-colors whitespace-nowrap"
                    aria-label="Filtrer par statut"
                  >
                    <p className="m-1">Statut</p>
                    <svg
                      width="22"
                      height="22"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1"
                    >
                      <polyline points="6 9 12 15 18 9" />
                    </svg>
                  </button>

                  {/* Search */}
                  <div className="relative w-full md:w-[320px]">
                    <input
                      type="text"
                      placeholder="Rechercher une tâche"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full pr-10 pl-4 py-3.5 sm:py-4.5 bg-white border border-gray-200 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                      aria-label="Rechercher une tâche par titre"
                    />
                    <Image
                      src="/svg/SearchIcon.svg"
                      alt=""
                      width={15}
                      height={15}
                      className="mr-3 absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
                    />
                  </div>
                </div>
              </div>

              {/* Task list */}
              <div className="px-8 s:px-0 py-6 s:py-0 space-y-3">
                {view === 'calendar' ? (
                  <div className="text-center py-10 text-gray-400 text-sm" role="status">
                    Calendrier bientôt disponible
                  </div>
                ) : filteredTasks.length > 0 ? (
                  filteredTasks.map((task) => <ProjetCard key={task.id} task={task} />)
                ) : (
                  <div className="text-center py-10 text-gray-400 text-sm">
                    Aucune tâche trouvée
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
