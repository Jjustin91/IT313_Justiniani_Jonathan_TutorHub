import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import type { ThemeMode } from '@/theme/colors';

type ProfileState = {
  photoUriByUserId: Record<string, string | null>;
  remindersByUserId: Record<string, Record<number, string>>;
  themeMode: ThemeMode;
  hasHydrated: boolean;
  setPhotoUri: (userId: string, uri: string | null) => void;
  setReminderId: (userId: string, sessionId: number, notificationId: string) => void;
  clearReminderId: (userId: string, sessionId: number) => void;
  setThemeMode: (mode: ThemeMode) => void;
  toggleThemeMode: () => void;
  setHasHydrated: (hydrated: boolean) => void;
};

export const PROFILE_STORAGE_KEY = 'tutorhub:profile:v2';

export const useProfileStore = create<ProfileState>()(
  persist(
    (set) => ({
      photoUriByUserId: {},
      remindersByUserId: {},
      themeMode: 'light',
      hasHydrated: false,
      setPhotoUri: (userId, photoUri) =>
        set((state) => ({
          photoUriByUserId: {
            ...state.photoUriByUserId,
            [userId]: photoUri,
          },
        })),
      setReminderId: (userId, sessionId, notificationId) =>
        set((state) => ({
          remindersByUserId: {
            ...state.remindersByUserId,
            [userId]: {
              ...(state.remindersByUserId[userId] ?? {}),
              [sessionId]: notificationId,
            },
          },
        })),
      clearReminderId: (userId, sessionId) =>
        set((state) => {
          const userReminders = state.remindersByUserId[userId];
          if (!userReminders) {
            return state;
          }
          const nextUserReminders = { ...userReminders };
          delete nextUserReminders[sessionId];
          return {
            remindersByUserId: {
              ...state.remindersByUserId,
              [userId]: nextUserReminders,
            },
          };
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
        photoUriByUserId: state.photoUriByUserId,
        remindersByUserId: state.remindersByUserId,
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
