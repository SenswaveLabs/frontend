import { Theme, type ThemeType } from '@workspace/types/theme';
import { systemPrefersDark } from './system-prefers-dark';

export const applyTheme = (theme: ThemeType) => {
  if (typeof document === 'undefined') return;
  const isDark = theme === Theme.Dark || (theme === Theme.System && systemPrefersDark());
  document.documentElement.classList.toggle('dark', isDark);
};
