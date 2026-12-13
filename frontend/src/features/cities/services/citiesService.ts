import { apiClient } from '@/services/api/apiClient';
import type { City, CityInput } from '../types/city.types';

export const citiesService = {
  list: () => apiClient.get<City[]>('/cities'),
  get: (slug: string) => apiClient.get<City>(`/cities/${slug}`),
  create: (city: CityInput) => apiClient.post<City>('/cities', city),
  update: (slug: string, city: CityInput) =>
    apiClient.put<City>(`/cities/${slug}`, city),
};
