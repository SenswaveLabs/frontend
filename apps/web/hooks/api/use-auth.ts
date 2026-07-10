import useSWR from 'swr';
import useSWRMutation from 'swr/mutation';
import { z } from 'zod';
import { apiClient } from '../../lib/api/api-client';
import { ApiError } from '../../lib/api/errors';
import {
  LoginRequest,
  LoginResponse,
  loginRequestSchema,
  loginResponseSchema,
  RegisterRequest,
  registerRequestSchema,
} from '../../lib/schemas/auth';
import { User, userSchema } from '../../lib/schemas/user';
import { useAuthStore } from '../../stores/auth';

export function useLogin() {
  const { trigger, isMutating, error } = useSWRMutation<LoginResponse, ApiError, string, LoginRequest>(
    '/api/v1/auth/login',
    async (url, { arg }) => {
      const response = await apiClient.post<LoginRequest, LoginResponse>(
        url,
        loginRequestSchema,
        arg,
        loginResponseSchema,
      );

      await useAuthStore.getState().setToken({
        access: response.accessToken,
        refresh: response.refreshToken,
      });

      const user = await apiClient.get<User>('/api/v1/users', userSchema);
      useAuthStore.getState().setUser(user);

      return response;
    },
  );

  return {
    login: trigger,
    isLoggingIn: isMutating,
    error,
  };
}

export function useLogout() {
  const logoutStore = useAuthStore((state) => state.logout);

  const logout = async () => {
    await logoutStore();
    window.location.href = '/sign-in';
  };

  return { logout };
}

export function useConfirmEmail(userId: string | null, code: string | null) {
  const key =
    userId && code
      ? `/api/v2/auth/confirmEmail?userId=${encodeURIComponent(userId)}&code=${encodeURIComponent(code)}`
      : null;

  const { data, error, isLoading, mutate } = useSWR<boolean, ApiError>(
    key,
    async (url: string) => {
      await apiClient.get<unknown>(url, z.unknown());
      return true;
    },
    {
      revalidateOnFocus: false,
      revalidateOnReconnect: false,
      shouldRetryOnError: false,
    },
  );

  return {
    isSuccess: !!data,
    isLoading,
    error,
    refresh: mutate,
  };
}

export function useRegister() {
  const { trigger, isMutating, error } = useSWRMutation<unknown, ApiError, string, RegisterRequest>(
    '/api/v2/auth/register',
    async (url, { arg }) => {
      return apiClient.post<RegisterRequest, unknown>(url, registerRequestSchema, arg, z.unknown());
    },
  );

  return {
    register: trigger,
    isRegistering: isMutating,
    error,
  };
}
