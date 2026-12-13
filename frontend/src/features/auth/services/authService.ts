import { apiClient, ApiError } from '@/services/api/apiClient';
import type { Credentials, Session } from '../types/auth.types';

export const authService = {
  /** Null when nobody is signed in. */
  async getSession() {
    try {
      return await apiClient.get<Session>('/auth/me');
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) return null;
      throw error;
    }
  },
  login: (credentials: Credentials) =>
    apiClient.post<Session>('/auth/login', credentials),
  logout: () => apiClient.post<void>('/auth/logout'),
};
