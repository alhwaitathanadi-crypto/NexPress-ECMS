import api from './api';
import { Task } from '../types/task';

const TaskService = {
  getMyTasks: async (limit: number = 5): Promise<Task[]> => {
    const response = await api.get('/tasks', {
      params: { 
        limit,
        status: 'TODO,IN_PROGRESS' 
      }
    });
    return response.data;
  },

  getArticleTasks: async (articleId: string): Promise<Task[]> => {
    const response = await api.get('/tasks', {
      params: { articleId }
    });
    return response.data;
  },

  getAllTasks: async (): Promise<Task[]> => {
    const response = await api.get('/tasks');
    return response.data;
  },

  updateTaskStatus: async (taskId: string, status: string): Promise<Task> => {
    const response = await api.patch(`/tasks/${taskId}`, { status });
    return response.data;
  },
  
  getTaskById: async (taskId: string): Promise<Task> => {
    const response = await api.get(`/tasks/${taskId}`);
    return response.data;
  }
};

export default TaskService;
