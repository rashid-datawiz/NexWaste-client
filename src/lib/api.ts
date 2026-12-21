import {
  API_BASE_URL,
  getStoredJwt,
  refreshJwtFromSession,
  setStoredJwt,
} from './auth-client';
import type {
  AdminDashboardData,
  AdminRequestDetails,
  ApiSuccessResponse,
  CheckoutSessionResult,
  CollectionRequest,
  CustomerDashboardData,
  CustomerRequestDetails,
  NotificationItem,
  OperatorDashboardData,
  OperatorDetails,
  OperatorWithStats,
  PaymentRecord,
  PaymentStatus,
  RecyclingCenter,
  RequestStatus,
  ServiceArea,
  UploadedImageResult,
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

export const uploadApi = {
  image: (
    file: File,
    folder: 'categories' | 'profiles' | 'waste' | 'proofs' | 'general' = 'general'
  ) => {
    const formData = new FormData();
    formData.append('image', file);
    return api.post<UploadedImageResult>(`/api/upload?folder=${folder}`, formData);
  },
};

function toQueryString(params: Record<string, string | number | boolean | undefined>) {
  const qs = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== '') {
      qs.set(key, String(value));
    }
  }
  const str = qs.toString();
  return str ? `?${str}` : '';
}

export const adminApi = {
  getDashboard: () => api.get<AdminDashboardData>('/api/admin/dashboard'),

  // Categories
  listCategories: (filter: { search?: string; isActive?: boolean } = {}) =>
    api.get<WasteCategory[]>(`/api/admin/categories${toQueryString(filter)}`),
  createCategory: (payload: {
    name: string;
    slug?: string;
    description: string;
    image: string;
    acceptedExamples: string[];
    pricePerKg: number;
    isActive: boolean;
  }) => api.post<WasteCategory>('/api/admin/categories', payload),
  updateCategory: (
    id: string,
    payload: Partial<{
      name: string;
      slug: string;
      description: string;
      image: string;
      acceptedExamples: string[];
      pricePerKg: number;
      isActive: boolean;
    }>
  ) => api.patch<WasteCategory>(`/api/admin/categories/${id}`, payload),
  deleteCategory: (id: string) =>
    api.delete<WasteCategory>(`/api/admin/categories/${id}`),

  // Service Areas
  listAreas: (filter: { search?: string; city?: string; isActive?: boolean } = {}) =>
    api.get<ServiceArea[]>(`/api/admin/areas${toQueryString(filter)}`),
  createArea: (payload: {
    name: string;
    city: string;
    description?: string;
    isActive: boolean;
  }) => api.post<ServiceArea>('/api/admin/areas', payload),
  updateArea: (
    id: string,
    payload: Partial<{
      name: string;
      city: string;
      description: string;
      isActive: boolean;
    }>
  ) => api.patch<ServiceArea>(`/api/admin/areas/${id}`, payload),
  deleteArea: (id: string) =>
    api.delete<ServiceArea>(`/api/admin/areas/${id}`),

  // Recycling Centers
  listRecyclingCenters: (filter: { search?: string; isActive?: boolean } = {}) =>
    api.get<RecyclingCenter[]>(
      `/api/admin/recycling-centers${toQueryString(filter)}`
    ),
  createRecyclingCenter: (payload: {
    name: string;
    address: string;
    isActive: boolean;
  }) => api.post<RecyclingCenter>('/api/admin/recycling-centers', payload),
  updateRecyclingCenter: (
    id: string,
    payload: Partial<{ name: string; address: string; isActive: boolean }>
  ) =>
    api.patch<RecyclingCenter>(`/api/admin/recycling-centers/${id}`, payload),
  deleteRecyclingCenter: (id: string) =>
    api.delete<RecyclingCenter>(`/api/admin/recycling-centers/${id}`),

  // Operators
  listOperators: (filter: { search?: string; isActive?: boolean } = {}) =>
    api.get<OperatorWithStats[]>(
      `/api/admin/operators${toQueryString(filter)}`
    ),
  getOperator: (id: string) =>
    api.get<OperatorDetails>(`/api/admin/operators/${id}`),
  createOperator: (payload: {
    name: string;
    email: string;
    phone: string;
    password: string;
    image?: string | null;
  }) => api.post<OperatorWithStats>('/api/admin/operators', payload),
  updateOperator: (
    id: string,
    payload: Partial<{
      name: string;
      phone: string;
      image: string | null;
      isActive: boolean;
    }>
  ) => api.patch<OperatorWithStats>(`/api/admin/operators/${id}`, payload),
  deleteOperator: (id: string) =>
    api.delete<UserProfile>(`/api/admin/operators/${id}`),

  // Collection Requests
  listRequests: (
    filter: {
      search?: string;
      status?: RequestStatus | '';
      paymentStatus?: PaymentStatus | '';
      sortBy?: 'createdAt' | 'preferredDate' | 'estimatedFee' | 'finalFee' | 'status';
      sortOrder?: 'asc' | 'desc';
      page?: number;
      limit?: number;
    } = {}
  ) =>
    api.get<CollectionRequest[]>(
      `/api/admin/requests${toQueryString(filter)}`
    ),
  getRequest: (id: string) =>
    api.get<AdminRequestDetails>(`/api/admin/requests/${id}`),
  approveRequest: (id: string, operatorId: string) =>
    api.patch<AdminRequestDetails>(`/api/admin/requests/${id}/approve`, {
      operatorId,
    }),
  reassignRequest: (id: string, operatorId: string) =>
    api.patch<AdminRequestDetails>(`/api/admin/requests/${id}/reassign`, {
      operatorId,
    }),
  rejectRequest: (id: string, rejectionReason: string) =>
    api.patch<AdminRequestDetails>(`/api/admin/requests/${id}/reject`, {
      rejectionReason,
    }),
};

