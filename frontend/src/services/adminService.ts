import api from './api';
import { Department, Employee, User, Notification, AuditLog } from '../types';

export const departmentService = {
  async getDepartments(): Promise<Department[]> {
    const res = await api.get<Department[]>('/departments');
    return res.data;
  },

  async getDepartment(id: number): Promise<Department> {
    const res = await api.get<Department>(`/departments/${id}`);
    return res.data;
  },

  async createDepartment(payload: { name: string; code: string; description?: string; head_name?: string; location?: string }): Promise<Department> {
    const res = await api.post<Department>('/departments', payload);
    return res.data;
  },

  async updateDepartment(id: number, payload: Partial<{ name: string; code: string; description?: string; head_name?: string; location?: string }>): Promise<Department> {
    const res = await api.put<Department>(`/departments/${id}`, payload);
    return res.data;
  },

  async deleteDepartment(id: number): Promise<void> {
    await api.delete(`/departments/${id}`);
  },
};

export const employeeService = {
  async getEmployees(params?: { search?: string; department_id?: number; status?: string }): Promise<Employee[]> {
    const res = await api.get<Employee[]>('/employees', { params });
    return res.data;
  },

  async getEmployee(id: number): Promise<Employee> {
    const res = await api.get<Employee>(`/employees/${id}`);
    return res.data;
  },

  async createEmployee(payload: any): Promise<Employee> {
    const res = await api.post<Employee>('/employees', payload);
    return res.data;
  },

  async updateEmployee(id: number, payload: any): Promise<Employee> {
    const res = await api.put<Employee>(`/employees/${id}`, payload);
    return res.data;
  },

  async deleteEmployee(id: number): Promise<void> {
    await api.delete(`/employees/${id}`);
  },
};

export const userService = {
  async getUsers(params?: { search?: string; role?: string; is_active?: boolean }): Promise<User[]> {
    const res = await api.get<User[]>('/users', { params });
    return res.data;
  },

  async getUser(id: number): Promise<User> {
    const res = await api.get<User>(`/users/${id}`);
    return res.data;
  },

  async createUser(payload: any): Promise<User> {
    const res = await api.post<User>('/users', payload);
    return res.data;
  },

  async updateUser(id: number, payload: any): Promise<User> {
    const res = await api.put<User>(`/users/${id}`, payload);
    return res.data;
  },

  async deleteUser(id: number): Promise<void> {
    await api.delete(`/users/${id}`);
  },
};

export const notificationService = {
  async getNotifications(): Promise<Notification[]> {
    const res = await api.get<Notification[]>('/notifications');
    return res.data;
  },

  async markRead(id: number): Promise<Notification> {
    const res = await api.patch<Notification>(`/notifications/${id}/read`);
    return res.data;
  },

  async markAllRead(): Promise<void> {
    await api.post('/notifications/read-all');
  },
};

export const auditLogService = {
  async getAuditLogs(params?: { entity_type?: string; action?: string; search?: string; limit?: number }): Promise<AuditLog[]> {
    const res = await api.get<AuditLog[]>('/audit-logs', { params });
    return res.data;
  },
};
