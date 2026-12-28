import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { createFood, deleteFood, getFood, getFoods, updateFood } from '../services/foodService';
import type { FoodInput } from '../types/food';

export const foodsQueryKey = ['foods'] as const;

export function useFoods(enabled = true) {
  return useQuery({
    queryKey: foodsQueryKey,
    queryFn: getFoods,
    staleTime: 30_000,
    enabled,
  });
}

export function useFood(id: string) {
  return useQuery({
    queryKey: [...foodsQueryKey, id],
    queryFn: () => getFood(id),
    enabled: Boolean(id),
  });
}

export function useCreateFood() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createFood,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: foodsQueryKey }),
  });
}

export function useUpdateFood() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: Partial<FoodInput> }) =>
      updateFood(id, input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: foodsQueryKey }),
  });
}

export function useDeleteFood() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteFood,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: foodsQueryKey }),
  });
}
