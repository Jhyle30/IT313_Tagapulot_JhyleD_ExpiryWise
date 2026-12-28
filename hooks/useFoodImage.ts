import { useQuery } from '@tanstack/react-query';
import { getFoodImageUrl } from '../services/imageService';

export function useFoodImage(path: string | null) {
  return useQuery({
    queryKey: ['food-image', path],
    queryFn: () => {
      if (!path) throw new Error('An image path is required.');
      return getFoodImageUrl(path);
    },
    enabled: Boolean(path),
    staleTime: 50 * 60 * 1000,
  });
}
