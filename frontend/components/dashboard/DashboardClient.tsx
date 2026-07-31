'use client';
import { useState, useEffect } from 'react';
import { dashboardApi, authApi } from '@/lib/api';
import { DashboardStats, Task, Project, UserRef } from '@/types/types';
import TaskCardList from '@/components/taskcards/TaskCardList';
import TaskCardKanban from '@/components/taskcards/TaskCardKanban';
import { statusLabelMap } from '@/lib/taskUtils';
import Image from 'next/image';
import CreateProjectButton from '@/components/buttons/CreateProjectButton';
import CreateProjectModal from '../modals/CreateProjectModal';

export default function DashboardClient() {
  const [userData, setUserData] = useState<UserRef | null>(null);
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [view, setView] = useState<'list' | 'kanban'>('list');
  const [showCreateProject, setShowCreateProject] = useState(false);

  const filteredTasks = tasks.filter((task) =>
    task.title.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  useEffect(() => {
    async function loadData(): Promise<void> {
      try {
        const [profileResponse, statsResponse, tasksResponse, projectsResponse] =
          await Promise.all([
            authApi.getProfile(),
            dashboardApi.getStats(),
            dashboardApi.getAssignedTasks(),
            dashboardApi.getProjectsWithTasks(),
          ]);

        setUserData(profileResponse.data?.user ?? profileResponse.user ?? null);
        setStats(statsResponse.stats ?? statsResponse ?? null);
        setTasks(tasksResponse.tasks ?? tasksResponse ?? []);
        setProjects(projectsResponse.projects ?? projectsResponse ?? []);
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : 'Failed to load data');
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, []);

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
  if (!userData)
    return <div className="p-8 text-center">Données utilisateur non trouvées</div>;

  return (
    <div className="flex flex-col items-center w-full px-4 sm:px-6 py-8 sm:py-12 min-h-screen bg-gray-50">
      <div className="max-w-6xl w-full">
        <section className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 tracking-tight">
              Tableau de bord
            </h1>
            <p className="text-gray-500 mt-1">
              Bonjour {userData.name}, voici un aperçu de vos projets et tâches
            </p>
          </div>
          <CreateProjectButton />
          {showCreateProject && (
            <CreateProjectModal
              onClose={() => setShowCreateProject(false)}
              onCreated={() => {
                dashboardApi.getProjectsWithTasks().then((res) => {
                  setProjects(res.projects ?? res ?? []);
                });
              }}
            />
          )}
        </section>

        <section className="flex flex-col md:flex-row md:items-center justify-between mb-10 gap-4">
          <div
            className="inline-flex p-1 gap-3 w-fit"
            role="group"
            aria-label="Modes d'affichage"
          >
            <button
              onClick={() => setView('list')}
              aria-label="Afficher la liste des tâches"
              aria-pressed={view === 'list'}
              className={`flex items-center gap-2 px-3 py-2 text-sm font-medium rounded-md transition-all cursor-pointer ${
                view === 'list'
                  ? 'bg-orange-200 text-orange-500'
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
            <button
              onClick={() => setView('kanban')}
              aria-label="Afficher le tableau Kanban"
              aria-pressed={view === 'kanban'}
              className={`flex items-center gap-2 px-3 py-2 text-sm font-medium rounded-md transition-all cursor-pointer ${
                view === 'kanban'
                  ? 'bg-orange-200 text-orange-500'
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
              Kanban
            </button>
          </div>
        </section>

        {view === 'list' ? (
          <section className="flex flex-col space-y-4 border-2 border-gray-100 rounded-md px-4 sm:px-10 py-6 sm:py-8 bg-white">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
              <div>
                <h2 className="text-lg font-bold text-gray-900">Mes tâches assignées</h2>
                <p>Par ordre de priorité</p>
              </div>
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
            <div className="flex flex-col space-y-3">
              {filteredTasks.map((task) => (
                <TaskCardList key={task.id} task={task} />
              ))}
            </div>
          </section>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 items-start">
            {(['TODO', 'IN_PROGRESS', 'DONE'] as const).map((colStatus) => {
              const filtered = filteredTasks.filter((t) => t.status === colStatus);
              return (
                <div
                  key={colStatus}
                  className="p-4 rounded-xl space-y-4 bg-white border-2 border-gray-100"
                  aria-labelledby={`col-heading-${colStatus}`}
                >
                  <h3 id={`col-heading-${colStatus}`} className="font-bold text-gray-700">
                    {statusLabelMap[colStatus]}
                  </h3>
                  <div className="flex flex-col gap-3">
                    {filtered.map((task) => (
                      <TaskCardKanban key={task.id} task={task} />
                    ))}
                    {filtered.length === 0 && (
                      <p className="text-sm text-gray-400 text-center py-4">
                        Aucune tâche
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
