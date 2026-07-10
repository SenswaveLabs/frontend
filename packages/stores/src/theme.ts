import { Theme, type ThemeType } from '@workspace/types/theme';
import { applyTheme } from '@workspace/utils/apply-theme';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface ThemeState {
  theme: ThemeType;
  setTheme: (theme: ThemeType) => void;
}

export const useThemeStore = create<ThemeState>()(
  persist(
    (set) => ({
      theme: Theme.System,
      setTheme: (theme) => {
        applyTheme(theme);
        set({ theme });
      },
    }),
    {
      name: 'theme-storage',
      onRehydrateStorage: () => (state) => {
        applyTheme(state?.theme ?? Theme.System);
      },
    },
  ),
);
