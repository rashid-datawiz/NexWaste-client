'use client';

import { Suspense, useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useSearchParams } from 'next/navigation';
import {
  AlertCircle,
  ArrowLeft,
  Ban,
  Check,
  CheckCircle2,
  CreditCard,
  Loader2,
  RefreshCw,
} from 'lucide-react';
import { toast } from 'sonner';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import {
  PaymentStatusBadge,
  ProcessingStatusBadge,
  RequestStatusBadge,
} from '@/components/ui/status-badge';
import { ApiClientError, customerApi, paymentApi } from '@/lib/api';
import type {
  CustomerRequestDetails,
  RequestStatus,
  ServiceArea,
  UserProfile,
} from '@/types';

const NORMAL_FLOW: ReadonlyArray<{ status: RequestStatus; label: string }> = [
  { status: 'REQUESTED', label: 'Requested' },
  { status: 'APPROVED', label: 'Approved' },
  { status: 'SCHEDULED', label: 'Scheduled' },
  { status: 'AWAITING_PAYMENT', label: 'Collected & Billed' },
  { status: 'PAID', label: 'Paid (Verified)' },
  { status: 'COMPLETED', label: 'Recycled & Completed' },
];

const CANCELLABLE: ReadonlyArray<RequestStatus> = [
  'REQUESTED',
  'APPROVED',
  'SCHEDULED',
];

function getFlowStepIndex(status: RequestStatus): number {
  if (status === 'COLLECTED') return 3;
  return NORMAL_FLOW.findIndex((s) => s.status === status);
}

