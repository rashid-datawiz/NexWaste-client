'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  PlusCircle,
  Search,
} from 'lucide-react';
import { toast } from 'sonner';
import {
  PaymentStatusBadge,
  RequestStatusBadge,
} from '@/components/ui/status-badge';
import { ApiClientError, customerApi } from '@/lib/api';
import {
  REQUEST_STATUSES,
  type CollectionRequest,
  type PaginationMeta,
  type RequestStatus,
  type ServiceArea,
} from '@/types';

export default function CustomerRequestsPage() {
  const [requests, setRequests] = useState<CollectionRequest[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta | null>(null);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<RequestStatus | ''>('');
  const [sortOrder, setSortOrder] = useState<'desc' | 'asc'>('desc');
  const [page, setPage] = useState(1);

  const loadRequests = useCallback(async () => {
    setLoading(true);
    try {
      const res = await customerApi.listRequests({
        search: search.trim() || undefined,
        status: statusFilter,
        sortBy: 'createdAt',
        sortOrder,
        page,
        limit: 10,
      });
      setRequests(res.data);
      setPagination(res.pagination ?? null);
    } catch (err) {
      toast.error(
        err instanceof ApiClientError
          ? err.message
          : 'Failed to load your collection requests.'
      );
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, sortOrder, page]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadRequests();
    }, 200);
    return () => clearTimeout(timer);
  }, [loadRequests]);

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <span className="nw-eyebrow">Pickup Tracker</span>
          <h2 className="mt-1.5 text-2xl sm:text-3xl font-extrabold tracking-[-0.03em] text-forest">
            My Collection Requests
          </h2>
          <p className="mt-1 text-sm text-ink-muted">
            Track status updates, actual collected weights, recycling results, and
            pay completed invoices via Stripe Checkout.
          </p>
        </div>

        <Link
          href="/dashboard/request-pickup"
          className="nw-btn-green !min-h-[44px] shrink-0"
        >
          <PlusCircle className="h-4 w-4" />
          <span>Request Pickup</span>
        </Link>
      </div>

      {/* Filters */}
      <div className="rounded-[3px] border border-[#dce8e0] bg-white p-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-muted" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setPage(1);
              setSearch(e.target.value);
            }}
            placeholder="Search by request number (e.g., SW-2026-0001)..."
            className="nw-input !min-h-[42px] pl-10"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => {
            setPage(1);
            setStatusFilter(e.target.value as RequestStatus | '');
          }}
          className="nw-input !min-h-[42px] sm:w-52"
        >
          <option value="">All Statuses</option>
          {REQUEST_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s.replace(/_/g, ' ')}
            </option>
          ))}
        </select>
        <select
          aria-label="Sort by request date"
          value={sortOrder}
          onChange={(e) => {
            setPage(1);
            setSortOrder(e.target.value as 'desc' | 'asc');
          }}
          className="nw-input !min-h-[42px] sm:w-44"
        >
          <option value="desc">Newest First</option>
          <option value="asc">Oldest First</option>
        </select>
      </div>

      {/* Table */}
      <div className="rounded-[3px] border border-[#dce8e0] bg-white overflow-hidden shadow-card-rest">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#e2ece5] bg-eco-mist text-[10.5px] font-extrabold uppercase tracking-[0.14em] text-forest">
                <th className="px-5 py-3.5">Request #</th>
                <th className="px-5 py-3.5">Area &amp; Preferred Date</th>
                <th className="px-5 py-3.5">Est / Final Fee</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5">Payment</th>
                <th className="px-5 py-3.5 text-right">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#edf3ef] text-sm">
              {loading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i} className="animate-pulse">
                    <td colSpan={6} className="px-5 py-4">
                      <div className="h-8 rounded-xs bg-eco-mist" />
                    </td>
                  </tr>
                ))
              ) : requests.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-14 text-center space-y-2">
                    <ClipboardList className="mx-auto h-8 w-8 text-forest-mid/40" />
                    <p className="text-sm font-extrabold text-forest">
                      No collection requests found.
                    </p>
                  </td>
                </tr>
              ) : (
                requests.map((req) => {
                  const area =
                    req.areaId && typeof req.areaId === 'object'
                      ? (req.areaId as ServiceArea)
                      : null;
                  return (
                    <tr key={req._id} className="hover:bg-eco-mist/40">
                      <td className="px-5 py-4 font-mono text-xs font-extrabold text-forest whitespace-nowrap">
                        {req.requestNumber}
                      </td>
                      <td className="px-5 py-4 text-xs">
                        <p className="font-bold text-forest">
                          {area ? `${area.name}, ${area.city}` : req.pickupAddress}
                        </p>
                        <p className="text-ink-muted">
                          {new Date(req.preferredDate).toLocaleDateString()} ·{' '}
                          {req.preferredTimeSlot}
                        </p>
                      </td>
                      <td className="px-5 py-4 text-xs whitespace-nowrap">
                        <span className="text-ink-muted">
                          ${req.estimatedFee.toFixed(2)}
                        </span>
                        <span className="mx-1 text-ink-subtle">/</span>
                        <span className="font-extrabold text-forest">
                          {req.finalFee !== null
                            ? `$${req.finalFee.toFixed(2)}`
                            : '—'}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <RequestStatusBadge status={req.status} />
                      </td>
                      <td className="px-5 py-4">
                        <PaymentStatusBadge status={req.paymentStatus} />
                      </td>
                      <td className="px-5 py-4 text-right">
                        <Link
                          href={`/dashboard/requests/${req._id}`}
                          className="inline-flex items-center gap-1 rounded-xs border border-[#d6e5db] bg-white px-3 py-1.5 text-xs font-extrabold text-forest hover:bg-eco-mist transition-colors"
                        >
                          <span>View</span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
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
              <strong className="text-forest">{pagination.totalPages}</strong> ·{' '}
              {pagination.total} total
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
