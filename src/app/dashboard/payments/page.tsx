'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  CreditCard,
} from 'lucide-react';
import { toast } from 'sonner';
import { PaymentStatusBadge } from '@/components/ui/status-badge';
import { ApiClientError, customerApi } from '@/lib/api';
import type { CollectionRequest, PaginationMeta, PaymentRecord } from '@/types';

export default function CustomerPaymentsPage() {
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta | null>(null);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  const loadPayments = useCallback(async () => {
    setLoading(true);
    try {
      const res = await customerApi.listPayments(page, 10);
      setPayments(res.data);
      setPagination(res.pagination ?? null);
    } catch (err) {
      toast.error(
        err instanceof ApiClientError
          ? err.message
          : 'Failed to load payment history.'
      );
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    void loadPayments();
  }, [loadPayments]);

  return (
    <div className="space-y-5">
      <div>
        <span className="nw-eyebrow">Verified Stripe Invoices</span>
        <h2 className="mt-1.5 text-2xl sm:text-3xl font-extrabold tracking-[-0.03em] text-forest">
          Payment History
        </h2>
        <p className="mt-1 text-sm text-ink-muted">
          Every payment status reflects cryptographic Stripe webhook verification.
        </p>
      </div>

      <div className="rounded-[3px] border border-[#dce8e0] bg-white overflow-hidden shadow-card-rest">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#e2ece5] bg-eco-mist text-[10.5px] font-extrabold uppercase tracking-[0.14em] text-forest">
                <th className="px-5 py-3.5">Request #</th>
                <th className="px-5 py-3.5">Amount</th>
                <th className="px-5 py-3.5">Method</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5">Paid / Created</th>
                <th className="px-5 py-3.5">Transaction Ref</th>
                <th className="px-5 py-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#edf3ef] text-sm">
              {loading ? (
                Array.from({ length: 4 }).map((_, i) => (
                  <tr key={i} className="animate-pulse">
                    <td colSpan={7} className="px-5 py-4">
                      <div className="h-8 rounded-xs bg-eco-mist" />
                    </td>
                  </tr>
                ))
              ) : payments.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-5 py-14 text-center space-y-2">
                    <CreditCard className="mx-auto h-8 w-8 text-forest-mid/40" />
                    <p className="text-sm font-extrabold text-forest">
                      No payment records yet.
                    </p>
                  </td>
                </tr>
              ) : (
                payments.map((pay) => {
                  const req =
                    pay.requestId && typeof pay.requestId === 'object'
                      ? (pay.requestId as CollectionRequest)
                      : null;
                  return (
                    <tr key={pay._id} className="hover:bg-eco-mist/40 text-xs">
                      <td className="px-5 py-4 font-mono font-extrabold text-forest whitespace-nowrap">
                        {req?.requestNumber ?? '—'}
                      </td>
                      <td className="px-5 py-4 font-extrabold text-forest whitespace-nowrap">
                        ${pay.amount.toFixed(2)}
                      </td>
                      <td className="px-5 py-4 font-semibold text-ink-body">
                        {pay.method}
                      </td>
                      <td className="px-5 py-4">
                        <PaymentStatusBadge status={pay.status} />
                      </td>
                      <td className="px-5 py-4 text-ink-muted whitespace-nowrap">
                        {pay.paidAt
                          ? new Date(pay.paidAt).toLocaleString()
                          : new Date(pay.createdAt).toLocaleString()}
                      </td>
                      <td className="px-5 py-4 font-mono text-[11px] text-ink-muted max-w-[200px] truncate">
                        {pay.transactionId ?? pay.stripeSessionId}
                      </td>
                      <td className="px-5 py-4 text-right whitespace-nowrap">
                        {req && (
                          <Link
                            href={`/dashboard/requests/${req._id}`}
                            className="inline-flex items-center gap-1 rounded-xs border border-[#d6e5db] bg-white px-3 py-1.5 font-extrabold text-forest hover:bg-eco-mist"
                          >
                            <span>View</span>
                            <ArrowRight className="h-3 w-3" />
                          </Link>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {pagination && pagination.totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-[#e2ece5] px-5 py-3.5 bg-eco-mist/40 text-xs">
            <span className="font-semibold text-ink-muted">
              Page <strong className="text-forest">{pagination.page}</strong> of{' '}
              <strong className="text-forest">{pagination.totalPages}</strong>
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={!pagination.hasPrev}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="nw-btn-glass !min-h-[34px] !px-3 !py-1 !text-xs disabled:opacity-45 cursor-pointer"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                <span>Prev</span>
              </button>
              <button
                type="button"
                disabled={!pagination.hasNext}
                onClick={() => setPage((p) => p + 1)}
                className="nw-btn-glass !min-h-[34px] !px-3 !py-1 !text-xs disabled:opacity-45 cursor-pointer"
              >
                <span>Next</span>
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
