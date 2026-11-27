import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';
import { API_CONFIG } from './config';
import { ENDPOINTS } from './endpoints';
import { mockAdapter } from './mock/adapter';

export interface Tokens {
  accessToken: string;
  refreshToken: string;
}

/** The auth feature plugs itself in here, so core never imports from features. */
interface AuthBridge {
  getTokens: () => Tokens | null;
  onTokens: (tokens: Tokens) => void;
  onSessionExpired: () => void;
}
let bridge: AuthBridge | null = null;
export const setAuthBridge = (b: AuthBridge) => {
  bridge = b;
};

export const apiClient = axios.create({
  baseURL: API_CONFIG.baseURL,
  timeout: API_CONFIG.timeoutMs,
  headers: { Accept: 'application/json' },
  ...(API_CONFIG.useMock ? { adapter: mockAdapter } : {}),
});

apiClient.interceptors.request.use((config) => {
  const token = bridge?.getTokens()?.accessToken;
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

let refreshing: Promise<Tokens> | null = null;

apiClient.interceptors.response.use(undefined, async (error: AxiosError) => {
  const original = error.config as (InternalAxiosRequestConfig & { _retried?: boolean }) | undefined;
  const tokens = bridge?.getTokens();
  const isAuthCall = original?.url === ENDPOINTS.auth.login || original?.url === ENDPOINTS.auth.refresh;

  if (error.response?.status !== 401 || !original || original._retried || isAuthCall || !tokens) {
    throw error;
  }
  original._retried = true;
  try {
    // One shared refresh, even if many requests fail at the same time.
    refreshing ??= apiClient
      .post<Tokens>(ENDPOINTS.auth.refresh, { refreshToken: tokens.refreshToken })
      .then((r) => r.data)
      .finally(() => {
        refreshing = null;
      });
    bridge?.onTokens(await refreshing);
    return apiClient(original);
  } catch (refreshError) {
    // Only sign out when the server rejects the refresh token, not on network trouble.
    const status = (refreshError as AxiosError).response?.status;
    if (status === 400 || status === 401 || status === 403) bridge?.onSessionExpired();
    throw refreshError;
  }
});

export function getErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as { message?: string } | undefined;
    if (data?.message) return data.message;
    if (!error.response) return 'Cannot reach the server. Check your connection.';
  }
  return 'Something went wrong. Please try again.';
}

export const http = {
  get: <T>(url: string, params?: object) => apiClient.get<T>(url, { params }).then((r) => r.data),
  post: <T>(url: string, body?: object) => apiClient.post<T>(url, body).then((r) => r.data),
  put: <T>(url: string, body?: object) => apiClient.put<T>(url, body).then((r) => r.data),
};
