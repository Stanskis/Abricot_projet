import { Task } from '@/types/types';
import { statusColorMap, statusLabelMap } from '@/lib/taskUtils';
import Link from 'next/link';
import Image from 'next/image';

export default function TaskCardKanban({ task }: { task: Task }) {
  return (
    <div className="group bg-white border-2 border-gray-100 rounded-xl p-6 flex flex-col gap-6 hover:shadow-xl hover:shadow-gray-200/50 transition-all duration-300">
      <div className="flex flex-wrap justify-between items-start gap-3">
        <div className="flex flex-col gap-1 min-w-0">
          <h4 className="text-base font-bold text-gray-900 leading-tight">
            {task.title}
          </h4>
          <p className="text-sm text-gray-500 line-clamp-1">
            {task.description ?? 'Description'}
          </p>
        </div>
        <span
          className={`text-sm font-medium px-4 py-1.5 rounded-full whitespace-nowrap ${statusColorMap[task.status] ?? 'text-blue-600 bg-blue-50'}`}
        >
          {statusLabelMap[task.status] ?? task.status}
        </span>
      </div>
      <div className="flex flex-wrap items-center gap-x-2 gap-y-2 text-xs text-gray-600 font-medium">
        <div className="flex items-center min-w-0 max-w-full">
          <Image
            src="/svg/FolderIcon.svg"
            alt="Kanban"
            width={15}
            height={15}
            className="mr-1 shrink-0"
          />{' '}
          <span className="truncate">{task.project?.name ?? 'Nom du projet'}</span>
        </div>
        <span className="text-gray-600 hidden sm:inline">|</span>
        <div className="flex items-center shrink-0">
          <Image
            src="/svg/CalendarIcon.svg"
            alt="Kanban"
            width={15}
            height={15}
            className="mr-1"
          />{' '}
          {task.dueDate ? new Date(task.dueDate).toLocaleDateString('fr-FR') : 'date'}
        </div>
        <span className="text-gray-600 hidden sm:inline">|</span>
        <div className="flex items-center shrink-0">
          <Image
            src="/svg/CommentIcon.svg"
            alt="Kanban"
            width={15}
            height={15}
            className="mr-2"
          />{' '}
          {task.comments?.length ?? 0}
        </div>
      </div>
      <div className="flex justify-start pt-2">
        <Link href={`/projets/${task.project?.id ?? ''}`}>
          <button className="bg-gray-900 text-white text-sm font-medium px-8 py-2 rounded-lg hover:bg-gray-700 transition-colors cursor-pointer">
            Voir
          </button>
        </Link>
      </div>
    </div>
  );
}
