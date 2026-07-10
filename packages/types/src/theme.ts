export const Theme = {
  Dark: 'dark',
  Light: 'light',
  System: 'system',
} as const;

export type ThemeType = (typeof Theme)[keyof typeof Theme];
