import { apiClient } from '@/services/api/apiClient';
import type {
  ClimateAction,
  ClimateActionInput,
} from '../types/climateAction.types';

const path = (slug: string) => `/cities/${slug}/actions`;

export const climateActionsService = {
  list: (slug: string) => apiClient.get<ClimateAction[]>(path(slug)),
  create: (slug: string, action: ClimateActionInput) =>
    apiClient.post<ClimateAction>(path(slug), action),
  update: (slug: string, id: string, action: ClimateActionInput) =>
    apiClient.put<ClimateAction>(`${path(slug)}/${id}`, action),
  remove: (slug: string, id: string) => apiClient.delete(`${path(slug)}/${id}`),
};
