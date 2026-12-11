import api from './api';
import { HazardReport, PaginatedResponse } from '../types';

export interface HazardFilterParams {
  search?: string;
  category?: string;
  severity?: string;
  status?: string;
  department_id?: number;
  my_reports_only?: boolean;
  page?: number;
  page_size?: number;
}

export interface CreateHazardPayload {
  title: string;
  description: string;
  category: string;
  location: string;
  severity: string;
  department_id?: number;
  assigned_to_id?: number;
  photo_url?: string;
}

export interface UpdateHazardPayload {
  title?: string;
  description?: string;
  category?: string;
  location?: string;
  severity?: string;
  status?: string;
  department_id?: number;
  assigned_to_id?: number;
  photo_url?: string;
  resolution_notes?: string;
}

export const hazardService = {
  async getHazards(params?: HazardFilterParams): Promise<PaginatedResponse<HazardReport>> {
    const res = await api.get<PaginatedResponse<HazardReport>>('/hazards', { params });
    return res.data;
  },

  async getHazard(id: number): Promise<HazardReport> {
    const res = await api.get<HazardReport>(`/hazards/${id}`);
    return res.data;
  },

  async createHazard(payload: CreateHazardPayload): Promise<HazardReport> {
    const res = await api.post<HazardReport>('/hazards', payload);
    return res.data;
  },

  async updateHazard(id: number, payload: UpdateHazardPayload): Promise<HazardReport> {
    const res = await api.put<HazardReport>(`/hazards/${id}`, payload);
    return res.data;
  },

  async updateStatus(id: number, status: string, resolution_notes?: string, assigned_to_id?: number): Promise<HazardReport> {
    const res = await api.patch<HazardReport>(`/hazards/${id}/status`, {
      status,
      resolution_notes,
      assigned_to_id,
    });
    return res.data;
  },

  async deleteHazard(id: number): Promise<void> {
    await api.delete(`/hazards/${id}`);
  },
};