export const customerApi = {
  getDashboard: () =>
    api.get<CustomerDashboardData>('/api/customer/dashboard'),
  createRequest: (payload: {
    areaId: string;
    pickupAddress: string;
    preferredDate: string;
    preferredTimeSlot: string;
    instructions?: string;
    items: Array<{
      categoryId: string;
      estimatedWeightKg: number;
      description?: string;
      wasteImage?: string | null;
    }>;
  }) => api.post<CustomerRequestDetails>('/api/customer/requests', payload),
  listRequests: (
    filter: {
      search?: string;
      status?: RequestStatus | '';
      sortBy?: 'createdAt' | 'preferredDate' | 'estimatedFee' | 'finalFee' | 'status';
      sortOrder?: 'asc' | 'desc';
      page?: number;
      limit?: number;
    } = {}
  ) =>
    api.get<CollectionRequest[]>(
      `/api/customer/requests${toQueryString(filter)}`
    ),
  getRequest: (id: string) =>
    api.get<CustomerRequestDetails>(`/api/customer/requests/${id}`),
  cancelRequest: (id: string) =>
    api.patch<CustomerRequestDetails>(`/api/customer/requests/${id}/cancel`),
  listPayments: (page = 1, limit = 10) =>
    api.get<PaymentRecord[]>(
      `/api/customer/payments${toQueryString({ page, limit })}`
    ),
};

export const paymentApi = {
  createCheckoutSession: (requestId: string) =>
    api.post<CheckoutSessionResult>('/api/payments/create-checkout-session', {
      requestId,
    }),
};

export const operatorApi = {
  getDashboard: () =>
    api.get<OperatorDashboardData>('/api/operator/dashboard'),
  listRequests: (
    filter: {
      search?: string;
      status?: RequestStatus | '';
      sortBy?: 'createdAt' | 'preferredDate' | 'scheduledDate' | 'status';
      sortOrder?: 'asc' | 'desc';
      page?: number;
      limit?: number;
    } = {}
  ) =>
    api.get<CollectionRequest[]>(
      `/api/operator/requests${toQueryString(filter)}`
    ),
  getRequest: (id: string) =>
    api.get<CollectionRequest>(`/api/operator/requests/${id}`),
  schedulePickup: (
    id: string,
    payload: { scheduledDate: string; scheduledTimeSlot: string }
  ) =>
    api.patch<CollectionRequest>(`/api/operator/requests/${id}/schedule`, payload),
  recordCollection: (
    id: string,
    payload: {
      items: Array<{ itemId: string; actualWeightKg: number }>;
      collectionProofImage?: string | null;
      collectionNotes?: string;
    }
  ) =>
    api.patch<CollectionRequest>(`/api/operator/requests/${id}/collect`, payload),
  recordRecycling: (
    id: string,
    payload: {
      items: Array<{
        itemId: string;
        recyclableWeightKg: number;
        nonRecyclableWeightKg: number;
        recyclingCenterId?: string | null;
        processingNotes?: string;
      }>;
    }
  ) =>
    api.patch<CollectionRequest>(
      `/api/operator/requests/${id}/recycling`,
      payload
    ),
  completeRequest: (id: string) =>
    api.patch<CollectionRequest>(`/api/operator/requests/${id}/complete`),
};
