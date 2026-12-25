import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import type { CategoryFilter } from '@/types/tutoring';

type FilterState = {
  searchQuery: string;
  selectedCategory: CategoryFilter;
  hasHydrated: boolean;
  setSearchQuery: (query: string) => void;
  setSelectedCategory: (category: CategoryFilter) => void;
  clearFilters: () => void;
  setHasHydrated: (hydrated: boolean) => void;
};

export const FILTER_STORAGE_KEY = 'tutorhub:filter:v1';

export const useFilterStore = create<FilterState>()(
  persist(
    (set) => ({
      searchQuery: '',
      selectedCategory: 'All',
      hasHydrated: false,
      setSearchQuery: (searchQuery) => set({ searchQuery }),
      setSelectedCategory: (selectedCategory) => set({ selectedCategory }),
      clearFilters: () => set({ searchQuery: '', selectedCategory: 'All' }),
      setHasHydrated: (hasHydrated) => set({ hasHydrated }),
    }),
    {
      name: FILTER_STORAGE_KEY,
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        searchQuery: state.searchQuery,
        selectedCategory: state.selectedCategory,
      }),
      onRehydrateStorage: () => (state) => {
        if (state) {
          state.setHasHydrated(true);
        } else {
          queueMicrotask(() => {
            useFilterStore.getState().setHasHydrated(true);
          });
        }
      },
    }
  )
);
