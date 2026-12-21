'use client';

import { useCallback, useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Eye,
  Loader2,
  Pencil,
  Plus,
  Search,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { ActiveBadge, RequestStatusBadge } from '@/components/ui/status-badge';
import { adminApi, ApiClientError } from '@/lib/api';
import type { OperatorDetails, OperatorWithStats } from '@/types';

const createOperatorSchema = z.object({
  name: z.string().trim().min(2, 'Full name is required.').max(100),
  email: z.string().trim().email('Enter a valid email address.'),
  phone: z.string().trim().min(6, 'Phone number is required.').max(30),
  password: z
    .string()
    .min(6, 'Temporary password must be at least 6 characters.')
    .max(128),
});

type CreateOperatorValues = z.infer<typeof createOperatorSchema>;

const editOperatorSchema = z.object({
  name: z.string().trim().min(2, 'Full name is required.').max(100),
  phone: z.string().trim().min(6, 'Phone number is required.').max(30),
  isActive: z.boolean(),
});

type EditOperatorValues = z.infer<typeof editOperatorSchema>;

export default function AdminOperatorsPage() {
  const [operators, setOperators] = useState<OperatorWithStats[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all');

  const [createOpen, setCreateOpen] = useState(false);
  const [editingOp, setEditingOp] = useState<OperatorWithStats | null>(null);
  const [detailsOp, setDetailsOp] = useState<OperatorDetails | null>(null);
  const [loadingDetails, setLoadingDetails] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<OperatorWithStats | null>(null);
  const [deleting, setDeleting] = useState(false);

  const createForm = useForm<CreateOperatorValues>({
    resolver: zodResolver(createOperatorSchema),
    defaultValues: { name: '', email: '', phone: '', password: '' },
  });

  const editForm = useForm<EditOperatorValues>({
    resolver: zodResolver(editOperatorSchema),
    defaultValues: { name: '', phone: '', isActive: true },
  });

  const loadOperators = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminApi.listOperators({
        search: search.trim() || undefined,
        isActive:
          statusFilter === 'all' ? undefined : statusFilter === 'active',
      });
      setOperators(res.data);
    } catch (err) {
      toast.error(
        err instanceof ApiClientError
          ? err.message
          : 'Failed to load field operators.'
      );
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadOperators();
    }, 200);
    return () => clearTimeout(timer);
  }, [loadOperators]);

  const handleCreate = async (values: CreateOperatorValues) => {
    try {
      await adminApi.createOperator(values);
      toast.success(`Operator account created for ${values.name}.`);
      setCreateOpen(false);
      createForm.reset();
      void loadOperators();
    } catch (err) {
      toast.error(
        err instanceof ApiClientError
          ? err.message
          : 'Unable to create operator account.'
      );
    }
  };

  const openEdit = (op: OperatorWithStats) => {
    setEditingOp(op);
    editForm.reset({
      name: op.name,
      phone: op.phone,
      isActive: op.isActive,
    });
  };

  const handleEdit = async (values: EditOperatorValues) => {
    if (!editingOp) return;
    try {
      await adminApi.updateOperator(editingOp._id, values);
      toast.success(`Updated operator "${values.name}".`);
      setEditingOp(null);
      void loadOperators();
    } catch (err) {
      toast.error(
        err instanceof ApiClientError
          ? err.message
          : 'Unable to update operator.'
      );
    }
  };

  const openDetails = async (id: string) => {
    setLoadingDetails(true);
    setDetailsOp(null);
    try {
      const res = await adminApi.getOperator(id);
      setDetailsOp(res.data);
    } catch (err) {
      toast.error(
        err instanceof ApiClientError
          ? err.message
          : 'Unable to load operator details.'
      );
    } finally {
      setLoadingDetails(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await adminApi.deleteOperator(deleteTarget._id);
      toast.success(res.message ?? 'Operator record updated.');
      setDeleteTarget(null);
      void loadOperators();
    } catch (err) {
      toast.error(
        err instanceof ApiClientError
          ? err.message
          : 'Unable to remove operator.'
      );
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <span className="nw-eyebrow">Field Operations Team</span>
          <h2 className="mt-1.5 text-2xl sm:text-3xl font-extrabold tracking-[-0.03em] text-forest">
            Field Operators
          </h2>
          <p className="mt-1 text-sm text-ink-muted">
            Provision operator accounts (Admin-only) and monitor live assigned
            requests, completed pickups, and collected tonnage.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            createForm.reset();
            setCreateOpen(true);
          }}
          className="nw-btn-green !min-h-[44px] shrink-0 cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          <span>Create Operator</span>
        </button>
      </div>

      {/* Filters Toolbar */}
      <div className="rounded-[3px] border border-[#dce8e0] bg-white p-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-muted" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search operator name, email, or phone..."
            className="nw-input !min-h-[42px] pl-10"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) =>
            setStatusFilter(e.target.value as 'all' | 'active' | 'inactive')
          }
          className="nw-input !min-h-[42px] sm:w-44"
        >
          <option value="all">All Statuses</option>
          <option value="active">Active Only</option>
          <option value="inactive">Inactive Only</option>
        </select>
      </div>

      {/* Operators Table */}
      <div className="rounded-[3px] border border-[#dce8e0] bg-white overflow-hidden shadow-card-rest">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#e2ece5] bg-eco-mist text-[10.5px] font-extrabold uppercase tracking-[0.14em] text-forest">
                <th className="px-5 py-3.5">Operator</th>
                <th className="px-5 py-3.5">Phone</th>
                <th className="px-5 py-3.5 text-center">Assigned</th>
                <th className="px-5 py-3.5 text-center">Active</th>
                <th className="px-5 py-3.5 text-center">Completed</th>
                <th className="px-5 py-3.5 text-right">Collected (kg)</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#edf3ef] text-sm">
              {loading ? (
                Array.from({ length: 4 }).map((_, idx) => (
                  <tr key={idx} className="animate-pulse">
                    <td colSpan={8} className="px-5 py-4">
                      <div className="h-9 rounded-xs bg-eco-mist" />
                    </td>
                  </tr>
                ))
              ) : operators.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-5 py-14 text-center">
                    <Users className="mx-auto h-8 w-8 text-forest-mid/40 mb-2" />
                    <p className="text-sm font-extrabold text-forest">
                      No operators found.
                    </p>
                  </td>
                </tr>
              ) : (
                operators.map((op) => (
                  <tr key={op._id} className="hover:bg-eco-mist/40">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3 min-w-[200px]">
                        <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-forest text-xs font-extrabold text-eco-lime">
                          {op.name.slice(0, 2).toUpperCase()}
                        </span>
                        <div className="min-w-0">
                          <p className="font-extrabold text-forest truncate">
                            {op.name}
                          </p>
                          <p className="text-xs text-ink-muted truncate">
                            {op.email}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4 text-xs font-semibold text-ink-body whitespace-nowrap">
                      {op.phone}
                    </td>
                    <td className="px-5 py-4 text-center font-extrabold text-forest">
                      {op.stats.totalAssigned}
                    </td>
                    <td className="px-5 py-4 text-center font-bold text-indigo-700">
                      {op.stats.activeAssigned}
                    </td>
                    <td className="px-5 py-4 text-center font-bold text-emerald-700">
                      {op.stats.completedCount}
                    </td>
                    <td className="px-5 py-4 text-right font-extrabold text-forest whitespace-nowrap">
                      {op.stats.totalCollectedWeightKg.toLocaleString()} kg
                    </td>
                    <td className="px-5 py-4">
                      <ActiveBadge isActive={op.isActive} />
                    </td>
                    <td className="px-5 py-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => void openDetails(op._id)}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-xs border border-[#d6e5db] text-forest hover:bg-eco-mist cursor-pointer"
                          title="View assigned requests"
                        >
                          <Eye className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => openEdit(op)}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-xs border border-[#d6e5db] text-forest hover:bg-eco-mist cursor-pointer"
                          title="Edit operator"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(op)}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-xs border border-red-200 text-red-600 hover:bg-red-50 cursor-pointer"
                          title="Deactivate or delete"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create Operator Modal */}
      <AnimatePresence>
        {createOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-[#032b18]/65 backdrop-blur-sm"
              onClick={() => setCreateOpen(false)}
            />
            <motion.div
              initial={{ opacity: 0, y: 12, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.97 }}
              className="relative z-10 w-full max-w-md rounded-[3px] border border-[#d6e5db] bg-white p-6 shadow-2xl"
            >
              <div className="flex items-start justify-between pb-4 border-b border-[#e5ece8]">
                <div>
                  <span className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-forest-mid">
                    Admin Provisioning
                  </span>
                  <h3 className="mt-1 text-xl font-extrabold text-forest">
                    Create Field Operator
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setCreateOpen(false)}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-xs text-ink-muted hover:bg-eco-mist cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <form
                onSubmit={createForm.handleSubmit(handleCreate)}
                className="mt-5 space-y-4"
              >
                <div>
                  <label className="block text-[11px] font-extrabold uppercase tracking-[0.12em] text-forest mb-1.5">
                    Full Name *
                  </label>
                  <input
                    {...createForm.register('name')}
                    placeholder="Tariq Hasan"
                    className="nw-input"
                  />
                  {createForm.formState.errors.name && (
                    <p className="mt-1 text-xs text-red-600">
                      {createForm.formState.errors.name.message}
                    </p>
                  )}
                </div>
                <div>
                  <label className="block text-[11px] font-extrabold uppercase tracking-[0.12em] text-forest mb-1.5">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    {...createForm.register('email')}
                    placeholder="operator@nexwaste.com"
                    className="nw-input"
                  />
                  {createForm.formState.errors.email && (
                    <p className="mt-1 text-xs text-red-600">
                      {createForm.formState.errors.email.message}
                    </p>
                  )}
                </div>
                <div>
                  <label className="block text-[11px] font-extrabold uppercase tracking-[0.12em] text-forest mb-1.5">
                    Phone Number *
                  </label>
                  <input
                    {...createForm.register('phone')}
                    placeholder="+1-555-0144"
                    className="nw-input"
                  />
                  {createForm.formState.errors.phone && (
                    <p className="mt-1 text-xs text-red-600">
                      {createForm.formState.errors.phone.message}
                    </p>
                  )}
                </div>
                <div>
                  <label className="block text-[11px] font-extrabold uppercase tracking-[0.12em] text-forest mb-1.5">
                    Temporary Password *
                  </label>
                  <input
                    type="password"
                    {...createForm.register('password')}
                    placeholder="Min 6 characters"
                    className="nw-input"
                  />
                  {createForm.formState.errors.password && (
                    <p className="mt-1 text-xs text-red-600">
                      {createForm.formState.errors.password.message}
                    </p>
                  )}
                </div>
                <div className="flex justify-end gap-2 pt-4 border-t border-[#e5ece8]">
                  <button
                    type="button"
                    onClick={() => setCreateOpen(false)}
                    className="nw-btn-glass !min-h-[40px] !px-4 !text-xs cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={createForm.formState.isSubmitting}
                    className="nw-btn-green !min-h-[40px] !px-5 !text-xs cursor-pointer"
                  >
                    {createForm.formState.isSubmitting && (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    )}
                    <span>Create Account</span>
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Edit Operator Modal */}
      <AnimatePresence>
        {editingOp && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-[#032b18]/65 backdrop-blur-sm"
              onClick={() => setEditingOp(null)}
            />
            <motion.div
              initial={{ opacity: 0, y: 12, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.97 }}
              className="relative z-10 w-full max-w-md rounded-[3px] border border-[#d6e5db] bg-white p-6 shadow-2xl"
            >
              <div className="flex items-start justify-between pb-4 border-b border-[#e5ece8]">
                <h3 className="text-xl font-extrabold text-forest">
                  Edit {editingOp.name}
                </h3>
                <button
                  type="button"
                  onClick={() => setEditingOp(null)}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-xs text-ink-muted hover:bg-eco-mist cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <form
                onSubmit={editForm.handleSubmit(handleEdit)}
                className="mt-5 space-y-4"
              >
                <div>
                  <label className="block text-[11px] font-extrabold uppercase tracking-[0.12em] text-forest mb-1.5">
                    Full Name *
                  </label>
                  <input {...editForm.register('name')} className="nw-input" />
                </div>
                <div>
                  <label className="block text-[11px] font-extrabold uppercase tracking-[0.12em] text-forest mb-1.5">
                    Phone Number *
                  </label>
                  <input {...editForm.register('phone')} className="nw-input" />
                </div>
                <label className="inline-flex items-center gap-2.5 text-sm font-bold text-forest cursor-pointer">
                  <input
                    type="checkbox"
                    {...editForm.register('isActive')}
                    className="h-4 w-4 accent-forest"
                  />
                  <span>Active (disabling revokes active login sessions)</span>
                </label>
                <div className="flex justify-end gap-2 pt-4 border-t border-[#e5ece8]">
                  <button
                    type="button"
                    onClick={() => setEditingOp(null)}
                    className="nw-btn-glass !min-h-[40px] !px-4 !text-xs cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={editForm.formState.isSubmitting}
                    className="nw-btn-green !min-h-[40px] !px-5 !text-xs cursor-pointer"
                  >
                    {editForm.formState.isSubmitting && (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    )}
                    <span>Save Changes</span>
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Operator Details Modal */}
      <AnimatePresence>
        {(loadingDetails || detailsOp) && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-[#032b18]/65 backdrop-blur-sm"
              onClick={() => {
                setLoadingDetails(false);
                setDetailsOp(null);
              }}
            />
            <motion.div
              initial={{ opacity: 0, y: 12, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.97 }}
              className="relative z-10 w-full max-w-2xl max-h-[85vh] overflow-y-auto rounded-[3px] border border-[#d6e5db] bg-white p-6 shadow-2xl"
            >
              {loadingDetails || !detailsOp ? (
                <div className="py-12 flex flex-col items-center gap-3">
                  <Loader2 className="h-7 w-7 animate-spin text-forest-mid" />
                  <p className="text-xs font-bold text-forest">
                    Loading operator assignment history...
                  </p>
                </div>
              ) : (
                <div className="space-y-5">
                  <div className="flex items-start justify-between pb-4 border-b border-[#e5ece8]">
                    <div>
                      <h3 className="text-xl font-extrabold text-forest">
                        {detailsOp.name}
                      </h3>
                      <p className="text-xs text-ink-muted">
                        {detailsOp.email} · {detailsOp.phone}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setDetailsOp(null)}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-xs text-ink-muted hover:bg-eco-mist cursor-pointer"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {[
                      { label: 'Total Assigned', val: detailsOp.stats.totalAssigned },
                      { label: 'Active', val: detailsOp.stats.activeAssigned },
                      { label: 'Completed', val: detailsOp.stats.completedCount },
                      {
                        label: 'Collected',
                        val: `${detailsOp.stats.totalCollectedWeightKg} kg`,
                      },
                    ].map((item) => (
                      <div
                        key={item.label}
                        className="rounded-xs border border-[#dce8e0] bg-eco-mist p-3"
                      >
                        <p className="text-[10px] font-extrabold uppercase tracking-[0.12em] text-ink-muted">
                          {item.label}
                        </p>
                        <p className="mt-1 text-lg font-extrabold text-forest">
                          {item.val}
                        </p>
                      </div>
                    ))}
                  </div>

                  <div>
                    <h4 className="text-xs font-extrabold uppercase tracking-[0.14em] text-forest mb-2.5">
                      Recent Assigned Requests ({detailsOp.assignedRequests.length})
                    </h4>
                    {detailsOp.assignedRequests.length === 0 ? (
                      <p className="text-xs text-ink-muted rounded-xs border border-dashed border-[#cde0d3] p-6 text-center">
                        No requests assigned to this operator yet.
                      </p>
                    ) : (
                      <div className="space-y-2">
                        {detailsOp.assignedRequests.map((req) => (
                          <div
                            key={req._id}
                            className="flex flex-wrap items-center justify-between gap-2 rounded-xs border border-[#e2ece5] px-4 py-3 text-xs"
                          >
                            <div>
                              <p className="font-extrabold text-forest">
                                {req.requestNumber}
                              </p>
                              <p className="text-ink-muted">{req.pickupAddress}</p>
                            </div>
                            <RequestStatusBadge status={req.status} />
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title={`Remove Operator "${deleteTarget?.name ?? ''}"?`}
        description="If this operator has historical collection requests, their account will be safely deactivated and all active login sessions revoked. Otherwise, the unused account will be deleted."
        confirmLabel="Confirm Remove"
        isLoading={deleting}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
