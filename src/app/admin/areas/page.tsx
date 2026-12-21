'use client';

import { useCallback, useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Building2,
  Loader2,
  MapPin,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { ActiveBadge } from '@/components/ui/status-badge';
import { adminApi, ApiClientError } from '@/lib/api';
import type { RecyclingCenter, ServiceArea } from '@/types';

const areaSchema = z.object({
  name: z.string().trim().min(2, 'Area name is required.').max(100),
  city: z.string().trim().min(2, 'City or district is required.').max(100),
  description: z.string().trim().max(500),
  isActive: z.boolean(),
});

type AreaFormValues = z.infer<typeof areaSchema>;

const centerSchema = z.object({
  name: z.string().trim().min(2, 'Facility name is required.').max(150),
  address: z.string().trim().min(5, 'Address is required.').max(300),
  isActive: z.boolean(),
});

type CenterFormValues = z.infer<typeof centerSchema>;

export default function AdminAreasPage() {
  const [tab, setTab] = useState<'areas' | 'centers'>('areas');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all');

  const [areas, setAreas] = useState<ServiceArea[]>([]);
  const [centers, setCenters] = useState<RecyclingCenter[]>([]);
  const [loading, setLoading] = useState(true);

  const [areaModalOpen, setAreaModalOpen] = useState(false);
  const [editingArea, setEditingArea] = useState<ServiceArea | null>(null);

  const [centerModalOpen, setCenterModalOpen] = useState(false);
  const [editingCenter, setEditingCenter] = useState<RecyclingCenter | null>(null);

  const [deleteTarget, setDeleteTarget] = useState<{
    kind: 'area' | 'center';
    id: string;
    name: string;
  } | null>(null);
  const [deleting, setDeleting] = useState(false);

  const areaForm = useForm<AreaFormValues>({
    resolver: zodResolver(areaSchema),
    defaultValues: { name: '', city: '', description: '', isActive: true },
  });

  const centerForm = useForm<CenterFormValues>({
    resolver: zodResolver(centerSchema),
    defaultValues: { name: '', address: '', isActive: true },
  });

  const loadData = useCallback(async () => {
    setLoading(true);
    const isActive =
      statusFilter === 'all' ? undefined : statusFilter === 'active';
    const query = search.trim() || undefined;
    try {
      if (tab === 'areas') {
        const res = await adminApi.listAreas({ search: query, isActive });
        setAreas(res.data);
      } else {
        const res = await adminApi.listRecyclingCenters({
          search: query,
          isActive,
        });
        setCenters(res.data);
      }
    } catch (err) {
      toast.error(
        err instanceof ApiClientError
          ? err.message
          : 'Failed to load location records.'
      );
    } finally {
      setLoading(false);
    }
  }, [tab, search, statusFilter]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadData();
    }, 200);
    return () => clearTimeout(timer);
  }, [loadData]);

  const openAreaModal = (area?: ServiceArea) => {
    setEditingArea(area ?? null);
    areaForm.reset(
      area
        ? {
            name: area.name,
            city: area.city,
            description: area.description,
            isActive: area.isActive,
          }
        : { name: '', city: '', description: '', isActive: true }
    );
    setAreaModalOpen(true);
  };

  const openCenterModal = (center?: RecyclingCenter) => {
    setEditingCenter(center ?? null);
    centerForm.reset(
      center
        ? {
            name: center.name,
            address: center.address,
            isActive: center.isActive,
          }
        : { name: '', address: '', isActive: true }
    );
    setCenterModalOpen(true);
  };

  const submitArea = async (values: AreaFormValues) => {
    try {
      if (editingArea) {
        await adminApi.updateArea(editingArea._id, values);
        toast.success(`Updated service area "${values.name}".`);
      } else {
        await adminApi.createArea(values);
        toast.success(`Created service area "${values.name}".`);
      }
      setAreaModalOpen(false);
      void loadData();
    } catch (err) {
      toast.error(
        err instanceof ApiClientError ? err.message : 'Unable to save area.'
      );
    }
  };

  const submitCenter = async (values: CenterFormValues) => {
    try {
      if (editingCenter) {
        await adminApi.updateRecyclingCenter(editingCenter._id, values);
        toast.success(`Updated recycling center "${values.name}".`);
      } else {
        await adminApi.createRecyclingCenter(values);
        toast.success(`Created recycling center "${values.name}".`);
      }
      setCenterModalOpen(false);
      void loadData();
    } catch (err) {
      toast.error(
        err instanceof ApiClientError ? err.message : 'Unable to save center.'
      );
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res =
        deleteTarget.kind === 'area'
          ? await adminApi.deleteArea(deleteTarget.id)
          : await adminApi.deleteRecyclingCenter(deleteTarget.id);
      toast.success(res.message ?? 'Record updated.');
      setDeleteTarget(null);
      void loadData();
    } catch (err) {
      toast.error(
        err instanceof ApiClientError
          ? err.message
          : 'Unable to remove record.'
      );
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <span className="nw-eyebrow">Coverage &amp; Facilities</span>
          <h2 className="mt-1.5 text-2xl sm:text-3xl font-extrabold tracking-[-0.03em] text-forest">
            Service Areas &amp; Recycling Centers
          </h2>
          <p className="mt-1 text-sm text-ink-muted">
            Configure neighborhoods eligible for pickups and certified recycling
            facilities used during sorting.
          </p>
        </div>

        <button
          type="button"
          onClick={() =>
            tab === 'areas' ? openAreaModal() : openCenterModal()
          }
          className="nw-btn-green !min-h-[44px] shrink-0 cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          <span>
            {tab === 'areas' ? 'Add Service Area' : 'Add Recycling Center'}
          </span>
        </button>
      </div>

      {/* Tabs + Search */}
      <div className="rounded-[3px] border border-[#dce8e0] bg-white p-4 space-y-4">
        <div className="flex flex-wrap gap-2 border-b border-[#e5ece8] pb-3">
          <button
            type="button"
            onClick={() => setTab('areas')}
            className={`inline-flex items-center gap-2 rounded-[3px] px-4 py-2 text-xs font-extrabold transition-all cursor-pointer ${
              tab === 'areas'
                ? 'bg-forest text-white'
                : 'bg-eco-mist text-forest hover:bg-eco-light/60'
            }`}
          >
            <MapPin className="h-3.5 w-3.5" />
            <span>Service Areas</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('centers')}
            className={`inline-flex items-center gap-2 rounded-[3px] px-4 py-2 text-xs font-extrabold transition-all cursor-pointer ${
              tab === 'centers'
                ? 'bg-forest text-white'
                : 'bg-eco-mist text-forest hover:bg-eco-light/60'
            }`}
          >
            <Building2 className="h-3.5 w-3.5" />
            <span>Recycling Centers</span>
          </button>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-muted" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={
                tab === 'areas'
                  ? 'Search area name, city, or description...'
                  : 'Search recycling center name or address...'
              }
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
      </div>

      {/* Table */}
      <div className="rounded-[3px] border border-[#dce8e0] bg-white overflow-hidden shadow-card-rest">
        <div className="overflow-x-auto">
          {tab === 'areas' ? (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#e2ece5] bg-eco-mist text-[10.5px] font-extrabold uppercase tracking-[0.14em] text-forest">
                  <th className="px-5 py-3.5">Area Name</th>
                  <th className="px-5 py-3.5">City / District</th>
                  <th className="px-5 py-3.5">Coverage Notes</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#edf3ef] text-sm">
                {loading ? (
                  Array.from({ length: 4 }).map((_, idx) => (
                    <tr key={idx} className="animate-pulse">
                      <td colSpan={5} className="px-5 py-4">
                        <div className="h-8 rounded-xs bg-eco-mist" />
                      </td>
                    </tr>
                  ))
                ) : areas.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-5 py-14 text-center">
                      <MapPin className="mx-auto h-8 w-8 text-forest-mid/40 mb-2" />
                      <p className="text-sm font-extrabold text-forest">
                        No service areas found.
                      </p>
                    </td>
                  </tr>
                ) : (
                  areas.map((area) => (
                    <tr key={area._id} className="hover:bg-eco-mist/40">
                      <td className="px-5 py-4 font-extrabold text-forest">
                        {area.name}
                      </td>
                      <td className="px-5 py-4 font-semibold text-ink-body">
                        {area.city}
                      </td>
                      <td className="px-5 py-4 text-xs text-ink-muted max-w-md">
                        {area.description || '—'}
                      </td>
                      <td className="px-5 py-4">
                        <ActiveBadge isActive={area.isActive} />
                      </td>
                      <td className="px-5 py-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => openAreaModal(area)}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-xs border border-[#d6e5db] text-forest hover:bg-eco-mist cursor-pointer"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setDeleteTarget({
                                kind: 'area',
                                id: area._id,
                                name: area.name,
                              })
                            }
                            className="inline-flex h-8 w-8 items-center justify-center rounded-xs border border-red-200 text-red-600 hover:bg-red-50 cursor-pointer"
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
          ) : (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#e2ece5] bg-eco-mist text-[10.5px] font-extrabold uppercase tracking-[0.14em] text-forest">
                  <th className="px-5 py-3.5">Facility Name</th>
                  <th className="px-5 py-3.5">Address</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#edf3ef] text-sm">
                {loading ? (
                  Array.from({ length: 3 }).map((_, idx) => (
                    <tr key={idx} className="animate-pulse">
                      <td colSpan={4} className="px-5 py-4">
                        <div className="h-8 rounded-xs bg-eco-mist" />
                      </td>
                    </tr>
                  ))
                ) : centers.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-5 py-14 text-center">
                      <Building2 className="mx-auto h-8 w-8 text-forest-mid/40 mb-2" />
                      <p className="text-sm font-extrabold text-forest">
                        No recycling centers found.
                      </p>
                    </td>
                  </tr>
                ) : (
                  centers.map((center) => (
                    <tr key={center._id} className="hover:bg-eco-mist/40">
                      <td className="px-5 py-4 font-extrabold text-forest">
                        {center.name}
                      </td>
                      <td className="px-5 py-4 text-xs text-ink-body">
                        {center.address}
                      </td>
                      <td className="px-5 py-4">
                        <ActiveBadge isActive={center.isActive} />
                      </td>
                      <td className="px-5 py-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => openCenterModal(center)}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-xs border border-[#d6e5db] text-forest hover:bg-eco-mist cursor-pointer"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setDeleteTarget({
                                kind: 'center',
                                id: center._id,
                                name: center.name,
                              })
                            }
                            className="inline-flex h-8 w-8 items-center justify-center rounded-xs border border-red-200 text-red-600 hover:bg-red-50 cursor-pointer"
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
          )}
        </div>
      </div>

      {/* Area Create/Edit Modal */}
      <AnimatePresence>
        {areaModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-[#032b18]/65 backdrop-blur-sm"
              onClick={() => setAreaModalOpen(false)}
            />
            <motion.div
              initial={{ opacity: 0, y: 12, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.97 }}
              className="relative z-10 w-full max-w-md rounded-[3px] border border-[#d6e5db] bg-white p-6 shadow-2xl"
            >
              <div className="flex items-start justify-between pb-4 border-b border-[#e5ece8]">
                <h3 className="text-xl font-extrabold text-forest">
                  {editingArea ? 'Edit Service Area' : 'Create Service Area'}
                </h3>
                <button
                  type="button"
                  onClick={() => setAreaModalOpen(false)}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-xs text-ink-muted hover:bg-eco-mist cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <form
                onSubmit={areaForm.handleSubmit(submitArea)}
                className="mt-5 space-y-4"
              >
                <div>
                  <label className="block text-[11px] font-extrabold uppercase tracking-[0.12em] text-forest mb-1.5">
                    Area Name *
                  </label>
                  <input
                    {...areaForm.register('name')}
                    placeholder="e.g., Dhanmondi"
                    className="nw-input"
                  />
                  {areaForm.formState.errors.name && (
                    <p className="mt-1 text-xs text-red-600">
                      {areaForm.formState.errors.name.message}
                    </p>
                  )}
                </div>
                <div>
                  <label className="block text-[11px] font-extrabold uppercase tracking-[0.12em] text-forest mb-1.5">
                    City / District *
                  </label>
                  <input
                    {...areaForm.register('city')}
                    placeholder="e.g., Dhaka"
                    className="nw-input"
                  />
                  {areaForm.formState.errors.city && (
                    <p className="mt-1 text-xs text-red-600">
                      {areaForm.formState.errors.city.message}
                    </p>
                  )}
                </div>
                <div>
                  <label className="block text-[11px] font-extrabold uppercase tracking-[0.12em] text-forest mb-1.5">
                    Description
                  </label>
                  <textarea
                    rows={3}
                    {...areaForm.register('description')}
                    placeholder="Optional coverage boundaries or notes..."
                    className="nw-input py-2.5"
                  />
                </div>
                <label className="inline-flex items-center gap-2 text-sm font-bold text-forest cursor-pointer">
                  <input
                    type="checkbox"
                    {...areaForm.register('isActive')}
                    className="h-4 w-4 accent-forest"
                  />
                  <span>Active zone</span>
                </label>
                <div className="flex justify-end gap-2 pt-4 border-t border-[#e5ece8]">
                  <button
                    type="button"
                    onClick={() => setAreaModalOpen(false)}
                    className="nw-btn-glass !min-h-[40px] !px-4 !text-xs cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={areaForm.formState.isSubmitting}
                    className="nw-btn-green !min-h-[40px] !px-5 !text-xs cursor-pointer"
                  >
                    {areaForm.formState.isSubmitting && (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    )}
                    <span>Save Area</span>
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Recycling Center Create/Edit Modal */}
      <AnimatePresence>
        {centerModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-[#032b18]/65 backdrop-blur-sm"
              onClick={() => setCenterModalOpen(false)}
            />
            <motion.div
              initial={{ opacity: 0, y: 12, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.97 }}
              className="relative z-10 w-full max-w-md rounded-[3px] border border-[#d6e5db] bg-white p-6 shadow-2xl"
            >
              <div className="flex items-start justify-between pb-4 border-b border-[#e5ece8]">
                <h3 className="text-xl font-extrabold text-forest">
                  {editingCenter
                    ? 'Edit Recycling Center'
                    : 'Create Recycling Center'}
                </h3>
                <button
                  type="button"
                  onClick={() => setCenterModalOpen(false)}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-xs text-ink-muted hover:bg-eco-mist cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <form
                onSubmit={centerForm.handleSubmit(submitCenter)}
                className="mt-5 space-y-4"
              >
                <div>
                  <label className="block text-[11px] font-extrabold uppercase tracking-[0.12em] text-forest mb-1.5">
                    Facility Name *
                  </label>
                  <input
                    {...centerForm.register('name')}
                    placeholder="e.g., GreenCycle Hub North"
                    className="nw-input"
                  />
                  {centerForm.formState.errors.name && (
                    <p className="mt-1 text-xs text-red-600">
                      {centerForm.formState.errors.name.message}
                    </p>
                  )}
                </div>
                <div>
                  <label className="block text-[11px] font-extrabold uppercase tracking-[0.12em] text-forest mb-1.5">
                    Street Address *
                  </label>
                  <textarea
                    rows={3}
                    {...centerForm.register('address')}
                    placeholder="Full facility address..."
                    className="nw-input py-2.5"
                  />
                  {centerForm.formState.errors.address && (
                    <p className="mt-1 text-xs text-red-600">
                      {centerForm.formState.errors.address.message}
                    </p>
                  )}
                </div>
                <label className="inline-flex items-center gap-2 text-sm font-bold text-forest cursor-pointer">
                  <input
                    type="checkbox"
                    {...centerForm.register('isActive')}
                    className="h-4 w-4 accent-forest"
                  />
                  <span>Active facility</span>
                </label>
                <div className="flex justify-end gap-2 pt-4 border-t border-[#e5ece8]">
                  <button
                    type="button"
                    onClick={() => setCenterModalOpen(false)}
                    className="nw-btn-glass !min-h-[40px] !px-4 !text-xs cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={centerForm.formState.isSubmitting}
                    className="nw-btn-green !min-h-[40px] !px-5 !text-xs cursor-pointer"
                  >
                    {centerForm.formState.isSubmitting && (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    )}
                    <span>Save Facility</span>
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title={`Remove "${deleteTarget?.name ?? ''}"?`}
        description="Referenced service areas or recycling centers are safely deactivated (isActive: false) instead of hard-deleted so historical pickup and sorting records remain intact."
        confirmLabel="Confirm Remove"
        isLoading={deleting}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
