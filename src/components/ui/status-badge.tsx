import { cn } from '@/lib/utils';
import type { PaymentStatus, ProcessingStatus, RequestStatus } from '@/types';

const REQUEST_STATUS_STYLES: Record<RequestStatus, string> = {
  REQUESTED: 'border-amber-200 bg-amber-50 text-amber-800',
  APPROVED: 'border-sky-200 bg-sky-50 text-sky-800',
  SCHEDULED: 'border-indigo-200 bg-indigo-50 text-indigo-800',
  COLLECTED: 'border-teal-200 bg-teal-50 text-teal-800',
  AWAITING_PAYMENT: 'border-orange-200 bg-orange-50 text-orange-800',
  PAID: 'border-emerald-200 bg-emerald-50 text-emerald-800',
  COMPLETED: 'border-eco-lime/60 bg-eco-light text-forest',
  REJECTED: 'border-red-200 bg-red-50 text-red-700',
  CANCELLED: 'border-slate-200 bg-slate-100 text-slate-600',
};

const PAYMENT_STATUS_STYLES: Record<PaymentStatus, string> = {
  UNPAID: 'border-slate-200 bg-slate-100 text-slate-600',
  PENDING: 'border-amber-200 bg-amber-50 text-amber-800',
  PAID: 'border-emerald-200 bg-emerald-50 text-emerald-800',
  FAILED: 'border-red-200 bg-red-50 text-red-700',
};

export function RequestStatusBadge({
  status,
  className,
}: {
  status: RequestStatus;
  className?: string;
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-[2.5px] border px-2.5 py-0.5 text-[10.5px] font-extrabold uppercase tracking-[0.08em] whitespace-nowrap',
        REQUEST_STATUS_STYLES[status],
        className
      )}
    >
      {status.replace(/_/g, ' ')}
    </span>
  );
}

export function PaymentStatusBadge({
  status,
  className,
}: {
  status: PaymentStatus;
  className?: string;
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-[2.5px] border px-2.5 py-0.5 text-[10.5px] font-extrabold uppercase tracking-[0.08em] whitespace-nowrap',
        PAYMENT_STATUS_STYLES[status],
        className
      )}
    >
      {status}
    </span>
  );
}

export function ProcessingStatusBadge({
  status,
  className,
}: {
  status: ProcessingStatus;
  className?: string;
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-[2.5px] border px-2.5 py-0.5 text-[10.5px] font-extrabold uppercase tracking-[0.08em] whitespace-nowrap',
        status === 'PROCESSED'
          ? 'border-eco-lime/60 bg-eco-light text-forest'
          : 'border-amber-200 bg-amber-50 text-amber-800',
        className
      )}
    >
      {status}
    </span>
  );
}

export function ActiveBadge({
  isActive,
  className,
}: {
  isActive: boolean;
  className?: string;
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-[2.5px] border px-2.5 py-0.5 text-[10.5px] font-extrabold uppercase tracking-[0.08em] whitespace-nowrap',
        isActive
          ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
          : 'border-slate-200 bg-slate-100 text-slate-600',
        className
      )}
    >
      <span
        className={cn(
          'h-1.5 w-1.5 rounded-full',
          isActive ? 'bg-emerald-600' : 'bg-slate-400'
        )}
      />
      {isActive ? 'Active' : 'Inactive'}
    </span>
  );
}
