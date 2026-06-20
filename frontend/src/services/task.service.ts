import { Space, Folder, List, Task, CreateTaskDto, UpdateTaskDto, TaskStatus } from '../types/task';

import api from './api';

class TaskService {
  // Spaces
  async getSpaces(): Promise<Space[]> {
    const response = await api.get('/spaces');
    return response.data;
  }

  async createSpace(data: Partial<Space>): Promise<Space> {
    const response = await api.post('/spaces', data);
    return response.data;
  }

  // Folders
  async createFolder(data: Partial<Folder>): Promise<Folder> {
    const response = await api.post('/folders', data);
    return response.data;
  }

  // Lists
  async getLists(folderId: string): Promise<List[]> {
    const response = await api.get(`/lists?folderId=${folderId}`);
    return response.data;
  }

  async createList(data: Partial<List>): Promise<List> {
    const response = await api.post('/lists', data);
    return response.data;
  }

  // Tasks
  async getTasks(query?: { listId?: string; status?: TaskStatus }): Promise<Task[]> {
    const response = await api.get('/tasks', { params: query });
    return response.data;
  }

  async getTask(id: string): Promise<Task> {
    const response = await api.get(`/tasks/${id}`);
    return response.data;
  }

  async createTask(data: CreateTaskDto): Promise<Task> {
    const response = await api.post('/tasks', data);
    return response.data;
  }

  async updateTask(id: string, data: UpdateTaskDto): Promise<Task> {
    const response = await api.patch(`/tasks/${id}`, data);
    return response.data;
  }

  async updateTaskStatus(id: string, status: string): Promise<Task> {
    const response = await api.patch(`/tasks/${id}/status`, { status });
    return response.data;
  }

  async reorderTasks(listId: string, tasks: { id: string; position: number }[]): Promise<void> {
    await api.post('/tasks/reorder', { listId, tasks });
  }

  async deleteTask(id: string): Promise<void> {
    await api.delete(`/tasks/${id}`);
  }

  async bulkUpdateStatus(ids: string[], status: string): Promise<void> {
    await api.patch('/tasks/bulk/status', { ids, status });
  }

  async bulkDelete(ids: string[]): Promise<void> {
    await api.post('/tasks/bulk/delete', { ids });
  }
}

const taskService = new TaskService();
export default taskService;
