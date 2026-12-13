import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { citiesService } from '../services/citiesService';
import type { CityInput } from '../types/city.types';

export function useCities() {
  return useQuery({ queryKey: ['cities'], queryFn: citiesService.list });
}

export function useCity(slug: string) {
  return useQuery({
    queryKey: ['cities', slug],
    queryFn: () => citiesService.get(slug),
  });
}

/** Creates a city, or updates the one with the given slug. */
export function useSaveCity(slug?: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (city: CityInput) =>
      slug ? citiesService.update(slug, city) : citiesService.create(city),
    // Also refreshes the progress, whose key starts with "cities".
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['cities'] }),
  });
}
