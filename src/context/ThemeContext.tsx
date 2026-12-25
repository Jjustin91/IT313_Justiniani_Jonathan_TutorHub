import type { ReactNode } from 'react';
import { createContext, useContext, useMemo } from 'react';

import { useProfileStore } from '@/store/useProfileStore';
import { DARK_COLORS, LIGHT_COLORS } from '@/theme/colors';
import type { ThemeColors, ThemeMode } from '@/theme/colors';

export type ThemeContextValue = {
  mode: ThemeMode;
  isDark: boolean;
  colors: ThemeColors;
  toggleTheme: () => void;
};

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

type ThemeProviderProps = {
  children: ReactNode;
};

export function ThemeProvider({ children }: ThemeProviderProps) {
  const mode = useProfileStore((state) => state.themeMode);
  const toggleTheme = useProfileStore((state) => state.toggleThemeMode);

  const value = useMemo<ThemeContextValue>(
    () => ({
      mode,
      isDark: mode === 'dark',
      colors: mode === 'dark' ? DARK_COLORS : LIGHT_COLORS,
      toggleTheme,
    }),
    [mode, toggleTheme]
  );

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}

export function useTheme(): ThemeContextValue {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used inside a ThemeProvider.');
  }
  return context;
}
