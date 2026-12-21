import {
  API_BASE_URL,
  getStoredJwt,
  refreshJwtFromSession,
  setStoredJwt,
} from './auth-client';
import type {
  ApiSuccessResponse,
  NotificationItem,
  RecyclingCenter,
  ServiceArea,
  UserProfile,
  WasteCategory,
} from '@/types';

export class ApiClientError extends Error {
  public readonly status: number;
  public readonly code: string;

  constructor(status: number, code: string, message: string) {
    super(message);
    this.name = 'ApiClientError';
    this.status = status;
    this.code = code;
  }
}

interface FetchOptions extends Omit<RequestInit, 'body'> {
  auth?: boolean;
  body?: unknown;
}

async function executeFetch<T>(
  path: string,
  options: FetchOptions = {},
  isRetry = false
): Promise<ApiSuccessResponse<T>> {
  const { auth = true, body, headers: customHeaders, ...rest } = options;
  const headers = new Headers(customHeaders);

  const isFormData = typeof FormData !== 'undefined' && body instanceof FormData;
  if (!isFormData && body !== undefined && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  if (auth) {
    let token = getStoredJwt();
    if (!token) {
      token = await refreshJwtFromSession();
    }
    if (token) {
      headers.set('Authorization', `Bearer ${token}`);
    }
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...rest,
    headers,
    credentials: 'include',
    body:
      body === undefined
        ? undefined
        : isFormData
          ? (body as FormData)
          : JSON.stringify(body),
  });

  // Automatically attempt one token refresh if a cached JWT expired while session is still alive.
  if (response.status === 401 && auth && !isRetry) {
    const freshToken = await refreshJwtFromSession();
    if (freshToken) {
      return executeFetch<T>(path, options, true);
    }
    setStoredJwt(null);
  }

  const payload = await response.json().catch(() => null);

  if (!response.ok) {
    const code = payload?.error?.code ?? 'API_ERROR';
    const message =
      payload?.error?.message ??
      payload?.message ??
      `Request failed with status ${response.status}`;
    throw new ApiClientError(response.status, code, message);
  }

  return payload as ApiSuccessResponse<T>;
}

export const api = {
  get: <T>(path: string, options?: Omit<FetchOptions, 'method' | 'body'>) =>
    executeFetch<T>(path, { ...options, method: 'GET' }),
  post: <T>(path: string, body?: unknown, options?: Omit<FetchOptions, 'method' | 'body'>) =>
    executeFetch<T>(path, { ...options, method: 'POST', body }),
  patch: <T>(path: string, body?: unknown, options?: Omit<FetchOptions, 'method' | 'body'>) =>
    executeFetch<T>(path, { ...options, method: 'PATCH', body }),
  delete: <T>(path: string, options?: Omit<FetchOptions, 'method' | 'body'>) =>
    executeFetch<T>(path, { ...options, method: 'DELETE' }),
};

// Typed Public & Shared API Helpers
export const publicApi = {
  getCategories: () =>
    api.get<WasteCategory[]>('/api/public/categories', { auth: false }),
  getAreas: () =>
    api.get<ServiceArea[]>('/api/public/areas', { auth: false }),
  getRecyclingCenters: () =>
    api.get<RecyclingCenter[]>('/api/public/recycling-centers', { auth: false }),
};

export const userApi = {
  getMe: () => api.get<UserProfile>('/api/users/me'),
  updateMe: (data: { name?: string; phone?: string; image?: string | null }) =>
    api.patch<UserProfile>('/api/users/me', data),
};

export const notificationApi = {
  list: (limit = 20) =>
    api.get<NotificationItem[]>(`/api/notifications?limit=${limit}`),
  markRead: (id: string) =>
    api.patch<NotificationItem>(`/api/notifications/${id}/read`),
  markAllRead: () =>
    api.patch<{ modifiedCount: number }>('/api/notifications/read-all'),
};

export const aiApi = {
  chat: (
    message: string,
    history: Array<{ role: 'user' | 'model'; text: string }> = []
  ) =>
    api.post<{ reply: string; model: string }>('/api/ai/chat', {
      message,
      history,
    }),
};
