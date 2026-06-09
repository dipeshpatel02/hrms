import api from './axios';
import type { DashboardStats, PerformanceReview } from '../types';

export const getDashboardStats = () => api.get<DashboardStats>('/performance/dashboard');
export const getEmployeePerformance = (employeeId: number) =>
  api.get<PerformanceReview[]>(`/performance/employee/${employeeId}`);
export const createPerformanceReview = (data: any) => api.post('/performance', data);
export const deletePerformanceReview = (id: number) => api.delete(`/performance/${id}`);
export const getHiringTrend = (months: number) =>
  api.get('/performance/hiring-trend', { params: { months } });
