import api from './axios';
import type { LoginResponse } from '../types';

export const login = (email: string, password: string) =>
  api.post<LoginResponse>('/auth/login', { email, password });

export const getMe = () => api.get('/auth/me');

export const changePassword = (currentPassword: string, newPassword: string) =>
  api.post('/auth/change-password', { currentPassword, newPassword });
