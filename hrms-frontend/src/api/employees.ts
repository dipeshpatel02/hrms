import type { Employee, PagedResult, EmployeeFilter } from '../types';
import api from './axios';

export const getEmployees = (filter: Partial<EmployeeFilter>) =>
  api.get<PagedResult<Employee>>('/employees', { params: filter });

export const getEmployee = (id: number) =>
  api.get<Employee>(`/employees/${id}`);

export const getMyProfile = () =>
  api.get<Employee>('/employees/me');

export const createEmployee = (data: any) =>
  api.post<Employee>('/employees', data);

export const updateEmployee = (id: number, data: any) =>
  api.put<Employee>(`/employees/${id}`, data);

export const deleteEmployee = (id: number) =>
  api.delete(`/employees/${id}`);

export const bulkDeleteEmployees = (ids: number[]) =>
  api.delete('/employees/bulk', { data: ids });
