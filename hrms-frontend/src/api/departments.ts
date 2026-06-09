import api from './axios';
import type { Department } from '../types';

export const getDepartments = () => api.get<Department[]>('/departments');
export const getDepartment = (id: number) => api.get<Department>(`/departments/${id}`);
export const createDepartment = (data: any) => api.post<Department>('/departments', data);
export const updateDepartment = (id: number, data: any) => api.put<Department>(`/departments/${id}`, data);
export const deleteDepartment = (id: number) => api.delete(`/departments/${id}`);