function RequestDetailsInner() {
  const params = useParams<{ id: string }>();
  const searchParams = useSearchParams();
  const requestId = params?.id ?? '';
  const paymentQuery = searchParams.get('payment');

  const [data, setData] = useState<CustomerRequestDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [cancelOpen, setCancelOpen] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [paying, setPaying] = useState(false);
  const [pollingWebhook, setPollingWebhook] = useState(false);

  const loadRequest = useCallback(async (silent = false) => {
    if (!requestId) return;
    if (!silent) setLoading(true);
    setError(null);
    try {
      const res = await customerApi.getRequest(requestId);
      setData(res.data);
      return res.data;
    } catch (err) {
      if (!silent) {
        setError(
          err instanceof ApiClientError
            ? err.message
            : 'Unable to load collection request.'
        );
      }
      return null;
    } finally {
      if (!silent) setLoading(false);
    }
  }, [requestId]);

  useEffect(() => {
    void loadRequest();
  }, [loadRequest]);

  // Never mark PAID from query params: poll backend until Stripe webhook verifies it.
  useEffect(() => {
    if (paymentQuery !== 'success' || !data || data.paymentStatus === 'PAID') {
      setPollingWebhook(false);
      return;
    }

    setPollingWebhook(true);
    let attempts = 0;
    const interval = setInterval(() => {
      attempts += 1;
      void (async () => {
        const updated = await loadRequest(true);
        if (updated?.paymentStatus === 'PAID') {
          setPollingWebhook(false);
          toast.success('Payment verified by Stripe webhook!');
          clearInterval(interval);
        } else if (attempts >= 12) {
          setPollingWebhook(false);
          clearInterval(interval);
        }
      })();
    }, 2500);

    return () => clearInterval(interval);
  }, [paymentQuery, data, loadRequest]);

  const handleCancel = async () => {
    if (!data) return;
    setCancelling(true);
    try {
      const res = await customerApi.cancelRequest(data._id);
      setData(res.data);
      setCancelOpen(false);
      toast.success(`Cancelled request ${data.requestNumber}.`);
    } catch (err) {
      toast.error(
        err instanceof ApiClientError
          ? err.message
          : 'Unable to cancel request.'
      );
    } finally {
      setCancelling(false);
    }
  };

  const handlePayNow = async () => {
    if (!data) return;
    setPaying(true);
    try {
      const res = await paymentApi.createCheckoutSession(data._id);
      window.location.assign(res.data.url);
    } catch (err) {
      toast.error(
        err instanceof ApiClientError
          ? err.message
          : 'Unable to start Stripe Checkout.'
      );
      setPaying(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-5 animate-pulse">
        <div className="h-24 rounded-[3px] bg-white border border-line" />
        <div className="h-40 rounded-[3px] bg-white border border-line" />
        <div className="h-64 rounded-[3px] bg-white border border-line" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="rounded-[3px] border border-red-200 bg-red-50 p-8 text-center space-y-4">
        <AlertCircle className="mx-auto h-8 w-8 text-red-600" />
        <p className="text-sm font-bold text-red-800">{error}</p>
        <Link href="/dashboard/requests" className="nw-btn-glass !min-h-[40px]">
          <ArrowLeft className="h-4 w-4" />
          <span>Back to My Requests</span>
        </Link>
      </div>
    );
  }

  const area =
    data.areaId && typeof data.areaId === 'object'
      ? (data.areaId as ServiceArea)
      : null;
  const operator =
    data.operatorId && typeof data.operatorId === 'object'
      ? (data.operatorId as UserProfile)
      : null;

  const currentIdx = getFlowStepIndex(data.status);
  const canCancel = CANCELLABLE.includes(data.status);
  const canPay =
    data.status === 'AWAITING_PAYMENT' &&
    data.paymentStatus !== 'PAID' &&
    data.finalFee !== null &&
    data.finalFee > 0;

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <Link
        href="/dashboard/requests"
        className="inline-flex items-center gap-1.5 text-xs font-extrabold text-forest hover:text-forest-mid"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        <span>Back to My Requests</span>
      </Link>

      {/* Stripe Return Banners (Strictly Webhook-Verified) */}
      {paymentQuery === 'success' && data.paymentStatus !== 'PAID' && (
        <div className="rounded-[3px] border border-amber-200 bg-amber-50 p-4 flex items-center gap-3 text-xs font-bold text-amber-900">
          {pollingWebhook ? (
            <Loader2 className="h-4 w-4 animate-spin shrink-0 text-amber-700" />
          ) : (
            <RefreshCw className="h-4 w-4 shrink-0 text-amber-700" />
          )}
          <span className="flex-1">
            Stripe Checkout returned. Waiting for our server&apos;s cryptographic
            webhook to verify your payment before marking this request PAID...
          </span>
          <button
            type="button"
            onClick={() => void loadRequest()}
            className="underline font-extrabold cursor-pointer"
          >
            Refresh Status
          </button>
        </div>
      )}

      {paymentQuery === 'cancelled' && data.paymentStatus !== 'PAID' && (
        <div className="rounded-[3px] border border-slate-200 bg-white p-4 text-xs font-bold text-ink-body">
          Checkout was cancelled. You can retry payment anytime while the request
          remains in <strong>AWAITING PAYMENT</strong> status.
        </div>
      )}

      {/* Header Card */}
      <div className="rounded-[3px] border border-[#dce8e0] bg-white p-6 sm:p-7 shadow-card-rest flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <p className="font-mono text-xs font-extrabold text-forest-mid">
            {data.requestNumber}
          </p>
          <h2 className="mt-1 text-2xl sm:text-3xl font-extrabold tracking-[-0.03em] text-forest">
            Collection Request Details
          </h2>
          <div className="mt-2.5 flex flex-wrap items-center gap-2">
            <RequestStatusBadge status={data.status} />
            <PaymentStatusBadge status={data.paymentStatus} />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {canPay && (
            <button
              type="button"
              disabled={paying}
              onClick={() => void handlePayNow()}
              className="nw-btn-green !min-h-[44px] !px-5 cursor-pointer disabled:opacity-60"
            >
              {paying ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <CreditCard className="h-4 w-4" />
              )}
              <span>Pay ${data.finalFee?.toFixed(2)} via Stripe</span>
            </button>
          )}

          {canCancel && (
            <button
              type="button"
              onClick={() => setCancelOpen(true)}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-[3.5px] border border-red-200 bg-red-50 px-4 py-2 text-xs font-extrabold text-red-700 hover:bg-red-100 cursor-pointer"
            >
              <Ban className="h-4 w-4" />
              <span>Cancel Request</span>
            </button>
          )}
        </div>
      </div>

      {/* Lifecycle Timeline */}
      {data.status === 'REJECTED' || data.status === 'CANCELLED' ? (
        <div className="rounded-[3px] border border-red-200 bg-red-50 p-5 text-sm text-red-800">
          <p className="font-extrabold">
            Request Status: {data.status}
          </p>
          {data.rejectionReason && (
            <p className="mt-1 text-xs">Reason: {data.rejectionReason}</p>
          )}
        </div>
      ) : (
        <section className="rounded-[3px] border border-[#dce8e0] bg-white p-6 shadow-card-rest overflow-x-auto">
          <p className="text-[10.5px] font-extrabold uppercase tracking-[0.16em] text-forest-mid mb-4">
            Collection Lifecycle Timeline
          </p>
          <ol className="flex items-start justify-between min-w-[600px] gap-2">
            {NORMAL_FLOW.map((stage, idx) => {
              const reached = currentIdx >= idx;
              const isCurrent = currentIdx === idx;
              return (
                <li
                  key={stage.status}
                  className="flex flex-col items-center text-center flex-1 relative"
                >
                  <span
                    className={`inline-flex h-8 w-8 items-center justify-center rounded-full text-xs font-extrabold border-2 z-10 ${
                      reached
                        ? 'bg-forest border-forest text-eco-lime'
                        : 'bg-white border-[#d6e5db] text-ink-subtle'
                    } ${isCurrent ? 'ring-4 ring-eco-lime/35' : ''}`}
                  >
                    {reached ? <Check className="h-4 w-4" /> : idx + 1}
                  </span>
                  <span
                    className={`mt-2 text-[11px] font-extrabold leading-tight ${
                      reached ? 'text-forest' : 'text-ink-subtle'
                    }`}
                  >
                    {stage.label}
                  </span>
                </li>
              );
            })}
          </ol>
        </section>
      )}

      {/* Details Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-xs">
        <div className="rounded-[3px] border border-[#dce8e0] bg-white p-6 space-y-2 shadow-card-rest">
          <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-forest-mid">
            Pickup &amp; Schedule
          </p>
          <p className="text-base font-extrabold text-forest">
            {area ? `${area.name}, ${area.city}` : 'Service Area'}
          </p>
          <p className="text-ink-body">{data.pickupAddress}</p>
          <p className="text-ink-muted pt-1">
            Preferred: {new Date(data.preferredDate).toLocaleDateString()} ·{' '}
            {data.preferredTimeSlot}
          </p>
          {data.scheduledDate && (
            <p className="font-bold text-indigo-700">
              Confirmed Slot: {new Date(data.scheduledDate).toLocaleDateString()}{' '}
              · {data.scheduledTimeSlot}
            </p>
          )}
          {data.instructions && (
            <p className="text-ink-muted pt-1">Notes: {data.instructions}</p>
          )}
        </div>

        <div className="rounded-[3px] border border-[#dce8e0] bg-white p-6 space-y-2 shadow-card-rest">
          <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-forest-mid">
            Assigned Operator &amp; Billing
          </p>
          <p className="text-base font-extrabold text-forest">
            {operator ? operator.name : 'Pending Operator Assignment'}
          </p>
          {operator && (
            <p className="text-ink-muted">
              {operator.phone} · {operator.email}
            </p>
          )}
          <div className="pt-2 border-t border-[#e8f0eb] flex items-center justify-between">
            <span className="text-ink-muted">Estimated Fee</span>
            <strong className="text-forest">
              ${data.estimatedFee.toFixed(2)}
            </strong>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-ink-muted">Final Payable Fee</span>
            <strong className="text-base font-extrabold text-forest">
              {data.finalFee !== null
                ? `$${data.finalFee.toFixed(2)}`
                : 'Awaiting collection'}
            </strong>
          </div>
        </div>
      </div>

      {/* Items Table */}
      <section className="rounded-[3px] border border-[#dce8e0] bg-white overflow-hidden shadow-card-rest">
        <div className="px-6 py-4 border-b border-[#e5ece8]">
          <h3 className="text-base font-extrabold text-forest">
            Waste Items &amp; Verified Weights
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-eco-mist font-extrabold uppercase tracking-[0.1em] text-forest">
              <tr>
                <th className="px-5 py-3">Category</th>
                <th className="px-5 py-3">Locked Rate</th>
                <th className="px-5 py-3">Est. Weight</th>
                <th className="px-5 py-3">Actual Weight</th>
                <th className="px-5 py-3">Recycled / Non-Rec</th>
                <th className="px-5 py-3">Processing</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#edf3ef]">
              {data.items.map((item) => (
                <tr key={item._id}>
                  <td className="px-5 py-3.5 font-extrabold text-forest">
                    {item.categoryNameSnapshot}
                    {item.description && (
                      <p className="font-normal text-ink-muted mt-0.5">
                        {item.description}
                      </p>
                    )}
                  </td>
                  <td className="px-5 py-3.5">
                    ${item.unitPriceSnapshot.toFixed(2)}/kg
                  </td>
                  <td className="px-5 py-3.5">{item.estimatedWeightKg} kg</td>
                  <td className="px-5 py-3.5 font-extrabold text-forest">
                    {item.actualWeightKg !== null
                      ? `${item.actualWeightKg} kg`
                      : '—'}
                  </td>
                  <td className="px-5 py-3.5">
                    {item.recyclableWeightKg !== null
                      ? `${item.recyclableWeightKg} kg / ${item.nonRecyclableWeightKg ?? 0} kg`
                      : '—'}
                  </td>
                  <td className="px-5 py-3.5">
                    <ProcessingStatusBadge status={item.processingStatus} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {data.collectionProofImage && (
        <section className="rounded-[3px] border border-[#dce8e0] bg-white p-6 space-y-3 shadow-card-rest">
          <h3 className="text-sm font-extrabold text-forest flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-forest-mid" />
            <span>Operator Collection Proof</span>
          </h3>
          <img
            src={data.collectionProofImage}
            alt="Collection proof"
            className="max-h-72 rounded-xs border border-[#dce8e0] object-cover"
          />
          {data.collectionNotes && (
            <p className="text-xs text-ink-muted">{data.collectionNotes}</p>
          )}
        </section>
      )}

      <ConfirmDialog
        open={cancelOpen}
        onOpenChange={setCancelOpen}
        title={`Cancel ${data.requestNumber}?`}
        description="You can cancel without penalty before collection begins. Any assigned operator and administrators will be notified."
        confirmLabel="Yes, Cancel Request"
        variant="danger"
        isLoading={cancelling}
        onConfirm={handleCancel}
      />
    </div>
  );
}

export default function CustomerRequestDetailsPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[45vh] flex items-center justify-center">
          <Loader2 className="h-6 w-6 animate-spin text-forest-mid" />
        </div>
      }
    >
      <RequestDetailsInner />
    </Suspense>
  );
}
