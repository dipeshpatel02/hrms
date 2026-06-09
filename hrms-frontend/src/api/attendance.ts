import api from './axios';
import type { Attendance, PagedResult, AttendanceSummary } from '../types';

export const getAttendance = (params: any) =>
  api.get<PagedResult<Attendance>>('/attendance', { params });

export const createAttendance = (data: any) => api.post('/attendance', data);
export const updateAttendance = (id: number, data: any) => api.put(`/attendance/${id}`, data);
export const deleteAttendance = (id: number) => api.delete(`/attendance/${id}`);
export const bulkAttendance = (data: any) => api.post('/attendance/bulk', data);

export const getAttendanceSummary = (params: any) =>
  api.get<AttendanceSummary[]>('/attendance/summary', { params });
