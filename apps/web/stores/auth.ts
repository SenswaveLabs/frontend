import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { AuthToken } from '../lib/schemas/auth';
import { User } from '../lib/schemas/user';
import { deleteCookie, setCookie } from '../lib/utils/cookies';

interface AuthState {
  user: User;
  token: AuthToken;
  isAuthenticated: boolean;
  setUser: (user: User) => void;
  setToken: (token: AuthToken) => Promise<void>;
  logout: () => Promise<void>;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: {
        id: '',
        email: '',
        theme: '',
        language: '',
        hasActiveConsent: false,
      },
      token: {
        access: '',
        refresh: '',
      },
      isAuthenticated: false,
      setUser: (user: User) => set({ user }),
      setToken: async (token: AuthToken) => {
        set({ token, isAuthenticated: !!token.access });
        if (token.access) {
          await setCookie('accessToken', token.access, 2592000);
        } else {
          await deleteCookie('accessToken');
        }
      },
      logout: async () => {
        await deleteCookie('accessToken');
        set({
          user: {
            id: '',
            email: '',
            theme: '',
            language: '',
            hasActiveConsent: false,
          },
          token: { access: '', refresh: '' },
          isAuthenticated: false,
        });
      },
    }),
    {
      name: 'auth-storage',
      skipHydration: true,
    },
  ),
);
