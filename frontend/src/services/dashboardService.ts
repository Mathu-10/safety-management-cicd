import api from './api';
import { DashboardData } from '../types';

export const dashboardService = {
  async getDashboardStats(): Promise<DashboardData> {
    const res = await api.get<DashboardData>('/dashboard/stats');
    return res.data;
  },

  async getComplianceReport(): Promise<DashboardData> {
    const res = await api.get<DashboardData>('/compliance/report');
    return res.data;
  },

  async getComplianceAuditSummary(): Promise<any> {
    const res = await api.get<any>('/compliance/summary');
    return res.data;
  },
};
