import { apiClient } from '@/services/api/apiClient';
import type { Place } from '../types/place.types';

export const placesService = {
  search: (q: string, language: string) =>
    apiClient.get<Place[]>(`/places?${new URLSearchParams({ q, language })}`),
};
