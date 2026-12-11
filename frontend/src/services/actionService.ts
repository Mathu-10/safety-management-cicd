import api from './api';
import { CorrectiveAction, PaginatedResponse } from '../types';

export interface ActionFilterParams {
  search?: string;
  status?: string;
  priority?: string;
  hazard_id?: number;
  incident_id?: number;
  assigned_to_id?: number;
  my_actions_only?: boolean;
  page?: number;
  page_size?: number;
}

export interface CreateActionPayload {
  title: string;
  description: string;
  priority: string;
  due_date: string;
  hazard_id?: number;
  incident_id?: number;
  assigned_to_id?: number;
}

export interface UpdateActionPayload {
  title?: string;
  description?: string;
  priority?: string;
  status?: string;
  due_date?: string;
  assigned_to_id?: number;
  completion_notes?: string;
}

export const actionService = {
  async getActions(params?: ActionFilterParams): Promise<PaginatedResponse<CorrectiveAction>> {
    const res = await api.get<PaginatedResponse<CorrectiveAction>>('/actions', { params });
    return res.data;
  },

  async getAction(id: number): Promise<CorrectiveAction> {
    const res = await api.get<CorrectiveAction>(`/actions/${id}`);
    return res.data;
  },

  async createAction(payload: CreateActionPayload): Promise<CorrectiveAction> {
    const res = await api.post<CorrectiveAction>('/actions', payload);
    return res.data;
  },

  async updateAction(id: number, payload: UpdateActionPayload): Promise<CorrectiveAction> {
    const res = await api.put<CorrectiveAction>(`/actions/${id}`, payload);
    return res.data;
  },

  async updateStatus(id: number, status: string, completion_notes?: string): Promise<CorrectiveAction> {
    const res = await api.patch<CorrectiveAction>(`/actions/${id}/status`, {
      status,
      completion_notes,
    });
    return res.data;
  },

  async deleteAction(id: number): Promise<void> {
    await api.delete(`/actions/${id}`);
  },
};
