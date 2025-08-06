import { api } from './api';

export interface Role {
  id: string;
  name: string;
  description: string;
  permissions: string[];
}

export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: string;
  createdAt: string;
}

export interface PermissionModule {
  id: string;
  name: string;
  permissions: string[];
}

export const roleService = {
  // Role endpoints
  async getAllRoles(): Promise<Role[]> {
    const response = await api.get<Role[]>('/roles');
    return response.data;
  },

  async getRoleById(id: string): Promise<Role> {
    const response = await api.get<Role>(`/roles/${id}`);
    return response.data;
  },

  async getPermissions(): Promise<PermissionModule[]> {
    const response = await api.get<PermissionModule[]>('/roles/permissions');
    return response.data;
  },

  // User endpoints
  async getAllUsers(): Promise<User[]> {
    const response = await api.get<User[]>('/users');
    return response.data;
  },

  async getUserById(id: string): Promise<User> {
    const response = await api.get<User>(`/users/${id}`);
    return response.data;
  },

  async updateUser(id: string, data: Partial<User>): Promise<void> {
    await api.put(`/users/${id}`, data);
  },

  async deleteUser(id: string): Promise<void> {
    await api.delete(`/users/${id}`);
  },

  async changeUserRole(userId: string, role: string): Promise<void> {
    await api.post(`/users/${userId}/change-role`, { role });
  }
};