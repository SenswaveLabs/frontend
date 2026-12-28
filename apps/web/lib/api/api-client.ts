import { z } from 'zod';
import { config } from '@/lib/config';
import { extractApiErrorMessages } from '@/lib/schemas/api-error';
import { loginResponseSchema } from '@/lib/schemas/auth';
import { useAuthStore } from '@/stores/auth';
import { useConsentStore } from '@/stores/consent';
import { ApiError } from './errors';

const CONSENT_ERROR_CODE = 'NoConsents';

let isRefreshing = false;
let refreshQueue: Array<{
  resolve: (value: string) => void;
  reject: (reason: Error) => void;
}> = [];

function flushQueue(error: Error | null, token: string | null) {
  for (const promise of refreshQueue) {
    if (error) {
      promise.reject(error);
    } else if (token) {
      promise.resolve(token);
    }
  }
  refreshQueue = [];
}

// The backend answers 451 when the user has not accepted the current legal documents. Older versions
// answer 403, which also means a missing right, so there the error code decides.
function isConsentRequired(status: number, errorData: unknown): boolean {
  if (status === 451) return true;
  if (status !== 403 || !errorData || typeof errorData !== 'object') return false;

  const { errors } = errorData as Record<string, unknown>;
  return (
    Array.isArray(errors) &&
    errors.some((e) => e && typeof e === 'object' && (e as Record<string, unknown>).code === CONSENT_ERROR_CODE)
  );
}

async function parseApiErrorResponse(response: Response): Promise<ApiError> {
  let errorData: unknown;
  try {
    const text = await response.text();
    if (text) {
      errorData = JSON.parse(text);
    }
  } catch {
    errorData = undefined;
  }

  if (isConsentRequired(response.status, errorData)) {
    useConsentStore.getState().setConsentRequired(true);
  }

  const messages = extractApiErrorMessages(errorData);
  const errorMessage = messages[0] || response.statusText || 'Request failed';

  return new ApiError(response.status, errorMessage, errorData);
}

class ApiClient {
  private get baseUrl() {
    return config.apiUrl;
  }

