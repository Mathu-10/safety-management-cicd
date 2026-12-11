import api from './api';
import { IncidentReport, PaginatedResponse } from '../types';

export interface IncidentFilterParams {
  search?: string;
  incident_type?: string;
  severity?: string;
  status?: string;
  department_id?: number;
  my_reports_only?: boolean;
  page?: number;
  page_size?: number;
}

export interface CreateIncidentPayload {
  title: string;
  description: string;
  incident_type: string;
  severity: string;
  location: string;
  incident_date: string;
  people_involved?: string;
  root_cause?: string;
  immediate_action?: string;
  department_id?: number;
  assigned_officer_id?: number;
}

export interface UpdateIncidentPayload {
  title?: string;
  description?: string;
  incident_type?: string;
  severity?: string;
  location?: string;
  incident_date?: string;
  people_involved?: string;
  root_cause?: string;
  immediate_action?: string;
  status?: string;
  department_id?: number;
  assigned_officer_id?: number;
  investigation_notes?: string;
}

export interface InvestigatePayload {
  root_cause: string;
  immediate_action?: string;
  investigation_notes?: string;
  status?: string;
  assigned_officer_id?: number;
}

export const incidentService = {
  async getIncidents(params?: IncidentFilterParams): Promise<PaginatedResponse<IncidentReport>> {
    const res = await api.get<PaginatedResponse<IncidentReport>>('/incidents', { params });
    return res.data;
  },

  async getIncident(id: number): Promise<IncidentReport> {
    const res = await api.get<IncidentReport>(`/incidents/${id}`);
    return res.data;
  },

  async createIncident(payload: CreateIncidentPayload): Promise<IncidentReport> {
    const res = await api.post<IncidentReport>('/incidents', payload);
    return res.data;
  },

  async updateIncident(id: number, payload: UpdateIncidentPayload): Promise<IncidentReport> {
    const res = await api.put<IncidentReport>(`/incidents/${id}`, payload);
    return res.data;
  },

  async investigateIncident(id: number, payload: InvestigatePayload): Promise<IncidentReport> {
    const res = await api.patch<IncidentReport>(`/incidents/${id}/investigate`, payload);
    return res.data;
  },

  async deleteIncident(id: number): Promise<void> {
    await api.delete(`/incidents/${id}`);
  },
};
