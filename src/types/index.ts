export const USER_ROLES = ['CUSTOMER', 'OPERATOR', 'ADMIN'] as const;
export type UserRole = (typeof USER_ROLES)[number];

export const REQUEST_STATUSES = [
  'REQUESTED',
  'APPROVED',
  'REJECTED',
  'SCHEDULED',
  'COLLECTED',
  'AWAITING_PAYMENT',
  'PAID',
  'COMPLETED',
  'CANCELLED',
] as const;
export type RequestStatus = (typeof REQUEST_STATUSES)[number];

export const PAYMENT_STATUSES = ['UNPAID', 'PENDING', 'PAID', 'FAILED'] as const;
export type PaymentStatus = (typeof PAYMENT_STATUSES)[number];

export const PROCESSING_STATUSES = ['PENDING', 'PROCESSED'] as const;
export type ProcessingStatus = (typeof PROCESSING_STATUSES)[number];

export const ROLE_REDIRECTS: Record<UserRole, string> = {
  CUSTOMER: '/dashboard',
  OPERATOR: '/operator/dashboard',
  ADMIN: '/admin/dashboard',
};

export const ROLE_PROFILE_ROUTES: Record<UserRole, string> = {
  CUSTOMER: '/dashboard/profile',
  OPERATOR: '/operator/dashboard',
  ADMIN: '/admin/dashboard',
};

export interface UserProfile {
  _id: string;
  name: string;
  email: string;
  phone: string;
  image: string | null;
  role: UserRole;
  isActive: boolean;
  emailVerified?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface WasteCategory {
  _id: string;
  name: string;
  slug: string;
  description: string;
  image: string;
  acceptedExamples: string[];
  pricePerKg: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ServiceArea {
  _id: string;
  name: string;
  city: string;
  description: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface RecyclingCenter {
  _id: string;
  name: string;
  address: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CollectionRequestItem {
  _id: string;
  categoryId: string | WasteCategory;
  categoryNameSnapshot: string;
  unitPriceSnapshot: number;
  estimatedWeightKg: number;
  actualWeightKg: number | null;
  description?: string;
  wasteImage?: string | null;
  recyclableWeightKg: number | null;
  nonRecyclableWeightKg: number | null;
  recyclingCenterId: string | RecyclingCenter | null;
  processingNotes?: string;
  processingStatus: ProcessingStatus;
}

export interface CollectionRequest {
  _id: string;
  requestNumber: string;
  customerId: string | UserProfile;
  operatorId: string | UserProfile | null;
  areaId: string | ServiceArea;
  items: CollectionRequestItem[];
  pickupAddress: string;
  preferredDate: string;
  preferredTimeSlot: string;
  instructions?: string;
  scheduledDate: string | null;
  scheduledTimeSlot: string | null;
  collectedAt: string | null;
  collectionProofImage?: string | null;
  collectionNotes?: string;
  estimatedFee: number;
  finalFee: number | null;
  status: RequestStatus;
  paymentStatus: PaymentStatus;
  rejectionReason: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface PaymentRecord {
  _id: string;
  requestId: string | CollectionRequest;
  customerId: string;
  stripeSessionId: string;
  transactionId?: string;
  amount: number;
  method: string;
  status: 'PENDING' | 'PAID' | 'FAILED';
  paidAt: string | null;
  createdAt: string;
}

export interface NotificationItem {
  _id: string;
  userId: string;
  title: string;
  message: string;
  type: 'REQUEST' | 'PAYMENT' | 'RECYCLING';
  link?: string | null;
  isRead: boolean;
  createdAt: string;
}

export interface PaginationMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
}

export interface ApiSuccessResponse<T> {
  success: true;
  data: T;
  pagination?: PaginationMeta;
  meta?: Record<string, unknown>;
  action?: string;
  message?: string;
}

// --- Admin Module Types ---

export interface UploadedImageResult {
  url: string;
  publicId: string;
  width: number;
  height: number;
  format: string;
  bytes: number;
}

export interface AdminDashboardSummary {
  totalCustomers: number;
  totalOperators: number;
  totalCollectionRequests: number;
  pendingRequests: number;
  scheduledPickups: number;
  completedRequests: number;
  totalWasteCollectedKg: number;
  totalRecycledWasteKg: number;
  totalRevenue: number;
}

export interface AdminDashboardAnalytics {
  wasteByCategory: Array<{
    categoryId: string;
    categoryName: string;
    totalCollectedWeightKg: number;
    recyclableWeightKg: number;
    nonRecyclableWeightKg: number;
    itemCount: number;
  }>;
  recycledVsNonRecyclable: {
    recyclableWeightKg: number;
    nonRecyclableWeightKg: number;
    totalProcessedWeightKg: number;
    recyclingRatePercent: number;
  };
  monthlyCollectionStats: Array<{
    month: string;
    totalRequests: number;
    completedRequests: number;
    collectedWeightKg: number;
    recyclableWeightKg: number;
  }>;
  monthlyRevenue: Array<{
    month: string;
    revenue: number;
    paymentCount: number;
  }>;
  areaWiseStats: Array<{
    areaId: string;
    areaName: string;
    city: string;
    totalRequests: number;
    completedRequests: number;
    totalCollectedWeightKg: number;
  }>;
  recyclingCenterPerformance: Array<{
    centerId: string;
    centerName: string;
    address: string;
    processedItems: number;
    recyclableWeightKg: number;
    nonRecyclableWeightKg: number;
    totalProcessedWeightKg: number;
  }>;
  requestStatusDistribution: Array<{
    status: RequestStatus;
    count: number;
  }>;
}

export interface AdminDashboardData {
  generatedAt: string;
  summary: AdminDashboardSummary;
  analytics: AdminDashboardAnalytics;
}

export interface OperatorStats {
  totalAssigned: number;
  activeAssigned: number;
  completedCount: number;
  totalCollectedWeightKg: number;
}

export interface OperatorWithStats extends UserProfile {
  stats: OperatorStats;
}

export interface OperatorDetails extends OperatorWithStats {
  assignedRequests: CollectionRequest[];
}

export interface AdminRequestDetails extends CollectionRequest {
  payments?: PaymentRecord[];
}

// --- Customer Module Types ---

export interface CustomerDashboardData {
  summary: {
    totalRequests: number;
    pendingRequests: number;
    scheduledPickups: number;
    completedCollections: number;
    totalWasteCollectedKg: number;
    totalAmountPaid: number;
  };
  statusOverview: Record<RequestStatus, number>;
  recentRequests: CollectionRequest[];
}

export interface CustomerRequestDetails extends CollectionRequest {
  payments?: PaymentRecord[];
}

export interface CheckoutSessionResult {
  sessionId: string;
  url: string;
}

// --- Operator Module Types ---

export interface OperatorDashboardData {
  summary: {
    totalAssignedRequests: number;
    newAssignedRequests: number;
    scheduledPickups: number;
    collectedRequests: number;
    completedRequests: number;
    totalCollectedWeightKg: number;
  };
  charts: {
    collectionStats: Array<{
      month: string;
      requests: number;
      collectedWeightKg: number;
    }>;
    wasteCategoryDistribution: Array<{
      categoryId: string;
      categoryName: string;
      totalActualWeightKg: number;
      totalRecyclableWeightKg: number;
      totalNonRecyclableWeightKg: number;
      itemCount: number;
    }>;
    statusDistribution: Array<{
      status: RequestStatus;
      count: number;
    }>;
  };
  recentRequests: CollectionRequest[];
}
