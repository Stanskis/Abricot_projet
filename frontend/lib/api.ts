import type { FormFields } from '@/types/types';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

async function fetchWithAuth(endpoint: string, options: RequestInit = {}) {
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers,
    credentials: 'include',
  });

  if (response.status === 401 && !endpoint.startsWith('/auth/')) {
    if (typeof window !== 'undefined') {
      window.location.href = '/auth/login';
    }
  }

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.message);
  }

  const data = await response.json();
  return data.data || data;
}

export const authApi = {
  signup: (data: FormFields) =>
    fetchWithAuth('/auth/register', { method: 'POST', body: JSON.stringify(data) }),
  login: (data: FormFields) =>
    fetchWithAuth('/auth/login', { method: 'POST', body: JSON.stringify(data) }),
  logout: () => fetchWithAuth('/auth/logout', { method: 'POST' }),
  getProfile: () => fetchWithAuth('/auth/profile', { method: 'GET' }),
  updateProfile: (data: { name?: string; email?: string }) =>
    fetchWithAuth('/auth/profile', { method: 'PUT', body: JSON.stringify(data) }),
  updatePassword: (data: { currentPassword: string; newPassword: string }) =>
    fetchWithAuth('/auth/password', { method: 'PUT', body: JSON.stringify(data) }),
};

export const dashboardApi = {
  getStats: () => fetchWithAuth('/dashboard/stats', { method: 'GET' }),
  getAssignedTasks: () => fetchWithAuth('/dashboard/assigned-tasks', { method: 'GET' }),
  getProjectsWithTasks: () =>
    fetchWithAuth('/dashboard/projects-with-tasks', { method: 'GET' }),
};

export const projectsApi = {
  getProjects: () => fetchWithAuth('/projects', { method: 'GET' }),
  getProject: (id: string) => fetchWithAuth(`/projects/${id}`, { method: 'GET' }),
  getTasks: (projectId: string) => fetchWithAuth(`/projects/${projectId}/tasks`),
  createTask: (
    projectId: string,
    data: {
      title: string;
      description: string;
      dueDate?: string;
      status: string;
      assigneeIds: string[];
    },
  ) =>
    fetchWithAuth(`/projects/${projectId}/tasks`, {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  // Ai tasks
  generateAiTasks: (
    projectId: string,
    data: { message: string; history: { role: string; content: string }[] },
  ) =>
    fetchWithAuth(`/projects/${projectId}/ai-tasks`, {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  createProject: (data: { name: string; description: string; contributors?: string[] }) =>
    fetchWithAuth('/projects', { method: 'POST', body: JSON.stringify(data) }),
  updateProject: (id: string, data: { name?: string; description?: string }) =>
    fetchWithAuth(`/projects/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  addContributor: (projectId: string, email: string) =>
    fetchWithAuth(`/projects/${projectId}/contributors`, {
      method: 'POST',
      body: JSON.stringify({ email }),
    }),
  removeContributor: (projectId: string, userId: string) =>
    fetchWithAuth(`/projects/${projectId}/contributors/${userId}`, {
      method: 'DELETE',
    }),
};

export const usersApi = {
  search: (query: string) =>
    fetchWithAuth(`/users/search?query=${encodeURIComponent(query)}`),
};

export const commentsApi = {
  createComment: (projectId: string, taskId: string, content: string) =>
    fetchWithAuth(`/projects/${projectId}/tasks/${taskId}/comments`, {
      method: 'POST',
      body: JSON.stringify({ content }),
    }),
  getComments: (projectId: string, taskId: string) =>
    fetchWithAuth(`/projects/${projectId}/tasks/${taskId}/comments`, { method: 'GET' }),
  updateComment: (
    projectId: string,
    taskId: string,
    commentId: string,
    content: string,
  ) =>
    fetchWithAuth(`/projects/${projectId}/tasks/${taskId}/comments/${commentId}`, {
      method: 'PUT',
      body: JSON.stringify({ content }),
    }),
  deleteComment: (projectId: string, taskId: string, commentId: string) =>
    fetchWithAuth(`/projects/${projectId}/tasks/${taskId}/comments/${commentId}`, {
      method: 'DELETE',
    }),
};
