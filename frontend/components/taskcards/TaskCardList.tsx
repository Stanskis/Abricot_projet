import { Task } from '@/types/types';
import { statusColorMap, statusLabelMap } from '@/lib/taskUtils';
import Link from 'next/link';
import Image from 'next/image';

export default function TaskCardList({ task }: { task: Task }) {
  return (
    <div className="group bg-white border border-gray-200 rounded-md p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 hover:shadow-md transition-all duration-200">
      <div className="flex flex-col space-y-4 min-w-0">
        <div>
          <h4 className="text-base font-bold text-gray-900">{task.title}</h4>
          <p className="text-sm text-gray-500">{task.description ?? 'Description'}</p>
        </div>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 pt-2">
          <div className="flex items-center text-xs text-gray-600 min-w-0">
            <Image
              src="/svg/FolderIcon.svg"
              alt="Kanban"
              width={15}
              height={15}
              className="mr-2 shrink-0"
            />{' '}
            <span className="truncate">{task.project?.name ?? 'Nom du projet'}</span>
          </div>
          <span className="text-gray-600 hidden sm:inline">|</span>
          <div className="flex items-center text-xs text-gray-600">
            <Image
              src="/svg/CalendarIcon.svg"
              alt="Kanban"
              width={15}
              height={15}
              className="mr-2 shrink-0"
            />{' '}
            {task.dueDate ? new Date(task.dueDate).toLocaleDateString('fr-FR') : 'date'}
          </div>
          <span className="text-gray-600 hidden sm:inline">|</span>
          <div className="flex items-center text-xs text-gray-600">
            <Image
              src="/svg/CommentIcon.svg"
              alt="Kanban"
              width={15}
              height={15}
              className="mr-2 shrink-0"
            />{' '}
            {task.comments?.length ?? 0}
          </div>
        </div>
      </div>
      <div className="flex flex-row sm:flex-col items-center sm:items-end justify-between sm:justify-start gap-3 sm:gap-6 sm:space-y-0 shrink-0">
        <span
          className={`text-sm font-medium tracking-wider px-3 py-1 rounded-full whitespace-nowrap ${statusColorMap[task.status] ?? 'text-blue-600 bg-blue-50'}`}
        >
          {statusLabelMap[task.status] ?? task.status}
        </span>
        <Link href={`/projets/${task.project?.id ?? ''}`}>
          <button className="bg-gray-900 text-white text-sm font-medium px-8 py-2 rounded-lg hover:bg-gray-700 transition-colors cursor-pointer">
            Voir
          </button>
        </Link>
      </div>
    </div>
  );
}
