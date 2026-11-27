import { http } from '@/core/api/client';
import { ENDPOINTS } from '@/core/api/endpoints';
import type { Session } from './authSlice';

export const authApi = {
  login: (body: { email: string; password: string }) => http.post<Session>(ENDPOINTS.auth.login, body),
  logout: () => http.post(ENDPOINTS.auth.logout),
  forgotPassword: (email: string) => http.post(ENDPOINTS.auth.forgotPassword, { email }),
  changePassword: (body: { currentPassword: string; newPassword: string }) => http.post(ENDPOINTS.auth.changePassword, body),
};
