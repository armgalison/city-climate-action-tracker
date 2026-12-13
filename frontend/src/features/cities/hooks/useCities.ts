import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { citiesService } from '../services/citiesService';
import type { CityInput } from '../types/city.types';
import type { MapSelection } from '../types/place.types';
import { renderMapImage } from '../utils/renderMapImage';

export function useCities() {
  return useQuery({ queryKey: ['cities'], queryFn: citiesService.list });
}

export function useCity(slug: string) {
  return useQuery({
    queryKey: ['cities', slug],
    queryFn: () => citiesService.get(slug),
  });
}

type CityToSave = { city: CityInput; map: MapSelection | undefined };

/** Creates a city, or updates the one with the given slug, with its map image. */
export function useSaveCity(slug?: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ city, map }: CityToSave) => {
      const input = map
        ? { ...city, mapImage: await renderMapImage(map) }
        : city;
      return slug
        ? citiesService.update(slug, input)
        : citiesService.create(input);
    },
    // Also refreshes the progress, whose key starts with "cities".
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['cities'] }),
  });
}
