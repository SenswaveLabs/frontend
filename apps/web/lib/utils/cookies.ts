import { DateTime } from 'luxon';

interface CookieStore {
  set(options: {
    name: string;
    value: string;
    path?: string;
    expires?: number;
    sameSite?: 'strict' | 'lax' | 'none';
    secure?: boolean;
  }): Promise<void>;
  delete(options: { name: string; path?: string }): Promise<void>;
}

export async function setCookie(name: string, value: string, maxAgeSeconds: number): Promise<void> {
  if (typeof window === 'undefined') return;

  const isSecure = window.location.protocol === 'https:';

  if ('cookieStore' in window) {
    const store = (window as unknown as { cookieStore: CookieStore }).cookieStore;
    try {
      await store.set({
        name,
        value,
        path: '/',
        expires: DateTime.now().plus({ seconds: maxAgeSeconds }).toMillis(),
        sameSite: 'lax',
        secure: isSecure,
      });
    } catch (err: unknown) {
      console.error('Failed to set cookie via cookieStore:', err);
    }
  }
}

export async function deleteCookie(name: string): Promise<void> {
  if (typeof window === 'undefined') return;

  if ('cookieStore' in window) {
    const store = (window as unknown as { cookieStore: CookieStore }).cookieStore;
    try {
      await store.delete({
        name,
        path: '/',
      });
    } catch (err: unknown) {
      console.error('Failed to delete cookie via cookieStore:', err);
    }
  }
}
