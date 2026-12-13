import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { climateActionsService } from '../services/climateActionsService';
import type { ClimateActionInput } from '../types/climateAction.types';

export function useClimateActions(slug: string) {
  return useQuery({
    queryKey: ['cities', slug, 'actions'],
    queryFn: () => climateActionsService.list(slug),
  });
}

/** Creates an action, or updates the one with the given id. */
export function useSaveClimateAction(slug: string, id?: string) {
  const refresh = useRefreshCity(slug);
  return useMutation({
    mutationFn: (action: ClimateActionInput) =>
      id
        ? climateActionsService.update(slug, id, action)
        : climateActionsService.create(slug, action),
    onSuccess: refresh,
  });
}

export function useDeleteClimateAction(slug: string) {
  const refresh = useRefreshCity(slug);
  return useMutation({
    mutationFn: (id: string) => climateActionsService.remove(slug, id),
    onSuccess: refresh,
  });
}

/** The actions and the progress of a city share its query key. */
function useRefreshCity(slug: string) {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: ['cities', slug] });
}