  private async request<TInput, TOutput>({
    path,
    method,
    requestSchema,
    body,
    responseSchema,
    options = {},
  }: {
    path: string;
    method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
    requestSchema?: z.ZodType<TInput>;
    body?: TInput;
    responseSchema: z.ZodType<TOutput>;
    options?: RequestInit;
  }): Promise<TOutput> {
    let serializedBody: string | undefined;
    if (requestSchema && body !== undefined) {
      const validatedBody = requestSchema.parse(body);
      serializedBody = JSON.stringify(validatedBody);
    }

    const url = `${this.baseUrl}${path}`;
    const headers = new Headers(options.headers);

    const accessToken = useAuthStore.getState().token?.access;
    if (accessToken) {
      headers.set('Authorization', `Bearer ${accessToken}`);
    }

    if (!headers.has('Content-Type') && serializedBody !== undefined) {
      headers.set('Content-Type', 'application/json');
    }

    let response: Response;
    try {
      response = await fetch(url, {
        ...options,
        method,
        headers,
        body: serializedBody,
      });
    } catch (err) {
      throw new ApiError(0, err instanceof Error ? err.message : 'Network error');
    }

    if (!response.ok) {
      if (response.status === 401 && path !== '/api/v1/auth/login' && path !== '/api/v1/auth/refresh') {
        const refreshToken = useAuthStore.getState().token?.refresh;

        if (refreshToken) {
          if (!isRefreshing) {
            isRefreshing = true;
            try {
              const refreshRes = await fetch(`${this.baseUrl}/api/v1/auth/refresh`, {
                method: 'POST',
                headers: {
                  'Content-Type': 'application/json',
                },
                body: JSON.stringify({ refreshToken }),
              });

              if (!refreshRes.ok) {
                throw await parseApiErrorResponse(refreshRes);
              }

              const data = await refreshRes.json();
              const validatedRefresh = loginResponseSchema.parse(data);

              useAuthStore.getState().setToken({
                access: validatedRefresh.accessToken,
                refresh: validatedRefresh.refreshToken,
              });

              isRefreshing = false;
              flushQueue(null, validatedRefresh.accessToken);
            } catch (refreshErr) {
              isRefreshing = false;
              const finalError =
                refreshErr instanceof ApiError
                  ? refreshErr
                  : new ApiError(401, refreshErr instanceof Error ? refreshErr.message : 'Session expired');
              flushQueue(finalError, null);
              useAuthStore.getState().logout();
              throw finalError;
            }
          }

          return new Promise<TOutput>((resolve, reject) => {
            refreshQueue.push({
              resolve: (newAccessToken) => {
                const newHeaders = new Headers(options.headers);
                newHeaders.set('Authorization', `Bearer ${newAccessToken}`);
                if (!newHeaders.has('Content-Type') && serializedBody !== undefined) {
                  newHeaders.set('Content-Type', 'application/json');
                }
                fetch(url, { ...options, method, headers: newHeaders, body: serializedBody })
                  .then(async (res) => {
                    if (!res.ok) {
                      return reject(await parseApiErrorResponse(res));
                    }

                    let innerJson: unknown;
                    try {
                      const text = await res.text();
                      innerJson = text ? JSON.parse(text) : undefined;
                    } catch {
                      innerJson = undefined;
                    }

                    try {
                      const validated = responseSchema.parse(innerJson);
                      resolve(validated);
                    } catch (parseErr) {
                      reject(parseErr);
                    }
                  })
                  .catch((err) => reject(new ApiError(0, err instanceof Error ? err.message : 'Network error')));
              },
              reject: (err) => {
                reject(err instanceof ApiError ? err : new ApiError(401, err.message || 'Session expired'));
              },
            });
          });
        }
      }

      throw await parseApiErrorResponse(response);
    }

    let json: unknown;
    try {
      const text = await response.text();
      json = text ? JSON.parse(text) : undefined;
    } catch {
      json = undefined;
    }

    try {
      return responseSchema.parse(json);
    } catch (parseErr) {
      console.error(`API response schema validation failed for path ${path}:`, parseErr);
      throw parseErr;
    }
  }

  async get<TOutput>(
    path: string,
    responseSchema: z.ZodType<TOutput>,
    options?: Omit<RequestInit, 'method' | 'body'>,
  ): Promise<TOutput> {
    return this.request<void, TOutput>({
      path,
      method: 'GET',
      responseSchema,
      options,
    });
  }

  async post<TInput, TOutput>(
    path: string,
    requestSchema: z.ZodType<TInput>,
    body: TInput,
    responseSchema: z.ZodType<TOutput>,
    options?: Omit<RequestInit, 'method' | 'body'>,
  ): Promise<TOutput> {
    return this.request<TInput, TOutput>({
      path,
      method: 'POST',
      requestSchema,
      body,
      responseSchema,
      options,
    });
  }

  async put<TInput, TOutput>(
    path: string,
    requestSchema: z.ZodType<TInput>,
    body: TInput,
    responseSchema: z.ZodType<TOutput>,
    options?: Omit<RequestInit, 'method' | 'body'>,
  ): Promise<TOutput> {
    return this.request<TInput, TOutput>({
      path,
      method: 'PUT',
      requestSchema,
      body,
      responseSchema,
      options,
    });
  }

  async patch<TInput, TOutput>(
    path: string,
    requestSchema: z.ZodType<TInput>,
    body: TInput,
    responseSchema: z.ZodType<TOutput>,
    options?: Omit<RequestInit, 'method' | 'body'>,
  ): Promise<TOutput> {
    return this.request<TInput, TOutput>({
      path,
      method: 'PATCH',
      requestSchema,
      body,
      responseSchema,
      options,
    });
  }

  async delete<TOutput>(
    path: string,
    responseSchema: z.ZodType<TOutput>,
    options?: Omit<RequestInit, 'method' | 'body'>,
  ): Promise<TOutput> {
    return this.request<void, TOutput>({
      path,
      method: 'DELETE',
      responseSchema,
      options,
    });
  }
}

export const apiClient = new ApiClient();
