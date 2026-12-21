'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  CheckCircle2,
  Recycle,
  RefreshCw,
} from 'lucide-react';
import { toast } from 'sonner';
import {
  ProcessingStatusBadge,
  RequestStatusBadge,
} from '@/components/ui/status-badge';
import { ApiClientError, operatorApi } from '@/lib/api';
import type { CollectionRequest, UserProfile } from '@/types';

export default function OperatorRecyclingPage() {
  const [paidRequests, setPaidRequests] = useState<CollectionRequest[]>([]);
  const [completedRequests, setCompletedRequests] = useState<CollectionRequest[]>([]);
  const [loading, setLoading] = useState(true);

  const loadQueue = useCallback(async () => {
    setLoading(true);
    try {
      const [paidRes, compRes] = await Promise.all([
        operatorApi.listRequests({ status: 'PAID', page: 1, limit: 50 }),
        operatorApi.listRequests({ status: 'COMPLETED', page: 1, limit: 15 }),
      ]);
      setPaidRequests(paidRes.data);
      setCompletedRequests(compRes.data);
    } catch (err) {
      toast.error(
        err instanceof ApiClientError
          ? err.message
          : 'Failed to load recycling queue.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadQueue();
  }, [loadQueue]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <span className="nw-eyebrow">Challenge 4 · Mass Balance</span>
          <h2 className="mt-1.5 text-2xl sm:text-3xl font-extrabold tracking-[-0.03em] text-forest">
            Sorting &amp; Recycling Workbench
          </h2>
          <p className="mt-1 text-sm text-ink-muted">
            Verified PAID requests waiting to be sorted into recyclable vs
            non-recyclable tonnage and assigned to a recycling center.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void loadQueue()}
          className="nw-btn-glass !min-h-[42px] !px-4 !text-xs shrink-0 cursor-pointer"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          <span>Refresh Queue</span>
        </button>
      </div>

      {/* Ready for Sorting (PAID) */}
      <section className="rounded-[3px] border border-[#dce8e0] bg-white p-6 shadow-card-rest space-y-4">
        <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#e5ece8]">
          <div className="flex items-center gap-2">
            <Recycle className="h-5 w-5 text-forest-mid" />
            <h3 className="text-lg font-extrabold text-forest">
              Ready for Sorting ({paidRequests.length})
            </h3>
          </div>
          <span className="text-xs font-bold text-ink-muted">
            Payment verified — eligible for recycling logs
          </span>
        </div>

        {loading ? (
          <div className="space-y-3 animate-pulse">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="h-20 rounded-xs bg-eco-mist" />
            ))}
          </div>
        ) : paidRequests.length === 0 ? (
          <div className="py-12 text-center space-y-2 rounded-xs border border-dashed border-[#cde0d3] bg-eco-mist/40">
            <CheckCircle2 className="mx-auto h-7 w-7 text-forest-mid/50" />
            <p className="text-sm font-extrabold text-forest">
              Sorting queue is clear!
            </p>
            <p className="text-xs text-ink-muted">
              Jobs appear here automatically once customer payments are verified
              by Stripe webhook.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {paidRequests.map((req) => {
              const customer =
                req.customerId && typeof req.customerId === 'object'
                  ? (req.customerId as UserProfile)
                  : null;
              const processedCount = req.items.filter(
                (i) => i.processingStatus === 'PROCESSED'
              ).length;
              const totalKg = req.items.reduce(
                (sum, i) => sum + (i.actualWeightKg ?? 0),
                0
              );

              return (
                <div
                  key={req._id}
                  className="nw-card p-5 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-mono text-xs font-extrabold text-forest-mid">
                          {req.requestNumber}
                        </p>
                        <p className="font-extrabold text-forest">
                          {customer?.name ?? 'Customer'}
                        </p>
                      </div>
                      <RequestStatusBadge status={req.status} />
                    </div>
                    <p className="text-xs text-ink-muted">
                      {totalKg.toFixed(2)} kg actual collected ·{' '}
                      {processedCount} / {req.items.length} categories processed
                    </p>
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {req.items.map((item) => (
                        <span
                          key={item._id}
                          className="inline-flex items-center gap-1.5 rounded-xs border border-[#dce8e0] bg-eco-mist px-2 py-1 text-[10.5px] font-bold text-forest"
                        >
                          <span>{item.categoryNameSnapshot}</span>
                          <ProcessingStatusBadge
                            status={item.processingStatus}
                            className="!px-1.5 !py-0 !text-[9px]"
                          />
                        </span>
                      ))}
                    </div>
                  </div>

                  <Link
                    href={`/operator/requests/${req._id}`}
                    className="nw-btn-green !min-h-[40px] !text-xs w-full"
                  >
                    <span>
                      {processedCount === req.items.length
                        ? 'Finalize & Mark Completed'
                        : 'Open Sorting Form'}
                    </span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Recently Completed */}
      <section className="rounded-[3px] border border-[#dce8e0] bg-white overflow-hidden shadow-card-rest">
        <div className="px-6 py-4 border-b border-[#e5ece8]">
          <h3 className="text-base font-extrabold text-forest">
            Recently Completed Recycling Jobs ({completedRequests.length})
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-eco-mist font-extrabold uppercase tracking-[0.12em] text-forest">
              <tr>
                <th className="px-5 py-3">Request #</th>
                <th className="px-5 py-3">Customer</th>
                <th className="px-5 py-3">Recycled / Actual (kg)</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3 text-right">View</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#edf3ef]">
              {completedRequests.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-5 py-10 text-center text-ink-muted">
                    No completed recycling jobs yet.
                  </td>
                </tr>
              ) : (
                completedRequests.map((req) => {
                  const customer =
                    req.customerId && typeof req.customerId === 'object'
                      ? (req.customerId as UserProfile)
                      : null;
                  const actualTotal = req.items.reduce(
                    (s, i) => s + (i.actualWeightKg ?? 0),
                    0
                  );
                  const recycledTotal = req.items.reduce(
                    (s, i) => s + (i.recyclableWeightKg ?? 0),
                    0
                  );
                  return (
                    <tr key={req._id} className="hover:bg-eco-mist/40">
                      <td className="px-5 py-3.5 font-mono font-extrabold text-forest">
                        {req.requestNumber}
                      </td>
                      <td className="px-5 py-3.5 font-bold text-ink-body">
                        {customer?.name ?? 'Customer'}
                      </td>
                      <td className="px-5 py-3.5 font-extrabold text-forest">
                        {recycledTotal.toFixed(2)} / {actualTotal.toFixed(2)} kg
                      </td>
                      <td className="px-5 py-3.5">
                        <RequestStatusBadge status={req.status} />
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <Link
                          href={`/operator/requests/${req._id}`}
                          className="font-extrabold text-forest hover:text-forest-mid"
                        >
                          Details →
                        </Link>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
