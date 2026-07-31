export interface UserRef {
  id: string;
  name: string | null;
  email: string;
}

export interface FormFields {
  email: string;
  password: string;
}

export interface Task {
  id: string;
  title: string;
  status: TaskStatus;
  priority?: string;
  dueDate?: Date | string;
  description: string;
  project?: {
    id: string;
    name: string;
    description: string;
  };
  assignees?: { user: UserRef }[];
  comments?: TaskComment[];
}

export interface TaskComment {
  id: string;
  content: string;
  createdAt: string;
  author?: UserRef;
}

export interface ProjectMember {
  id: string;
  role: string;
  user: UserRef;
}

export interface Project {
  id: string;
  name: string;
  description: string;
  owner?: UserRef;
  tasks?: Task[];
}

export interface ProjectWithDetails extends Project {
  owner: UserRef;
  members: ProjectMember[];
  _count: { tasks: number };
  userRole: string | null;
}

export interface DashboardStats {
  tasks: {
    total: number;
    urgent: number;
    overdue: number;
    byStatus: Record<string, number>;
  };
  projects: { total: number };
}

export interface CreateProjectForm {
  title: string;
  description: string;
  contributors: string[];
}

export interface CreateTaskForm {
  title: string;
  description: string;
  dueDate: string;
  status: TaskStatus;
  assigneeIds: string[];
}

export const TASK_STATUSES = ['TODO', 'IN_PROGRESS', 'DONE', 'CANCELLED'] as const;

export type TaskStatus = (typeof TASK_STATUSES)[number];
