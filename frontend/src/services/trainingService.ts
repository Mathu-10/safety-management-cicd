import api from './api';
import { TrainingProgram, TrainingRecord, PaginatedResponse } from '../types';

export interface TrainingRecordFilterParams {
  search?: string;
  status?: string;
  program_id?: number;
  employee_id?: number;
  department_id?: number;
  my_records_only?: boolean;
  page?: number;
  page_size?: number;
}

export interface CreateProgramPayload {
  title: string;
  description: string;
  category: string;
  duration_hours: number;
  validity_months: number;
  is_mandatory: boolean;
  target_departments?: string;
}

export interface AssignTrainingPayload {
  program_id: number;
  employee_ids: number[];
  due_date: string;
}

export interface CompleteTrainingPayload {
  score?: number;
  notes?: string;
  certificate_url?: string;
}

export const trainingService = {
  async getPrograms(search?: string, category?: string): Promise<TrainingProgram[]> {
    const res = await api.get<TrainingProgram[]>('/trainings/programs', {
      params: { search, category },
    });
    return res.data;
  },

  async createProgram(payload: CreateProgramPayload): Promise<TrainingProgram> {
    const res = await api.post<TrainingProgram>('/trainings/programs', payload);
    return res.data;
  },

  async updateProgram(id: number, payload: Partial<CreateProgramPayload>): Promise<TrainingProgram> {
    const res = await api.put<TrainingProgram>(`/trainings/programs/${id}`, payload);
    return res.data;
  },

  async deleteProgram(id: number): Promise<void> {
    await api.delete(`/trainings/programs/${id}`);
  },

  async getRecords(params?: TrainingRecordFilterParams): Promise<PaginatedResponse<TrainingRecord>> {
    const res = await api.get<PaginatedResponse<TrainingRecord>>('/trainings/records', { params });
    return res.data;
  },

  async assignTraining(payload: AssignTrainingPayload): Promise<TrainingRecord[]> {
    const res = await api.post<TrainingRecord[]>('/trainings/records/assign', payload);
    return res.data;
  },

  async completeTraining(id: number, payload: CompleteTrainingPayload): Promise<TrainingRecord> {
    const res = await api.patch<TrainingRecord>(`/trainings/records/${id}/complete`, payload);
    return res.data;
  },

  async updateRecord(id: number, payload: Partial<TrainingRecord>): Promise<TrainingRecord> {
    const res = await api.put<TrainingRecord>(`/trainings/records/${id}`, payload);
    return res.data;
  },
};
