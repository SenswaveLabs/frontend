import { useEffect } from 'react';
import useSWR from 'swr';
import { apiClient } from '../../lib/api/api-client';
import { ApiError } from '../../lib/api/errors';
import { User, userSchema } from '../../lib/schemas/user';
import { useAuthStore } from '../../stores/auth';
import { useConsentStore } from '../../stores/consent';

export function useCurrentUser() {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  const { data, error, isLoading } = useSWR<User, ApiError>(
    isAuthenticated ? '/api/v1/users' : null,
    (url: string) => apiClient.get(url, userSchema),
    {
      revalidateOnFocus: false,
      revalidateOnReconnect: false,
      shouldRetryOnError: false,
    },
  );

  useEffect(() => {
    if (!data) {
      return;
    }

    const currentUser = useAuthStore.getState().user;
    if (
      currentUser.id !== data.id ||
      currentUser.hasActiveConsent !== data.hasActiveConsent ||
      currentUser.email !== data.email ||
      currentUser.theme !== data.theme ||
      currentUser.language !== data.language
    ) {
      useAuthStore.getState().setUser(data);
    }

    if (!data.hasActiveConsent) {
      useConsentStore.getState().setConsentRequired(true);
    }
  }, [data]);

  return {
    user: data,
    error,
    isLoading,
  };
}
