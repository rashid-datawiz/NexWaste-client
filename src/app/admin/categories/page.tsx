'use client';

import { useCallback, useEffect, useState, type ChangeEvent } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ImagePlus,
  Layers,
  Loader2,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { ActiveBadge } from '@/components/ui/status-badge';
import { adminApi, ApiClientError, uploadApi } from '@/lib/api';
import type { WasteCategory } from '@/types';

const categoryFormSchema = z.object({
  name: z.string().trim().min(2, 'Category name is required.').max(100),
  slug: z
    .string()
    .trim()
    .max(120)
    .refine(
      (val) => val === '' || /^[a-z0-9-]+$/.test(val),
      'Slug may only contain lowercase letters, numbers, and hyphens.'
    ),
  description: z.string().trim().min(5, 'Description is required.').max(1000),
  image: z.string().trim().url('Provide or upload a valid category image URL.'),
  acceptedExamplesText: z.string().trim(),
  pricePerKg: z.coerce.number().min(0, 'Price per kg must be 0 or greater.'),
  isActive: z.boolean(),
});

type CategoryFormValues = z.infer<typeof categoryFormSchema>;

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<WasteCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all');

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<WasteCategory | null>(null);
  const [uploadingImage, setUploadingImage] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<WasteCategory | null>(null);
  const [deleting, setDeleting] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<CategoryFormValues>({
    resolver: zodResolver(categoryFormSchema),
    defaultValues: {
      name: '',
      slug: '',
      description: '',
      image: '',
      acceptedExamplesText: '',
      pricePerKg: 0,
      isActive: true,
    },
  });

  const watchedImage = watch('image');

  const fetchCategories = useCallback(async () => {
    setLoading(true);
    try {
      const response = await adminApi.listCategories({
        search: search.trim() || undefined,
        isActive:
          statusFilter === 'all' ? undefined : statusFilter === 'active',
      });
      setCategories(response.data);
    } catch (err) {
      toast.error(
        err instanceof ApiClientError
          ? err.message
          : 'Failed to load waste categories.'
      );
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void fetchCategories();
    }, 200);
    return () => clearTimeout(timer);
  }, [fetchCategories]);

  const openCreateModal = () => {
    setEditing(null);
    reset({
      name: '',
      slug: '',
      description: '',
      image: '',
      acceptedExamplesText: '',
      pricePerKg: 1,
      isActive: true,
    });
    setModalOpen(true);
  };

  const openEditModal = (cat: WasteCategory) => {
    setEditing(cat);
    reset({
      name: cat.name,
      slug: cat.slug,
      description: cat.description,
      image: cat.image,
      acceptedExamplesText: cat.acceptedExamples.join(', '),
      pricePerKg: cat.pricePerKg,
      isActive: cat.isActive,
    });
    setModalOpen(true);
  };

  const handleImageUpload = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      toast.error('Only JPEG, PNG, and WebP images are supported.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image must be 5MB or smaller.');
      return;
    }

    setUploadingImage(true);
    try {
      const res = await uploadApi.image(file, 'categories');
      setValue('image', res.data.url, { shouldValidate: true });
      toast.success('Category image uploaded to Cloudinary.');
    } catch (err) {
      toast.error(
        err instanceof ApiClientError ? err.message : 'Image upload failed.'
      );
    } finally {
      setUploadingImage(false);
      event.target.value = '';
    }
  };

  const onSubmit = async (values: CategoryFormValues) => {
    const acceptedExamples = values.acceptedExamplesText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const payload = {
      name: values.name,
      ...(values.slug ? { slug: values.slug } : {}),
      description: values.description,
      image: values.image,
      acceptedExamples,
      pricePerKg: values.pricePerKg,
      isActive: values.isActive,
    };

    try {
      if (editing) {
        await adminApi.updateCategory(editing._id, payload);
        toast.success(`Updated "${values.name}".`);
      } else {
        await adminApi.createCategory(payload);
        toast.success(`Created waste category "${values.name}".`);
      }
      setModalOpen(false);
      void fetchCategories();
    } catch (err) {
      toast.error(
        err instanceof ApiClientError
          ? err.message
          : 'Unable to save waste category.'
      );
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await adminApi.deleteCategory(deleteTarget._id);
      toast.success(res.message ?? 'Category updated.');
      setDeleteTarget(null);
      void fetchCategories();
    } catch (err) {
      toast.error(
        err instanceof ApiClientError
          ? err.message
          : 'Unable to delete waste category.'
      );
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Header & CTA */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <span className="nw-eyebrow">Dynamic Catalog</span>
          <h2 className="mt-1.5 text-2xl sm:text-3xl font-extrabold tracking-[-0.03em] text-forest">
            Waste Categories
          </h2>
          <p className="mt-1 text-sm text-ink-muted">
            Manage accepted waste streams, Cloudinary imagery, examples, and
            authoritative per-kilogram pricing.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreateModal}
          className="nw-btn-green !min-h-[44px] shrink-0 cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          <span>Add Waste Category</span>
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
            placeholder="Search by category name, slug, or description..."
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

      {/* Categories Table */}
      <div className="rounded-[3px] border border-[#dce8e0] bg-white overflow-hidden shadow-card-rest">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#e2ece5] bg-eco-mist text-[10.5px] font-extrabold uppercase tracking-[0.14em] text-forest">
                <th className="px-5 py-3.5">Category</th>
                <th className="px-5 py-3.5">Slug</th>
                <th className="px-5 py-3.5">Rate / kg</th>
                <th className="px-5 py-3.5">Examples</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#edf3ef] text-sm">
              {loading ? (
                Array.from({ length: 5 }).map((_, idx) => (
                  <tr key={idx} className="animate-pulse">
                    <td className="px-5 py-4" colSpan={6}>
                      <div className="h-9 rounded-xs bg-eco-mist" />
                    </td>
                  </tr>
                ))
              ) : categories.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-14 text-center">
                    <Layers className="mx-auto h-8 w-8 text-forest-mid/40 mb-2" />
                    <p className="text-sm font-extrabold text-forest">
                      No waste categories found.
                    </p>
                    <p className="mt-1 text-xs text-ink-muted">
                      Adjust your filter or add a new category to populate the
                      public catalog.
                    </p>
                  </td>
                </tr>
              ) : (
                categories.map((cat) => (
                  <tr
                    key={cat._id}
                    className="hover:bg-eco-mist/40 transition-colors"
                  >
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3.5 min-w-[220px]">
                        <img
                          src={cat.image}
                          alt={cat.name}
                          className="h-11 w-14 rounded-xs object-cover border border-[#dbe4df] shrink-0 bg-eco-mist"
                        />
                        <div className="min-w-0">
                          <p className="font-extrabold text-forest truncate">
                            {cat.name}
                          </p>
                          <p className="text-xs text-ink-muted line-clamp-1 max-w-xs">
                            {cat.description}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4 font-mono text-xs text-ink-muted">
                      {cat.slug}
                    </td>
                    <td className="px-5 py-4 font-extrabold text-forest whitespace-nowrap">
                      ${cat.pricePerKg.toFixed(2)}/kg
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex flex-wrap gap-1 max-w-[240px]">
                        {cat.acceptedExamples.slice(0, 3).map((ex) => (
                          <span
                            key={ex}
                            className="rounded-xs bg-eco-mist border border-[#dbe4df] px-2 py-0.5 text-[10.5px] font-semibold text-forest"
                          >
                            {ex}
                          </span>
                        ))}
                        {cat.acceptedExamples.length > 3 && (
                          <span className="text-[10.5px] font-bold text-ink-muted self-center">
                            +{cat.acceptedExamples.length - 3}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <ActiveBadge isActive={cat.isActive} />
                    </td>
                    <td className="px-5 py-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEditModal(cat)}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-xs border border-[#d6e5db] text-forest hover:bg-eco-mist cursor-pointer"
                          title="Edit category"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(cat)}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-xs border border-red-200 text-red-600 hover:bg-red-50 cursor-pointer"
                          title="Delete or deactivate"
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

      {/* Create / Edit Modal */}
      <AnimatePresence>
        {modalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-[#032b18]/65 backdrop-blur-sm"
              onClick={() => !isSubmitting && setModalOpen(false)}
            />
            <motion.div
              initial={{ opacity: 0, y: 12, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.97 }}
              className="relative z-10 w-full max-w-xl max-h-[92vh] overflow-y-auto rounded-[3px] border border-[#d6e5db] bg-white p-6 sm:p-7 shadow-2xl"
            >
              <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#e5ece8]">
                <div>
                  <span className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-forest-mid">
                    {editing ? 'Update Catalog Item' : 'New Catalog Item'}
                  </span>
                  <h3 className="mt-1 text-xl font-extrabold text-forest">
                    {editing ? `Edit ${editing.name}` : 'Create Waste Category'}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-xs text-ink-muted hover:bg-eco-mist hover:text-forest cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <form onSubmit={handleSubmit(onSubmit)} className="mt-5 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] font-extrabold uppercase tracking-[0.12em] text-forest mb-1.5">
                      Category Name *
                    </label>
                    <input
                      {...register('name')}
                      placeholder="e.g., Plastic"
                      className="nw-input"
                    />
                    {errors.name && (
                      <p className="mt-1 text-xs text-red-600">
                        {errors.name.message}
                      </p>
                    )}
                  </div>
                  <div>
                    <label className="block text-[11px] font-extrabold uppercase tracking-[0.12em] text-forest mb-1.5">
                      Price Per Kg ($) *
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      {...register('pricePerKg')}
                      className="nw-input"
                    />
                    {errors.pricePerKg && (
                      <p className="mt-1 text-xs text-red-600">
                        {errors.pricePerKg.message}
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-extrabold uppercase tracking-[0.12em] text-forest mb-1.5">
                    Slug (optional — auto-generated if empty)
                  </label>
                  <input
                    {...register('slug')}
                    placeholder="plastic-recycling"
                    className="nw-input font-mono text-xs"
                  />
                  {errors.slug && (
                    <p className="mt-1 text-xs text-red-600">
                      {errors.slug.message}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-[11px] font-extrabold uppercase tracking-[0.12em] text-forest mb-1.5">
                    Description *
                  </label>
                  <textarea
                    rows={3}
                    {...register('description')}
                    placeholder="Describe accepted materials and preparation tips..."
                    className="nw-input py-2.5"
                  />
                  {errors.description && (
                    <p className="mt-1 text-xs text-red-600">
                      {errors.description.message}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-[11px] font-extrabold uppercase tracking-[0.12em] text-forest mb-1.5">
                    Accepted Examples (comma-separated)
                  </label>
                  <input
                    {...register('acceptedExamplesText')}
                    placeholder="PET bottles, Milk jugs, Food containers"
                    className="nw-input"
                  />
                </div>

                <div className="space-y-2.5">
                  <label className="block text-[11px] font-extrabold uppercase tracking-[0.12em] text-forest">
                    Category Image (Cloudinary Upload or URL) *
                  </label>
                  <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
                    <label className="inline-flex min-h-[42px] items-center gap-2 rounded-[3px] border border-dashed border-forest-mid bg-eco-mist px-4 py-2 text-xs font-extrabold text-forest hover:bg-eco-light/60 cursor-pointer shrink-0">
                      {uploadingImage ? (
                        <Loader2 className="h-4 w-4 animate-spin text-forest-mid" />
                      ) : (
                        <ImagePlus className="h-4 w-4 text-forest-mid" />
                      )}
                      <span>
                        {uploadingImage ? 'Uploading...' : 'Upload Image'}
                      </span>
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={(e) => void handleImageUpload(e)}
                        className="sr-only"
                        disabled={uploadingImage}
                      />
                    </label>
                    <input
                      {...register('image')}
                      placeholder="https://res.cloudinary.com/..."
                      className="nw-input !min-h-[42px] text-xs"
                    />
                  </div>
                  {errors.image && (
                    <p className="text-xs text-red-600">{errors.image.message}</p>
                  )}
                  {watchedImage && (
                    <div className="mt-2 h-28 w-full overflow-hidden rounded-xs border border-[#dbe4df] bg-eco-mist">
                      <img
                        src={watchedImage}
                        alt="Category preview"
                        className="h-full w-full object-cover"
                      />
                    </div>
                  )}
                </div>

                <label className="inline-flex items-center gap-2.5 text-sm font-bold text-forest cursor-pointer">
                  <input
                    type="checkbox"
                    {...register('isActive')}
                    className="h-4 w-4 accent-forest"
                  />
                  <span>Active (visible in public catalog &amp; booking wizard)</span>
                </label>

                <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-[#e5ece8]">
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="nw-btn-glass !min-h-[42px] !px-4 !py-2 !text-xs cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting || uploadingImage}
                    className="nw-btn-green !min-h-[42px] !px-5 !py-2 !text-xs cursor-pointer disabled:opacity-55"
                  >
                    {isSubmitting && (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    )}
                    <span>{editing ? 'Save Changes' : 'Create Category'}</span>
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* AlertDialog Confirmation for Soft-Deactivate / Delete */}
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title={`Remove "${deleteTarget?.name ?? ''}"?`}
        description="If this category is referenced by existing collection requests, NexWaste will safely deactivate it (isActive: false) to preserve historical records. Otherwise it will be permanently deleted."
        confirmLabel="Confirm Remove"
        isLoading={deleting}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
