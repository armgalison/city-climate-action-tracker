import { useQuery } from '@tanstack/react-query';
import { progressService } from '../services/progressService';

export function useProgress(slug: string) {
  return useQuery({
    queryKey: ['cities', slug, 'progress'],
    queryFn: () => progressService.get(slug),
  });
}
