import { create } from 'zustand';
import type { FoodCategory } from '../types/food';

interface PantryState {
  searchQuery: string;
  selectedCategory: FoodCategory | 'All';
  sortBy: 'expiration' | 'name' | 'recent';
  setSearchQuery: (query: string) => void;
  setSelectedCategory: (category: FoodCategory | 'All') => void;
  setSortBy: (sortBy: PantryState['sortBy']) => void;
  resetFilters: () => void;
}

export const usePantryStore = create<PantryState>((set) => ({
  searchQuery: '',
  selectedCategory: 'All',
  sortBy: 'expiration',
  setSearchQuery: (searchQuery) => set({ searchQuery }),
  setSelectedCategory: (selectedCategory) => set({ selectedCategory }),
  setSortBy: (sortBy) => set({ sortBy }),
  resetFilters: () =>
    set({ searchQuery: '', selectedCategory: 'All', sortBy: 'expiration' }),
}));
