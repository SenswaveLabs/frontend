import useSWR, { mutate as globalMutate } from 'swr';
import useSWRMutation from 'swr/mutation';
import { z } from 'zod';
import { apiClient } from '../../lib/api/api-client';
import { ApiError } from '../../lib/api/errors';
import {
  AcceptConsentsRequest,
  acceptConsentsRequestSchema,
  PrivacyPolicy,
  privacyPolicySchema,
  TermsAndConditions,
  termsAndConditionsSchema,
} from '../../lib/schemas/legal';
import { useAuthStore } from '../../stores/auth';
import { useConsentStore } from '../../stores/consent';

export function useLegalDocuments() {
  const { data: privacyPolicy, isLoading: isPrivacyLoading } = useSWR<PrivacyPolicy, ApiError>(
    '/api/v1/legal/privacy',
    (url: string) => apiClient.get(url, privacyPolicySchema),
    { revalidateOnFocus: false, revalidateOnReconnect: false },
  );

  const { data: terms, isLoading: isTermsLoading } = useSWR<TermsAndConditions, ApiError>(
    '/api/v1/legal/terms',
    (url: string) => apiClient.get(url, termsAndConditionsSchema),
    { revalidateOnFocus: false, revalidateOnReconnect: false },
  );

  return {
    privacyPolicy,
    terms,
    isLoading: isPrivacyLoading || isTermsLoading,
  };
}

export function useAcceptConsents() {
  const { trigger, isMutating, error } = useSWRMutation<unknown, ApiError, string, AcceptConsentsRequest>(
    '/api/v1/users/consents',
    async (url, { arg }) => {
      const response = await apiClient.post<AcceptConsentsRequest, unknown>(
        url,
        acceptConsentsRequestSchema,
        arg,
        z.unknown(),
      );

      const currentUser = useAuthStore.getState().user;
      useAuthStore.getState().setUser({ ...currentUser, hasActiveConsent: true });

      useConsentStore.getState().setConsentRequired(false);

      void globalMutate(() => true, undefined, { revalidate: true });

      return response;
    },
  );

  return {
    acceptConsents: trigger,
    isSubmitting: isMutating,
    error,
  };
}
