'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Search,
} from 'lucide-react';
import { toast } from 'sonner';
import {
  PaymentStatusBadge,
  RequestStatusBadge,
} from '@/components/ui/status-badge';
import { ApiClientError, operatorApi } from '@/lib/api';
import {
  REQUEST_STATUSES,
  type CollectionRequest,
  type PaginationMeta,
  type RequestStatus,
  type ServiceArea,
  type UserProfile,
} from '@/types';

export default function OperatorRequestsPage() {
  const [requests, setRequests] = useState<CollectionRequest[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta | null>(null);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<RequestStatus | ''>('');
  const [page, setPage] = useState(1);

  const loadRequests = useCallback(async () => {
    setLoading(true);
    try {
      const res = await operatorApi.listRequests({
        search: search.trim() || undefined,
        status: statusFilter,
        sortBy: 'createdAt',
        sortOrder: 'desc',
        page,
        limit: 10,
      });
      setRequests(res.data);
      setPagination(res.pagination ?? null);
    } catch (err) {
      toast.error(
        err instanceof ApiClientError
          ? err.message
          : 'Failed to load assigned requests.'
      );
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, page]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadRequests();
    }, 200);
    return () => clearTimeout(timer);
  }, [loadRequests]);

  return (
    <div className="space-y-5">
      <div>
        <span className="nw-eyebrow">Assigned Route Queue</span>
        <h2 className="mt-1.5 text-2xl sm:text-3xl font-extrabold tracking-[-0.03em] text-forest">
          Assigned Pickups
        </h2>
        <p className="mt-1 text-sm text-ink-muted">
          Only collection requests explicitly assigned to you by an Administrator
          appear here.
        </p>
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
            placeholder="Search request number or customer name..."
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
      </div>

      {/* Table */}
      <div className="rounded-[3px] border border-[#dce8e0] bg-white overflow-hidden shadow-card-rest">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#e2ece5] bg-eco-mist text-[10.5px] font-extrabold uppercase tracking-[0.14em] text-forest">
                <th className="px-4 py-3.5">Request #</th>
                <th className="px-4 py-3.5">Customer &amp; Pickup Address</th>
                <th className="px-4 py-3.5">Categories &amp; Est. Weight</th>
                <th className="px-4 py-3.5">Schedule</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5">Payment</th>
                <th className="px-4 py-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#edf3ef] text-sm">
              {loading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i} className="animate-pulse">
                    <td colSpan={7} className="px-4 py-4">
                      <div className="h-9 rounded-xs bg-eco-mist" />
                    </td>
                  </tr>
                ))
              ) : requests.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-14 text-center space-y-2">
                    <ClipboardList className="mx-auto h-8 w-8 text-forest-mid/40" />
                    <p className="text-sm font-extrabold text-forest">
                      No assigned collection requests found.
                    </p>
                  </td>
                </tr>
              ) : (
                requests.map((req) => {
                  const customer =
                    req.customerId && typeof req.customerId === 'object'
                      ? (req.customerId as UserProfile)
                      : null;
                  const area =
                    req.areaId && typeof req.areaId === 'object'
                      ? (req.areaId as ServiceArea)
                      : null;
                  const totalEstWeightKg = req.items.reduce(
                    (sum, item) => sum + item.estimatedWeightKg,
                    0
                  );
                  return (
                    <tr key={req._id} className="hover:bg-eco-mist/40 text-xs">
                      <td className="px-4 py-4 font-mono font-extrabold text-forest whitespace-nowrap">
                        {req.requestNumber}
                      </td>
                      <td className="px-4 py-4 min-w-[210px] max-w-[260px]">
                        <p className="font-extrabold text-forest">
                          {customer?.name ?? 'Customer'}
                        </p>
                        <p className="text-ink-body line-clamp-1">
                          {req.pickupAddress}
                        </p>
                        {area && (
                          <p className="text-[11px] text-ink-muted">
                            {area.name}, {area.city}
                          </p>
                        )}
                      </td>
                      <td className="px-4 py-4 min-w-[180px]">
                        <div className="flex flex-wrap gap-1 mb-1">
                          {req.items.slice(0, 2).map((item) => (
                            <span
                              key={item._id}
                              className="rounded-xs border border-[#dce8e0] bg-eco-mist px-1.5 py-0.5 text-[10.5px] font-bold text-forest"
                            >
                              {item.categoryNameSnapshot}
                            </span>
                          ))}
                          {req.items.length > 2 && (
                            <span className="text-[10.5px] font-bold text-ink-muted self-center">
                              +{req.items.length - 2}
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] font-bold text-ink-muted">
                          Est. {totalEstWeightKg.toFixed(1)} kg
                        </p>
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap">
                        {req.scheduledDate ? (
                          <span className="font-bold text-indigo-700">
                            {new Date(req.scheduledDate).toLocaleDateString()} ·{' '}
                            {req.scheduledTimeSlot}
                          </span>
                        ) : (
                          <span className="text-ink-muted">
                            Pref: {new Date(req.preferredDate).toLocaleDateString()}
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-4">
                        <RequestStatusBadge status={req.status} />
                      </td>
                      <td className="px-4 py-4">
                        <PaymentStatusBadge status={req.paymentStatus} />
                      </td>
                      <td className="px-4 py-4 text-right whitespace-nowrap">
                        <Link
                          href={`/operator/requests/${req._id}`}
                          className="inline-flex items-center gap-1 rounded-xs bg-forest px-3 py-1.5 font-extrabold text-white hover:bg-forest-deep transition-colors"
                        >
                          <span>Manage</span>
                          <ArrowRight className="h-3.5 w-3.5 text-eco-lime" />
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
