import { apiClient } from '@/services/api/apiClient';
import type { Progress } from '../types/progress.types';

export const progressService = {
  get: (slug: string) => apiClient.get<Progress>(`/cities/${slug}/progress`),
};
