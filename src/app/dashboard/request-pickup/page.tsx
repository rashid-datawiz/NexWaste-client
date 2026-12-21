'use client';

import { useEffect, useMemo, useState, type ChangeEvent } from 'react';
import { useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Check,
  CheckCircle2,
  ImagePlus,
  Loader2,
  MapPin,
  Scale,
  Trash2,
} from 'lucide-react';
import { toast } from 'sonner';
import {
  ApiClientError,
  customerApi,
  publicApi,
  uploadApi,
} from '@/lib/api';
import type { ServiceArea, WasteCategory } from '@/types';

const STEPS = [
  { id: 1, label: 'Categories' },
  { id: 2, label: 'Weights & Photos' },
  { id: 3, label: 'Area & Address' },
  { id: 4, label: 'Date & Slot' },
  { id: 5, label: 'Review & Submit' },
] as const;

const TIME_SLOTS = [
  '08:00 AM - 10:00 AM',
  '10:00 AM - 12:00 PM',
  '12:00 PM - 02:00 PM',
  '02:00 PM - 04:00 PM',
  '04:00 PM - 06:00 PM',
] as const;

interface DraftItem {
  categoryId: string;
  estimatedWeightKg: string;
  description: string;
  wasteImage: string | null;
}

export default function RequestPickupWizardPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);

  const [categories, setCategories] = useState<WasteCategory[]>([]);
  const [areas, setAreas] = useState<ServiceArea[]>([]);
  const [loadingCatalog, setLoadingCatalog] = useState(true);

  const [draftItems, setDraftItems] = useState<DraftItem[]>([]);
  const [uploadingId, setUploadingId] = useState<string | null>(null);

  const [areaId, setAreaId] = useState('');
  const [pickupAddress, setPickupAddress] = useState('');
  const [preferredDate, setPreferredDate] = useState(() => {
    const tomorrow = new Date(Date.now() + 86_400_000);
    return tomorrow.toISOString().split('T')[0] ?? '';
  });
  const [preferredTimeSlot, setPreferredTimeSlot] = useState<string>(TIME_SLOTS[1]);
  const [instructions, setInstructions] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const [catRes, areaRes] = await Promise.all([
          publicApi.getCategories(),
          publicApi.getAreas(),
        ]);
        setCategories(catRes.data);
        setAreas(areaRes.data);
        if (areaRes.data[0]) {
          setAreaId(areaRes.data[0]._id);
        }
      } catch {
        toast.error('Failed to load active categories and service areas.');
      } finally {
        setLoadingCatalog(false);
      }
    })();
  }, []);

  const categoryMap = useMemo(
    () => new Map(categories.map((c) => [c._id, c])),
    [categories]
  );

  const toggleCategory = (categoryId: string) => {
    setDraftItems((prev) => {
      const exists = prev.some((i) => i.categoryId === categoryId);
      if (exists) {
        return prev.filter((i) => i.categoryId !== categoryId);
      }
      return [
        ...prev,
        {
          categoryId,
          estimatedWeightKg: '5',
          description: '',
          wasteImage: null,
        },
      ];
    });
  };

  const updateDraftItem = (
    categoryId: string,
    patch: Partial<Omit<DraftItem, 'categoryId'>>
  ) => {
    setDraftItems((prev) =>
      prev.map((item) =>
        item.categoryId === categoryId ? { ...item, ...patch } : item
      )
    );
  };

  const handleUploadItemPhoto = async (
    categoryId: string,
    event: ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      toast.error('Only JPEG, PNG, and WebP images are allowed.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image must be 5MB or smaller.');
      return;
    }

    setUploadingId(categoryId);
    try {
      const res = await uploadApi.image(file, 'waste');
      updateDraftItem(categoryId, { wasteImage: res.data.url });
      toast.success('Waste photo uploaded.');
    } catch (err) {
      toast.error(
        err instanceof ApiClientError ? err.message : 'Photo upload failed.'
      );
    } finally {
      setUploadingId(null);
      event.target.value = '';
    }
  };

  const estimatedTotal = useMemo(() => {
    return draftItems.reduce((sum, item) => {
      const cat = categoryMap.get(item.categoryId);
      const kg = Number.parseFloat(item.estimatedWeightKg);
      if (!cat || !Number.isFinite(kg) || kg <= 0) return sum;
      return sum + kg * cat.pricePerKg;
    }, 0);
  }, [draftItems, categoryMap]);

  const selectedArea = areas.find((a) => a._id === areaId) ?? null;

  const validateAndNext = () => {
    if (step === 1 && draftItems.length === 0) {
      toast.error('Select at least one waste category to continue.');
      return;
    }
    if (step === 2) {
      const invalid = draftItems.find((item) => {
        const kg = Number.parseFloat(item.estimatedWeightKg);
        return !Number.isFinite(kg) || kg < 0.1 || kg > 10000;
      });
      if (invalid) {
        toast.error('Each item must have an estimated weight between 0.1 and 10,000 kg.');
        return;
      }
    }
    if (step === 3) {
      if (!areaId) {
        toast.error('Please select a service area.');
        return;
      }
      if (pickupAddress.trim().length < 5) {
        toast.error('Enter a complete pickup address (at least 5 characters).');
        return;
      }
    }
    if (step === 4) {
      if (!preferredDate) {
        toast.error('Choose a preferred pickup date.');
        return;
      }
    }
    setStep((s) => Math.min(5, s + 1));
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      const res = await customerApi.createRequest({
        areaId,
        pickupAddress: pickupAddress.trim(),
        preferredDate,
        preferredTimeSlot,
        instructions: instructions.trim(),
        items: draftItems.map((item) => ({
          categoryId: item.categoryId,
          estimatedWeightKg: Number.parseFloat(item.estimatedWeightKg),
          description: item.description.trim(),
          wasteImage: item.wasteImage,
        })),
      });

      toast.success(
        `Pickup request ${res.data.requestNumber} submitted successfully!`
      );
      router.push(`/dashboard/requests/${res.data._id}`);
    } catch (err) {
      toast.error(
        err instanceof ApiClientError
          ? err.message
          : 'Unable to submit pickup request.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loadingCatalog) {
    return (
      <div className="space-y-5 animate-pulse">
        <div className="h-20 rounded-[3px] bg-white border border-line" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-44 rounded-[3px] bg-white border border-line" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div>
        <span className="nw-eyebrow">5-Step Guided Booking</span>
        <h2 className="mt-1.5 text-2xl sm:text-3xl font-extrabold tracking-[-0.03em] text-forest">
          Request Waste Collection
        </h2>
        <p className="mt-1 text-sm text-ink-muted">
          Rates are locked server-side from the active catalog when you submit.
          Final billing uses verified actual weights.
        </p>
      </div>

      {/* Stepper Bar */}
      <div className="rounded-[3px] border border-[#dce8e0] bg-white p-4 overflow-x-auto">
        <ol className="flex items-center justify-between min-w-[540px] gap-2">
          {STEPS.map((s) => {
            const done = step > s.id;
            const current = step === s.id;
            return (
              <li key={s.id} className="flex items-center gap-2.5 flex-1">
                <button
                  type="button"
                  onClick={() => done && setStep(s.id)}
                  className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-extrabold transition-colors ${
                    done
                      ? 'bg-eco-lime text-forest-deep cursor-pointer'
                      : current
                        ? 'bg-forest text-white'
                        : 'bg-eco-mist text-ink-muted border border-[#d6e5db]'
                  }`}
                >
                  {done ? <Check className="h-4 w-4" /> : s.id}
                </button>
                <span
                  className={`text-xs font-extrabold whitespace-nowrap ${
                    current || done ? 'text-forest' : 'text-ink-muted'
                  }`}
                >
                  {s.label}
                </span>
                {s.id < 5 && (
                  <div
                    className={`h-[2px] flex-1 ${
                      done ? 'bg-eco-lime' : 'bg-[#e2ece5]'
                    }`}
                  />
                )}
              </li>
            );
          })}
        </ol>
      </div>

      {/* Step Body */}
      <div className="rounded-[3px] border border-[#dce8e0] bg-white p-6 sm:p-8 shadow-card-rest min-h-[340px]">
        <AnimatePresence mode="wait">
          {step === 1 && (
            <motion.div
              key="step-1"
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              className="space-y-4"
            >
              <h3 className="text-xl font-extrabold text-forest">
                1. Choose Waste Categories ({draftItems.length} selected)
              </h3>
              {categories.length === 0 ? (
                <p className="text-sm text-ink-muted">
                  No active waste categories available right now.
                </p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {categories.map((cat) => {
                    const selected = draftItems.some(
                      (i) => i.categoryId === cat._id
                    );
                    return (
                      <button
                        key={cat._id}
                        type="button"
                        onClick={() => toggleCategory(cat._id)}
                        className={`text-left rounded-[3px] border p-4 transition-all cursor-pointer flex flex-col gap-3 ${
                          selected
                            ? 'border-eco-lime bg-eco-light/40 ring-2 ring-eco-lime/40'
                            : 'border-[#dce8e0] bg-white hover:border-forest-mid hover:bg-eco-mist/40'
                        }`}
                      >
                        <div className="relative h-28 w-full overflow-hidden rounded-xs bg-eco-mist">
                          <img
                            src={cat.image}
                            alt={cat.name}
                            className="h-full w-full object-cover"
                          />
                          {selected && (
                            <span className="absolute top-2 right-2 inline-flex h-6 w-6 items-center justify-center rounded-full bg-forest text-eco-lime shadow">
                              <Check className="h-3.5 w-3.5" />
                            </span>
                          )}
                        </div>
                        <div className="flex items-start justify-between gap-2">
                          <p className="font-extrabold text-forest">{cat.name}</p>
                          <span className="rounded-xs bg-forest px-2 py-0.5 text-[11px] font-extrabold text-eco-lime shrink-0">
                            ${cat.pricePerKg.toFixed(2)}/kg
                          </span>
                        </div>
                        <p className="text-xs text-ink-muted line-clamp-2">
                          {cat.description}
                        </p>
                      </button>
                    );
                  })}
                </div>
              )}
            </motion.div>
          )}

          {step === 2 && (
            <motion.div
              key="step-2"
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              className="space-y-5"
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-xl font-extrabold text-forest">
                  2. Estimate Weights &amp; Optional Photos
                </h3>
                <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-forest bg-eco-light px-3 py-1.5 rounded-xs">
                  <Scale className="h-3.5 w-3.5 text-forest-mid" />
                  Est. ${estimatedTotal.toFixed(2)}
                </span>
              </div>

              <div className="space-y-4">
                {draftItems.map((item) => {
                  const cat = categoryMap.get(item.categoryId);
                  if (!cat) return null;
                  const kg = Number.parseFloat(item.estimatedWeightKg) || 0;
                  return (
                    <div
                      key={item.categoryId}
                      className="rounded-[3px] border border-[#dce8e0] bg-eco-mist/40 p-4 sm:p-5 space-y-4"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <p className="font-extrabold text-forest">{cat.name}</p>
                          <p className="text-xs text-ink-muted">
                            Locked rate: ${cat.pricePerKg.toFixed(2)}/kg ·
                            Subtotal:{' '}
                            <strong className="text-forest">
                              ${(kg * cat.pricePerKg).toFixed(2)}
                            </strong>
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => toggleCategory(item.categoryId)}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-xs border border-red-200 text-red-600 hover:bg-red-50 cursor-pointer"
                          title="Remove category"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div>
                          <label className="block text-[11px] font-extrabold uppercase tracking-[0.12em] text-forest mb-1.5">
                            Est. Weight (kg) *
                          </label>
                          <input
                            type="number"
                            min="0.1"
                            max="10000"
                            step="0.1"
                            value={item.estimatedWeightKg}
                            onChange={(e) =>
                              updateDraftItem(item.categoryId, {
                                estimatedWeightKg: e.target.value,
                              })
                            }
                            className="nw-input"
                          />
                        </div>
                        <div className="sm:col-span-2">
                          <label className="block text-[11px] font-extrabold uppercase tracking-[0.12em] text-forest mb-1.5">
                            Item Description (optional)
                          </label>
                          <input
                            type="text"
                            value={item.description}
                            onChange={(e) =>
                              updateDraftItem(item.categoryId, {
                                description: e.target.value,
                              })
                            }
                            placeholder="e.g., 2 rinsed bags of PET bottles"
                            className="nw-input"
                          />
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-3">
                        <label className="inline-flex min-h-[38px] items-center gap-2 rounded-xs border border-dashed border-forest-mid bg-white px-3.5 py-1.5 text-xs font-extrabold text-forest hover:bg-eco-light/50 cursor-pointer">
                          {uploadingId === item.categoryId ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin text-forest-mid" />
                          ) : (
                            <ImagePlus className="h-3.5 w-3.5 text-forest-mid" />
                          )}
                          <span>
                            {item.wasteImage
                              ? 'Replace Photo'
                              : 'Upload Waste Photo (Optional)'}
                          </span>
                          <input
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            onChange={(e) =>
                              void handleUploadItemPhoto(item.categoryId, e)
                            }
                            className="sr-only"
                            disabled={uploadingId === item.categoryId}
                          />
                        </label>
                        {item.wasteImage && (
                          <img
                            src={item.wasteImage}
                            alt={`${cat.name} upload`}
                            className="h-12 w-16 rounded-xs object-cover border border-[#cbd8d0]"
                          />
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </motion.div>
          )}

          {step === 3 && (
            <motion.div
              key="step-3"
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              className="space-y-5 max-w-2xl"
            >
              <h3 className="text-xl font-extrabold text-forest flex items-center gap-2">
                <MapPin className="h-5 w-5 text-forest-mid" />
                <span>3. Select Service Area &amp; Pickup Address</span>
              </h3>

              <div>
                <label className="block text-[11px] font-extrabold uppercase tracking-[0.12em] text-forest mb-1.5">
                  Active Service Area *
                </label>
                <select
                  value={areaId}
                  onChange={(e) => setAreaId(e.target.value)}
                  className="nw-input"
                >
                  <option value="">Choose a service area...</option>
                  {areas.map((area) => (
                    <option key={area._id} value={area._id}>
                      {area.name} — {area.city}
                    </option>
                  ))}
                </select>
                {selectedArea?.description && (
                  <p className="mt-1.5 text-xs text-ink-muted">
                    {selectedArea.description}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-[11px] font-extrabold uppercase tracking-[0.12em] text-forest mb-1.5">
                  Full Street / Pickup Address *
                </label>
                <textarea
                  rows={3}
                  value={pickupAddress}
                  onChange={(e) => setPickupAddress(e.target.value)}
                  placeholder="House #, Road #, Apartment / Floor, Landmarks..."
                  className="nw-input py-2.5"
                />
              </div>
            </motion.div>
          )}

          {step === 4 && (
            <motion.div
              key="step-4"
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              className="space-y-5 max-w-2xl"
            >
              <h3 className="text-xl font-extrabold text-forest flex items-center gap-2">
                <CalendarDays className="h-5 w-5 text-forest-mid" />
                <span>4. Preferred Date, Time Slot &amp; Notes</span>
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-extrabold uppercase tracking-[0.12em] text-forest mb-1.5">
                    Preferred Date *
                  </label>
                  <input
                    type="date"
                    min={new Date().toISOString().split('T')[0]}
                    value={preferredDate}
                    onChange={(e) => setPreferredDate(e.target.value)}
                    className="nw-input"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-extrabold uppercase tracking-[0.12em] text-forest mb-1.5">
                    Preferred Time Slot *
                  </label>
                  <select
                    value={preferredTimeSlot}
                    onChange={(e) => setPreferredTimeSlot(e.target.value)}
                    className="nw-input"
                  >
                    {TIME_SLOTS.map((slot) => (
                      <option key={slot} value={slot}>
                        {slot}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-extrabold uppercase tracking-[0.12em] text-forest mb-1.5">
                  Special Pickup Instructions (optional)
                </label>
                <textarea
                  rows={3}
                  value={instructions}
                  onChange={(e) => setInstructions(e.target.value)}
                  placeholder="Gate code, call upon arrival, elevator access..."
                  className="nw-input py-2.5"
                />
              </div>
            </motion.div>
          )}

          {step === 5 && (
            <motion.div
              key="step-5"
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              className="space-y-5"
            >
              <h3 className="text-xl font-extrabold text-forest flex items-center gap-2">
                <CheckCircle2 className="h-5 w-5 text-forest-mid" />
                <span>5. Review &amp; Confirm Request</span>
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div className="rounded-xs border border-[#dce8e0] bg-eco-mist/60 p-4 space-y-1">
                  <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-forest-mid">
                    Pickup Location
                  </p>
                  <p className="font-extrabold text-forest text-sm">
                    {selectedArea
                      ? `${selectedArea.name}, ${selectedArea.city}`
                      : '—'}
                  </p>
                  <p className="text-ink-body">{pickupAddress}</p>
                </div>
                <div className="rounded-xs border border-[#dce8e0] bg-eco-mist/60 p-4 space-y-1">
                  <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-forest-mid">
                    Preferred Schedule
                  </p>
                  <p className="font-extrabold text-forest text-sm">
                    {new Date(preferredDate).toLocaleDateString()} ·{' '}
                    {preferredTimeSlot}
                  </p>
                  <p className="text-ink-muted">
                    {instructions || 'No special instructions.'}
                  </p>
                </div>
              </div>

              <div className="overflow-x-auto rounded-xs border border-[#dce8e0]">
                <table className="w-full text-left text-xs">
                  <thead className="bg-eco-mist font-extrabold uppercase tracking-[0.1em] text-forest">
                    <tr>
                      <th className="px-4 py-2.5">Category</th>
                      <th className="px-4 py-2.5">Rate Snapshot</th>
                      <th className="px-4 py-2.5">Est. Weight</th>
                      <th className="px-4 py-2.5 text-right">Est. Subtotal</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#edf3ef]">
                    {draftItems.map((item) => {
                      const cat = categoryMap.get(item.categoryId);
                      if (!cat) return null;
                      const kg = Number.parseFloat(item.estimatedWeightKg) || 0;
                      return (
                        <tr key={item.categoryId}>
                          <td className="px-4 py-3 font-extrabold text-forest">
                            {cat.name}
                          </td>
                          <td className="px-4 py-3">
                            ${cat.pricePerKg.toFixed(2)}/kg
                          </td>
                          <td className="px-4 py-3">{kg} kg</td>
                          <td className="px-4 py-3 text-right font-extrabold text-forest">
                            ${(kg * cat.pricePerKg).toFixed(2)}
                          </td>
                        </tr>
                      );
                    })}
                    <tr className="bg-forest text-white">
                      <td
                        colSpan={3}
                        className="px-4 py-3 font-extrabold uppercase tracking-[0.12em] text-[11px]"
                      >
                        Estimated Total (final fee uses actual collected weight)
                      </td>
                      <td className="px-4 py-3 text-right text-sm font-extrabold text-eco-lime">
                        ${estimatedTotal.toFixed(2)}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Wizard Controls */}
        <div className="mt-8 flex items-center justify-between pt-5 border-t border-[#e5ece8]">
          <button
            type="button"
            disabled={step === 1 || submitting}
            onClick={() => setStep((s) => Math.max(1, s - 1))}
            className="nw-btn-glass !min-h-[42px] !px-4 !text-xs disabled:opacity-40 cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back</span>
          </button>

          {step < 5 ? (
            <button
              type="button"
              onClick={validateAndNext}
              className="nw-btn-green !min-h-[42px] !px-5 !text-xs cursor-pointer"
            >
              <span>Continue</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          ) : (
            <button
              type="button"
              disabled={submitting}
              onClick={() => void handleSubmit()}
              className="nw-btn-green !min-h-[44px] !px-6 !text-xs cursor-pointer disabled:opacity-55"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Submitting Request...</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="h-4 w-4" />
                  <span>Submit Pickup Request</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
