'use client';

import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Ban,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Eye,
  Loader2,
  RefreshCw,
  Search,
  UserCheck,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import {
  PaymentStatusBadge,
  ProcessingStatusBadge,
  RequestStatusBadge,
} from '@/components/ui/status-badge';
import { adminApi, ApiClientError } from '@/lib/api';
import {
  PAYMENT_STATUSES,
  REQUEST_STATUSES,
  type AdminRequestDetails,
  type CollectionRequest,
  type OperatorWithStats,
  type PaginationMeta,
  type PaymentStatus,
  type RequestStatus,
  type ServiceArea,
  type UserProfile,
} from '@/types';

const PRE_COLLECTION: ReadonlyArray<RequestStatus> = [
  'REQUESTED',
  'APPROVED',
  'SCHEDULED',
];

function asUser(val: string | UserProfile | null | undefined): UserProfile | null {
  return val && typeof val === 'object' ? val : null;
}

function asArea(val: string | ServiceArea | undefined): ServiceArea | null {
  return val && typeof val === 'object' ? val : null;
}

export default function AdminRequestsPage() {
  const [requests, setRequests] = useState<CollectionRequest[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta | null>(null);
  const [activeOperators, setActiveOperators] = useState<OperatorWithStats[]>([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<RequestStatus | ''>('');
  const [paymentFilter, setPaymentFilter] = useState<PaymentStatus | ''>('');
  const [sortBy, setSortBy] = useState<'createdAt' | 'preferredDate' | 'estimatedFee' | 'finalFee' | 'status'>('createdAt');
  const [page, setPage] = useState(1);

  const [details, setDetails] = useState<AdminRequestDetails | null>(null);
  const [loadingDetails, setLoadingDetails] = useState(false);

  const [assignModal, setAssignModal] = useState<{
    mode: 'approve' | 'reassign';
    request: CollectionRequest;
  } | null>(null);
  const [selectedOperatorId, setSelectedOperatorId] = useState('');
  const [assigning, setAssigning] = useState(false);

  const [rejectTarget, setRejectTarget] = useState<CollectionRequest | null>(null);
  const [rejectionReason, setRejectionReason] = useState('');
  const [rejecting, setRejecting] = useState(false);

  const loadOperators = useCallback(async () => {
    try {
      const res = await adminApi.listOperators({ isActive: true });
      setActiveOperators(res.data);
    } catch {
      // Non-fatal; retried on action
    }
  }, []);

  const loadRequests = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminApi.listRequests({
        search: search.trim() || undefined,
        status: statusFilter,
        paymentStatus: paymentFilter,
        sortBy,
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
          : 'Failed to load collection requests.'
      );
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, paymentFilter, sortBy, page]);

  useEffect(() => {
    void loadOperators();
  }, [loadOperators]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadRequests();
    }, 200);
    return () => clearTimeout(timer);
  }, [loadRequests]);

  const openDetails = async (id: string) => {
    setLoadingDetails(true);
    setDetails(null);
    try {
      const res = await adminApi.getRequest(id);
      setDetails(res.data);
    } catch (err) {
      toast.error(
        err instanceof ApiClientError
          ? err.message
          : 'Unable to load request details.'
      );
    } finally {
      setLoadingDetails(false);
    }
  };

  const openAssignModal = (
    mode: 'approve' | 'reassign',
    request: CollectionRequest
  ) => {
    const currentOp = asUser(request.operatorId);
    const firstAvailable = activeOperators.find(
      (op) => op._id !== currentOp?._id
    );
    setSelectedOperatorId(
      mode === 'approve'
        ? activeOperators[0]?._id ?? ''
        : firstAvailable?._id ?? ''
    );
    setAssignModal({ mode, request });
  };

  const handleAssignSubmit = async () => {
    if (!assignModal || !selectedOperatorId) return;
    setAssigning(true);
    try {
      if (assignModal.mode === 'approve') {
        await adminApi.approveRequest(assignModal.request._id, selectedOperatorId);
        toast.success(
          `Approved ${assignModal.request.requestNumber} and assigned operator.`
        );
      } else {
        await adminApi.reassignRequest(assignModal.request._id, selectedOperatorId);
        toast.success(`Reassigned ${assignModal.request.requestNumber}.`);
      }
      setAssignModal(null);
      void loadRequests();
    } catch (err) {
      toast.error(
        err instanceof ApiClientError
          ? err.message
          : 'Unable to update operator assignment.'
      );
    } finally {
      setAssigning(false);
    }
  };

  const handleRejectConfirm = async () => {
    if (!rejectTarget) return;
    const trimmed = rejectionReason.trim();
    if (trimmed.length < 3) {
      toast.error('Please enter a rejection reason (at least 3 characters).');
      return;
    }

    setRejecting(true);
    try {
      await adminApi.rejectRequest(rejectTarget._id, trimmed);
      toast.success(`Rejected request ${rejectTarget.requestNumber}.`);
      setRejectTarget(null);
      setRejectionReason('');
      void loadRequests();
    } catch (err) {
      toast.error(
        err instanceof ApiClientError
          ? err.message
          : 'Unable to reject request.'
      );
    } finally {
      setRejecting(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <span className="nw-eyebrow">Dispatch &amp; Governance</span>
          <h2 className="mt-1.5 text-2xl sm:text-3xl font-extrabold tracking-[-0.03em] text-forest">
            Collection Requests
          </h2>
          <p className="mt-1 text-sm text-ink-muted">
            Review incoming pickup requests, assign or reassign active field
            operators, or reject pre-collection requests with a documented reason.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void loadRequests()}
          className="nw-btn-glass !min-h-[42px] !px-4 !text-xs shrink-0 cursor-pointer"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          <span>Refresh Queue</span>
        </button>
      </div>

      {/* Filters */}
      <div className="rounded-[3px] border border-[#dce8e0] bg-white p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-muted" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setPage(1);
              setSearch(e.target.value);
            }}
            placeholder="Search SW-XXXX or customer..."
            className="nw-input !min-h-[42px] pl-10"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => {
            setPage(1);
            setStatusFilter(e.target.value as RequestStatus | '');
          }}
          className="nw-input !min-h-[42px]"
        >
          <option value="">All Request Statuses</option>
          {REQUEST_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s.replace(/_/g, ' ')}
            </option>
          ))}
        </select>
        <select
          value={paymentFilter}
          onChange={(e) => {
            setPage(1);
            setPaymentFilter(e.target.value as PaymentStatus | '');
          }}
          className="nw-input !min-h-[42px]"
        >
          <option value="">All Payment Statuses</option>
          {PAYMENT_STATUSES.map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </select>
        <select
          value={sortBy}
          onChange={(e) =>
            setSortBy(
              e.target.value as
                | 'createdAt'
                | 'preferredDate'
                | 'estimatedFee'
                | 'finalFee'
                | 'status'
            )
          }
          className="nw-input !min-h-[42px]"
        >
          <option value="createdAt">Sort: Newest Created</option>
          <option value="preferredDate">Sort: Preferred Date</option>
          <option value="estimatedFee">Sort: Estimated Fee</option>
          <option value="finalFee">Sort: Final Fee</option>
          <option value="status">Sort: Status</option>
        </select>
      </div>

      {/* Requests Table */}
      <div className="rounded-[3px] border border-[#dce8e0] bg-white overflow-hidden shadow-card-rest">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#e2ece5] bg-eco-mist text-[10.5px] font-extrabold uppercase tracking-[0.14em] text-forest">
                <th className="px-4 py-3.5">Request #</th>
                <th className="px-4 py-3.5">Customer &amp; Area</th>
                <th className="px-4 py-3.5">Operator</th>
                <th className="px-4 py-3.5">Fee (Est / Final)</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5">Payment</th>
                <th className="px-4 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#edf3ef] text-sm">
              {loading ? (
                Array.from({ length: 6 }).map((_, idx) => (
                  <tr key={idx} className="animate-pulse">
                    <td colSpan={7} className="px-4 py-4">
                      <div className="h-9 rounded-xs bg-eco-mist" />
                    </td>
                  </tr>
                ))
              ) : requests.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-14 text-center">
                    <ClipboardList className="mx-auto h-8 w-8 text-forest-mid/40 mb-2" />
                    <p className="text-sm font-extrabold text-forest">
                      No collection requests match your filters.
                    </p>
                  </td>
                </tr>
              ) : (
                requests.map((req) => {
                  const customer = asUser(req.customerId);
                  const operator = asUser(req.operatorId);
                  const area = asArea(req.areaId);
                  const canMutate = PRE_COLLECTION.includes(req.status);

                  return (
                    <tr key={req._id} className="hover:bg-eco-mist/40">
                      <td className="px-4 py-4 whitespace-nowrap">
                        <p className="font-mono text-xs font-extrabold text-forest">
                          {req.requestNumber}
                        </p>
                        <p className="text-[11px] text-ink-muted">
                          {new Date(req.preferredDate).toLocaleDateString()}
                        </p>
                      </td>
                      <td className="px-4 py-4 min-w-[190px]">
                        <p className="font-extrabold text-forest text-xs">
                          {customer?.name ?? 'Customer'}
                        </p>
                        <p className="text-[11px] text-ink-muted truncate">
                          {area ? `${area.name}, ${area.city}` : '—'}
                        </p>
                      </td>
                      <td className="px-4 py-4 text-xs whitespace-nowrap">
                        {operator ? (
                          <span className="font-bold text-forest">
                            {operator.name}
                          </span>
                        ) : (
                          <span className="text-ink-subtle italic">
                            Unassigned
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-4 text-xs whitespace-nowrap">
                        <span className="font-semibold text-ink-muted">
                          ${req.estimatedFee.toFixed(2)}
                        </span>
                        <span className="mx-1 text-ink-subtle">/</span>
                        <span className="font-extrabold text-forest">
                          {req.finalFee !== null
                            ? `$${req.finalFee.toFixed(2)}`
                            : '—'}
                        </span>
                      </td>
                      <td className="px-4 py-4">
                        <RequestStatusBadge status={req.status} />
                      </td>
                      <td className="px-4 py-4">
                        <PaymentStatusBadge status={req.paymentStatus} />
                      </td>
                      <td className="px-4 py-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => void openDetails(req._id)}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-xs border border-[#d6e5db] text-forest hover:bg-eco-mist cursor-pointer"
                            title="Inspect details"
                          >
                            <Eye className="h-3.5 w-3.5" />
                          </button>

                          {req.status === 'REQUESTED' && (
                            <button
                              type="button"
                              onClick={() => openAssignModal('approve', req)}
                              className="inline-flex h-8 items-center gap-1 rounded-xs bg-forest px-2.5 text-[11px] font-extrabold text-white hover:bg-forest-deep cursor-pointer"
                              title="Approve & assign operator"
                            >
                              <CheckCircle2 className="h-3.5 w-3.5 text-eco-lime" />
                              <span>Approve</span>
                            </button>
                          )}

                          {canMutate && req.status !== 'REQUESTED' && (
                            <button
                              type="button"
                              onClick={() => openAssignModal('reassign', req)}
                              className="inline-flex h-8 items-center gap-1 rounded-xs border border-[#c8dfd0] bg-eco-mist px-2.5 text-[11px] font-extrabold text-forest hover:bg-eco-light cursor-pointer"
                              title="Reassign operator"
                            >
                              <UserCheck className="h-3.5 w-3.5 text-forest-mid" />
                              <span>Reassign</span>
                            </button>
                          )}

                          {canMutate && (
                            <button
                              type="button"
                              onClick={() => {
                                setRejectionReason('');
                                setRejectTarget(req);
                              }}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-xs border border-red-200 text-red-600 hover:bg-red-50 cursor-pointer"
                              title="Reject request"
                            >
                              <Ban className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Bar */}
        {pagination && pagination.totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-[#e2ece5] px-5 py-3.5 bg-eco-mist/40 text-xs">
            <span className="font-semibold text-ink-muted">
              Page <strong className="text-forest">{pagination.page}</strong> of{' '}
              <strong className="text-forest">{pagination.totalPages}</strong> ·{' '}
              {pagination.total} total requests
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

      {/* Request Details Modal */}
      <AnimatePresence>
        {(loadingDetails || details) && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-[#032b18]/65 backdrop-blur-sm"
              onClick={() => {
                setLoadingDetails(false);
                setDetails(null);
              }}
            />
            <motion.div
              initial={{ opacity: 0, y: 12, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.97 }}
              className="relative z-10 w-full max-w-3xl max-h-[88vh] overflow-y-auto rounded-[3px] border border-[#d6e5db] bg-white p-6 sm:p-7 shadow-2xl"
            >
              {loadingDetails || !details ? (
                <div className="py-12 flex flex-col items-center gap-3">
                  <Loader2 className="h-7 w-7 animate-spin text-forest-mid" />
                  <p className="text-xs font-bold text-forest">
                    Loading request record...
                  </p>
                </div>
              ) : (
                <div className="space-y-5">
                  <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#e5ece8]">
                    <div>
                      <p className="font-mono text-xs font-extrabold text-forest-mid">
                        {details.requestNumber}
                      </p>
                      <h3 className="mt-1 text-2xl font-extrabold text-forest">
                        Request Details
                      </h3>
                      <div className="mt-2 flex flex-wrap gap-2">
                        <RequestStatusBadge status={details.status} />
                        <PaymentStatusBadge status={details.paymentStatus} />
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setDetails(null)}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-xs text-ink-muted hover:bg-eco-mist cursor-pointer"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>

                  {details.rejectionReason && (
                    <div className="rounded-xs border border-red-200 bg-red-50 p-3.5 text-xs text-red-700">
                      <strong className="font-extrabold">Rejection Reason:</strong>{' '}
                      {details.rejectionReason}
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                    <div className="rounded-xs border border-[#e2ece5] bg-eco-mist/50 p-4 space-y-1">
                      <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-forest-mid">
                        Customer &amp; Pickup
                      </p>
                      <p className="font-extrabold text-forest text-sm">
                        {asUser(details.customerId)?.name}
                      </p>
                      <p className="text-ink-muted">
                        {asUser(details.customerId)?.email} ·{' '}
                        {asUser(details.customerId)?.phone}
                      </p>
                      <p className="text-ink-body pt-1">{details.pickupAddress}</p>
                      <p className="text-ink-muted">
                        Area: {asArea(details.areaId)?.name},{' '}
                        {asArea(details.areaId)?.city}
                      </p>
                    </div>

                    <div className="rounded-xs border border-[#e2ece5] bg-eco-mist/50 p-4 space-y-1">
                      <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-forest-mid">
                        Assignment &amp; Billing
                      </p>
                      <p className="font-extrabold text-forest text-sm">
                        {asUser(details.operatorId)?.name ?? 'No Operator Assigned'}
                      </p>
                      <p className="text-ink-muted">
                        Preferred: {new Date(details.preferredDate).toLocaleDateString()} (
                        {details.preferredTimeSlot})
                      </p>
                      <p className="text-ink-body pt-1">
                        Estimated Fee:{' '}
                        <strong>${details.estimatedFee.toFixed(2)}</strong>
                      </p>
                      <p className="text-forest font-extrabold">
                        Final Fee:{' '}
                        {details.finalFee !== null
                          ? `$${details.finalFee.toFixed(2)}`
                          : 'Pending collection weights'}
                      </p>
                    </div>
                  </div>

                  <div>
                    <h4 className="text-xs font-extrabold uppercase tracking-[0.14em] text-forest mb-2">
                      Waste Items &amp; Price Snapshots ({details.items.length})
                    </h4>
                    <div className="overflow-x-auto rounded-xs border border-[#e2ece5]">
                      <table className="w-full text-left text-xs">
                        <thead className="bg-eco-mist font-extrabold uppercase tracking-[0.1em] text-forest">
                          <tr>
                            <th className="px-3.5 py-2.5">Category</th>
                            <th className="px-3.5 py-2.5">Snapshot Rate</th>
                            <th className="px-3.5 py-2.5">Est / Actual (kg)</th>
                            <th className="px-3.5 py-2.5">Recycling Split</th>
                            <th className="px-3.5 py-2.5">Processing</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#edf3ef]">
                          {details.items.map((item) => (
                            <tr key={item._id}>
                              <td className="px-3.5 py-2.5 font-extrabold text-forest">
                                {item.categoryNameSnapshot}
                              </td>
                              <td className="px-3.5 py-2.5">
                                ${item.unitPriceSnapshot.toFixed(2)}/kg
                              </td>
                              <td className="px-3.5 py-2.5">
                                {item.estimatedWeightKg} kg /{' '}
                                <strong>
                                  {item.actualWeightKg !== null
                                    ? `${item.actualWeightKg} kg`
                                    : '—'}
                                </strong>
                              </td>
                              <td className="px-3.5 py-2.5">
                                {item.recyclableWeightKg !== null
                                  ? `${item.recyclableWeightKg}R / ${item.nonRecyclableWeightKg ?? 0}NR`
                                  : '—'}
                              </td>
                              <td className="px-3.5 py-2.5">
                                <ProcessingStatusBadge
                                  status={item.processingStatus}
                                />
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Approve / Reassign Operator Modal */}
      <AnimatePresence>
        {assignModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-[#032b18]/65 backdrop-blur-sm"
              onClick={() => !assigning && setAssignModal(null)}
            />
            <motion.div
              initial={{ opacity: 0, y: 12, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.97 }}
              className="relative z-10 w-full max-w-md rounded-[3px] border border-[#d6e5db] bg-white p-6 shadow-2xl space-y-5"
            >
              <div className="flex items-start justify-between pb-3 border-b border-[#e5ece8]">
                <div>
                  <span className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-forest-mid">
                    {assignModal.request.requestNumber}
                  </span>
                  <h3 className="mt-1 text-xl font-extrabold text-forest">
                    {assignModal.mode === 'approve'
                      ? 'Approve & Assign Operator'
                      : 'Reassign Field Operator'}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setAssignModal(null)}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-xs text-ink-muted hover:bg-eco-mist cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div>
                <label className="block text-[11px] font-extrabold uppercase tracking-[0.12em] text-forest mb-1.5">
                  Select Active Operator *
                </label>
                {activeOperators.length === 0 ? (
                  <p className="text-xs text-amber-800 rounded-xs border border-amber-200 bg-amber-50 p-3">
                    No active operators available. Create or activate an operator
                    first.
                  </p>
                ) : (
                  <select
                    value={selectedOperatorId}
                    onChange={(e) => setSelectedOperatorId(e.target.value)}
                    className="nw-input"
                  >
                    <option value="">Choose an operator...</option>
                    {activeOperators.map((op) => (
                      <option key={op._id} value={op._id}>
                        {op.name} ({op.stats.activeAssigned} active)
                      </option>
                    ))}
                  </select>
                )}
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-[#e5ece8]">
                <button
                  type="button"
                  disabled={assigning}
                  onClick={() => setAssignModal(null)}
                  className="nw-btn-glass !min-h-[40px] !px-4 !text-xs cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={assigning || !selectedOperatorId}
                  onClick={() => void handleAssignSubmit()}
                  className="nw-btn-green !min-h-[40px] !px-5 !text-xs cursor-pointer disabled:opacity-50"
                >
                  {assigning && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  <span>
                    {assignModal.mode === 'approve'
                      ? 'Confirm Approval'
                      : 'Confirm Reassign'}
                  </span>
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Reject Request AlertDialog with required reason */}
      <ConfirmDialog
        open={Boolean(rejectTarget)}
        onOpenChange={(open) => {
          if (!open) {
            setRejectTarget(null);
            setRejectionReason('');
          }
        }}
        title={`Reject ${rejectTarget?.requestNumber ?? ''}?`}
        description="Provide a clear reason for the customer. Any assigned operator will be notified and detached from this request."
        confirmLabel="Reject Request"
        variant="danger"
        isLoading={rejecting}
        confirmDisabled={rejectionReason.trim().length < 3}
        onConfirm={handleRejectConfirm}
      >
        <div>
          <label className="block text-[11px] font-extrabold uppercase tracking-[0.12em] text-forest mb-1.5">
            Rejection Reason *
          </label>
          <textarea
            rows={3}
            value={rejectionReason}
            onChange={(e) => setRejectionReason(e.target.value)}
            placeholder="e.g., Outside active collection window or restricted hazardous materials..."
            className="nw-input py-2.5 text-sm"
          />
        </div>
      </ConfirmDialog>
    </div>
  );
}
