import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import type { ThemeMode } from '@/theme/colors';

type ProfileState = {
  photoUri: string | null;
  remindersBySessionId: Record<number, string>;
  themeMode: ThemeMode;
  hasHydrated: boolean;
  setPhotoUri: (uri: string | null) => void;
  setReminderId: (sessionId: number, notificationId: string) => void;
  clearReminderId: (sessionId: number) => void;
  setThemeMode: (mode: ThemeMode) => void;
  toggleThemeMode: () => void;
  setHasHydrated: (hydrated: boolean) => void;
};

export const PROFILE_STORAGE_KEY = 'tutorhub:profile:v1';

export const useProfileStore = create<ProfileState>()(
  persist(
    (set) => ({
      photoUri: null,
      remindersBySessionId: {},
      themeMode: 'light',
      hasHydrated: false,
      setPhotoUri: (photoUri) => set({ photoUri }),
      setReminderId: (sessionId, notificationId) =>
        set((state) => ({
          remindersBySessionId: {
            ...state.remindersBySessionId,
            [sessionId]: notificationId,
          },
        })),
      clearReminderId: (sessionId) =>
        set((state) => {
          const next = { ...state.remindersBySessionId };
          delete next[sessionId];
          return { remindersBySessionId: next };
        }),
      setThemeMode: (themeMode) => set({ themeMode }),
      toggleThemeMode: () =>
        set((state) => ({
          themeMode: state.themeMode === 'light' ? 'dark' : 'light',
        })),
      setHasHydrated: (hasHydrated) => set({ hasHydrated }),
    }),
    {
      name: PROFILE_STORAGE_KEY,
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        photoUri: state.photoUri,
        remindersBySessionId: state.remindersBySessionId,
        themeMode: state.themeMode,
      }),
      onRehydrateStorage: () => (state) => {
        if (state) {
          state.setHasHydrated(true);
        } else {
          queueMicrotask(() => {
            useProfileStore.getState().setHasHydrated(true);
          });
        }
      },
    }
  )
);
