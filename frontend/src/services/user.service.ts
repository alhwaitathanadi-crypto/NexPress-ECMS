import { User } from '../types/task';

import api from './api';

class UserService {
  async getUsers(params?: { role?: string; search?: string }): Promise<{ items: User[], total: number }> {
    const response = await api.get('/users', { params });
    // Adjust based on backend response shape
    return response.data;
  }

  async getMe(): Promise<User> {
    const response = await api.get('/users/me');
    return response.data;
  }
}

const userService = new UserService();
export default userService;
