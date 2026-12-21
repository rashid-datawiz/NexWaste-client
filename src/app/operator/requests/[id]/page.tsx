'use client';

import { useCallback, useEffect, useState, type ChangeEvent } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import {
  AlertCircle,
  ArrowLeft,
  CalendarClock,
  CheckCircle2,
  ImagePlus,
  Loader2,
  Recycle,
  Scale,
} from 'lucide-react';
import { toast } from 'sonner';
import {
  PaymentStatusBadge,
  ProcessingStatusBadge,
  RequestStatusBadge,
} from '@/components/ui/status-badge';
import {
  ApiClientError,
  operatorApi,
  publicApi,
  uploadApi,
} from '@/lib/api';
import type {
  CollectionRequest,
  RecyclingCenter,
  ServiceArea,
  UserProfile,
} from '@/types';

const TIME_SLOTS = [
  '08:00 AM - 10:00 AM',
  '10:00 AM - 12:00 PM',
  '12:00 PM - 02:00 PM',
  '02:00 PM - 04:00 PM',
  '04:00 PM - 06:00 PM',
] as const;

export default function OperatorRequestDetailsPage() {
  const params = useParams<{ id: string }>();
  const requestId = params?.id ?? '';

  const [request, setRequest] = useState<CollectionRequest | null>(null);
  const [centers, setCenters] = useState<RecyclingCenter[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Schedule state
  const [scheduledDate, setScheduledDate] = useState('');
  const [scheduledTimeSlot, setScheduledTimeSlot] = useState<string>(TIME_SLOTS[1]);
  const [savingSchedule, setSavingSchedule] = useState(false);

  // Collection state
  const [actualWeights, setActualWeights] = useState<Record<string, string>>({});
  const [proofImage, setProofImage] = useState<string | null>(null);
  const [collectionNotes, setCollectionNotes] = useState('');
  const [uploadingProof, setUploadingProof] = useState(false);
  const [savingCollection, setSavingCollection] = useState(false);

  // Recycling state
  const [recyclingDraft, setRecyclingDraft] = useState<
    Record<
      string,
      {
        recyclable: string;
        nonRecyclable: string;
        centerId: string;
        notes: string;
      }
    >
  >({});
  const [savingRecycling, setSavingRecycling] = useState(false);
  const [completing, setCompleting] = useState(false);

  const hydrateForms = useCallback((req: CollectionRequest, centerList: RecyclingCenter[]) => {
    const prefIso = new Date(req.scheduledDate ?? req.preferredDate)
      .toISOString()
      .split('T')[0] ?? '';
    setScheduledDate(prefIso);
    setScheduledTimeSlot(req.scheduledTimeSlot ?? req.preferredTimeSlot ?? TIME_SLOTS[1]);

    const weights: Record<string, string> = {};
    const recycle: Record<
      string,
      { recyclable: string; nonRecyclable: string; centerId: string; notes: string }
    > = {};

    for (const item of req.items) {
      weights[item._id] = String(item.actualWeightKg ?? item.estimatedWeightKg);
      const existingCenterId =
        item.recyclingCenterId && typeof item.recyclingCenterId === 'object'
          ? (item.recyclingCenterId as RecyclingCenter)._id
          : (item.recyclingCenterId ?? '');
      recycle[item._id] = {
        recyclable:
          item.recyclableWeightKg !== null
            ? String(item.recyclableWeightKg)
            : String(item.actualWeightKg ?? 0),
        nonRecyclable:
          item.nonRecyclableWeightKg !== null
            ? String(item.nonRecyclableWeightKg)
            : '0',
        centerId: existingCenterId || centerList[0]?._id || '',
        notes: item.processingNotes ?? '',
      };
    }

    setActualWeights(weights);
    setProofImage(req.collectionProofImage ?? null);
    setCollectionNotes(req.collectionNotes ?? '');
    setRecyclingDraft(recycle);
  }, []);

  const loadData = useCallback(async () => {
    if (!requestId) return;
    setLoading(true);
    setError(null);
    try {
      const [reqRes, centerRes] = await Promise.all([
        operatorApi.getRequest(requestId),
        publicApi.getRecyclingCenters(),
      ]);
      setRequest(reqRes.data);
      setCenters(centerRes.data);
      hydrateForms(reqRes.data, centerRes.data);
    } catch (err) {
      setError(
        err instanceof ApiClientError
          ? err.message
          : 'Unable to load assigned request.'
      );
    } finally {
      setLoading(false);
    }
  }, [requestId, hydrateForms]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const handleSchedule = async () => {
    if (!request || !scheduledDate) return;
    setSavingSchedule(true);
    try {
      const res = await operatorApi.schedulePickup(request._id, {
        scheduledDate,
        scheduledTimeSlot,
      });
      setRequest(res.data);
      hydrateForms(res.data, centers);
      toast.success(`Pickup scheduled for ${scheduledDate} (${scheduledTimeSlot}).`);
    } catch (err) {
      toast.error(
        err instanceof ApiClientError ? err.message : 'Unable to schedule pickup.'
      );
    } finally {
      setSavingSchedule(false);
    }
  };

  const handleProofUpload = async (event: ChangeEvent<HTMLInputElement>) => {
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
    setUploadingProof(true);
    try {
      const res = await uploadApi.image(file, 'proofs');
      setProofImage(res.data.url);
      toast.success('Collection proof photo uploaded.');
    } catch (err) {
      toast.error(
        err instanceof ApiClientError ? err.message : 'Upload failed.'
      );
    } finally {
      setUploadingProof(false);
      event.target.value = '';
    }
  };

  const handleRecordCollection = async () => {
    if (!request) return;
    const items = request.items.map((item) => ({
      itemId: item._id,
      actualWeightKg: Number.parseFloat(actualWeights[item._id] ?? '0'),
    }));

    const invalid = items.find(
      (i) => !Number.isFinite(i.actualWeightKg) || i.actualWeightKg < 0.1
    );
    if (invalid) {
      toast.error('Every item must have an actual weight of at least 0.1 kg.');
      return;
    }

    setSavingCollection(true);
    try {
      const res = await operatorApi.recordCollection(request._id, {
        items,
        collectionProofImage: proofImage,
        collectionNotes: collectionNotes.trim(),
      });
      setRequest(res.data);
      hydrateForms(res.data, centers);
      toast.success(
        `Weights saved! Final fee computed: $${res.data.finalFee?.toFixed(2)}.`
      );
    } catch (err) {
      toast.error(
        err instanceof ApiClientError
          ? err.message
          : 'Unable to record collection weights.'
      );
    } finally {
      setSavingCollection(false);
    }
  };

  const handleSaveRecycling = async () => {
    if (!request) return;

    const payloadItems = [];
    for (const item of request.items) {
      const draft = recyclingDraft[item._id];
      const rec = Number.parseFloat(draft?.recyclable ?? '0');
      const nonRec = Number.parseFloat(draft?.nonRecyclable ?? '0');
      const actual = item.actualWeightKg ?? 0;

      if (!Number.isFinite(rec) || rec < 0 || !Number.isFinite(nonRec) || nonRec < 0) {
        toast.error(`Enter valid weights for ${item.categoryNameSnapshot}.`);
        return;
      }

      if (Math.abs(rec + nonRec - actual) >= 0.001) {
        toast.error(
          `Mass balance error for ${item.categoryNameSnapshot}: ${rec} + ${nonRec} must equal ${actual} kg.`
        );
        return;
      }

      payloadItems.push({
        itemId: item._id,
        recyclableWeightKg: rec,
        nonRecyclableWeightKg: nonRec,
        recyclingCenterId: draft?.centerId || null,
        processingNotes: draft?.notes?.trim() ?? '',
      });
    }

    setSavingRecycling(true);
    try {
      const res = await operatorApi.recordRecycling(request._id, {
        items: payloadItems,
      });
      setRequest(res.data);
      hydrateForms(res.data, centers);
      toast.success('Sorting & recycling records saved.');
    } catch (err) {
      toast.error(
        err instanceof ApiClientError
          ? err.message
          : 'Unable to save recycling records.'
      );
    } finally {
      setSavingRecycling(false);
    }
  };

  const handleComplete = async () => {
    if (!request) return;
    setCompleting(true);
    try {
      const res = await operatorApi.completeRequest(request._id);
      setRequest(res.data);
      toast.success(`Request ${request.requestNumber} marked COMPLETED!`);
    } catch (err) {
      toast.error(
        err instanceof ApiClientError
          ? err.message
          : 'Unable to complete request.'
      );
    } finally {
      setCompleting(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-5 animate-pulse">
        <div className="h-28 rounded-[3px] bg-white border border-line" />
        <div className="h-64 rounded-[3px] bg-white border border-line" />
      </div>
    );
  }

  if (error || !request) {
    return (
      <div className="rounded-[3px] border border-red-200 bg-red-50 p-8 text-center space-y-4">
        <AlertCircle className="mx-auto h-8 w-8 text-red-600" />
        <p className="text-sm font-bold text-red-800">{error}</p>
        <Link href="/operator/requests" className="nw-btn-glass !min-h-[40px]">
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Assigned Pickups</span>
        </Link>
      </div>
    );
  }

  const customer =
    request.customerId && typeof request.customerId === 'object'
      ? (request.customerId as UserProfile)
      : null;
  const area =
    request.areaId && typeof request.areaId === 'object'
      ? (request.areaId as ServiceArea)
      : null;

  const canSchedule =
    request.status === 'APPROVED' || request.status === 'SCHEDULED';
  const canCollect = request.status === 'SCHEDULED';
  const canRecycle = request.status === 'PAID';
  const allProcessed = request.items.every(
    (item) => item.processingStatus === 'PROCESSED'
  );

  const previewFinalFee = request.items.reduce((sum, item) => {
    const kg = Number.parseFloat(actualWeights[item._id] ?? '0');
    return sum + (Number.isFinite(kg) ? kg : 0) * item.unitPriceSnapshot;
  }, 0);

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <Link
        href="/operator/requests"
        className="inline-flex items-center gap-1.5 text-xs font-extrabold text-forest hover:text-forest-mid"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        <span>Back to Assigned Pickups</span>
      </Link>

      {/* Summary Card */}
      <div className="rounded-[3px] border border-[#dce8e0] bg-white p-6 sm:p-7 shadow-card-rest flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <p className="font-mono text-xs font-extrabold text-forest-mid">
            {request.requestNumber}
          </p>
          <h2 className="mt-1 text-2xl sm:text-3xl font-extrabold tracking-[-0.03em] text-forest">
            {customer?.name ?? 'Collection Job'}
          </h2>
          <p className="mt-1 text-xs text-ink-muted">
            {request.pickupAddress}
            {area ? ` · ${area.name}, ${area.city}` : ''}
            {customer?.phone ? ` · ${customer.phone}` : ''}
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <RequestStatusBadge status={request.status} />
            <PaymentStatusBadge status={request.paymentStatus} />
          </div>
        </div>

        <div className="text-left md:text-right text-xs space-y-1 shrink-0">
          <p className="text-ink-muted">
            Estimated Fee:{' '}
            <strong className="text-forest">
              ${request.estimatedFee.toFixed(2)}
            </strong>
          </p>
          <p className="text-sm font-extrabold text-forest">
            Final Fee:{' '}
            {request.finalFee !== null
              ? `$${request.finalFee.toFixed(2)}`
              : 'Pending weighing'}
          </p>
        </div>
      </div>

      {/* Step A: Schedule Pickup */}
      {canSchedule && (
        <section className="rounded-[3px] border border-[#dce8e0] bg-white p-6 shadow-card-rest space-y-4">
          <div className="flex items-center gap-2">
            <CalendarClock className="h-5 w-5 text-forest-mid" />
            <h3 className="text-lg font-extrabold text-forest">
              Confirm Pickup Schedule
            </h3>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-2xl">
            <div>
              <label className="block text-[11px] font-extrabold uppercase tracking-[0.12em] text-forest mb-1.5">
                Scheduled Date *
              </label>
              <input
                type="date"
                value={scheduledDate}
                onChange={(e) => setScheduledDate(e.target.value)}
                className="nw-input"
              />
            </div>
            <div>
              <label className="block text-[11px] font-extrabold uppercase tracking-[0.12em] text-forest mb-1.5">
                Confirmed Time Slot *
              </label>
              <select
                value={scheduledTimeSlot}
                onChange={(e) => setScheduledTimeSlot(e.target.value)}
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
          <button
            type="button"
            disabled={savingSchedule || !scheduledDate}
            onClick={() => void handleSchedule()}
            className="nw-btn-green !min-h-[42px] !px-5 !text-xs cursor-pointer disabled:opacity-55"
          >
            {savingSchedule && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            <span>
              {request.status === 'SCHEDULED'
                ? 'Update Schedule'
                : 'Confirm Schedule'}
            </span>
          </button>
        </section>
      )}

      {/* Step B: Record Actual Collection Weights */}
      {canCollect && (
        <section className="rounded-[3px] border border-[#dce8e0] bg-white p-6 shadow-card-rest space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Scale className="h-5 w-5 text-forest-mid" />
              <div>
                <h3 className="text-lg font-extrabold text-forest">
                  Record Actual Collected Weights
                </h3>
                <p className="text-xs text-ink-muted">
                  Unit prices are locked snapshots. Backend computes the final fee
                  and moves the request to AWAITING_PAYMENT.
                </p>
              </div>
            </div>
            <span className="rounded-xs bg-eco-light px-3 py-1.5 text-xs font-extrabold text-forest">
              Est. Final Fee: ${previewFinalFee.toFixed(2)}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {request.items.map((item) => (
              <div
                key={item._id}
                className="rounded-xs border border-[#dce8e0] bg-eco-mist/50 p-4 space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="font-extrabold text-forest text-sm">
                    {item.categoryNameSnapshot}
                  </p>
                  <span className="text-[11px] font-bold text-ink-muted">
                    ${item.unitPriceSnapshot.toFixed(2)}/kg (locked)
                  </span>
                </div>
                <p className="text-xs text-ink-muted">
                  Customer est: {item.estimatedWeightKg} kg
                </p>
                <label className="block text-[10.5px] font-extrabold uppercase tracking-[0.12em] text-forest">
                  Actual Weight (kg) *
                </label>
                <input
                  type="number"
                  step="0.1"
                  min="0.1"
                  value={actualWeights[item._id] ?? ''}
                  onChange={(e) =>
                    setActualWeights((prev) => ({
                      ...prev,
                      [item._id]: e.target.value,
                    }))
                  }
                  className="nw-input"
                />
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] font-extrabold uppercase tracking-[0.12em] text-forest mb-1.5">
                Collection Notes (optional)
              </label>
              <textarea
                rows={3}
                value={collectionNotes}
                onChange={(e) => setCollectionNotes(e.target.value)}
                placeholder="Notes on condition, weighing scale, or handover..."
                className="nw-input py-2.5"
              />
            </div>
            <div className="space-y-2">
              <label className="block text-[11px] font-extrabold uppercase tracking-[0.12em] text-forest">
                Collection Proof Photo (optional)
              </label>
              <label className="inline-flex min-h-[42px] items-center gap-2 rounded-xs border border-dashed border-forest-mid bg-eco-mist px-4 py-2 text-xs font-extrabold text-forest hover:bg-eco-light/60 cursor-pointer">
                {uploadingProof ? (
                  <Loader2 className="h-4 w-4 animate-spin text-forest-mid" />
                ) : (
                  <ImagePlus className="h-4 w-4 text-forest-mid" />
                )}
                <span>{proofImage ? 'Replace Proof Photo' : 'Upload Proof'}</span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(e) => void handleProofUpload(e)}
                  className="sr-only"
                  disabled={uploadingProof}
                />
              </label>
              {proofImage && (
                <img
                  src={proofImage}
                  alt="Proof preview"
                  className="h-24 w-36 rounded-xs object-cover border border-[#cbd8d0]"
                />
              )}
            </div>
          </div>

          <button
            type="button"
            disabled={savingCollection || uploadingProof}
            onClick={() => void handleRecordCollection()}
            className="nw-btn-green !min-h-[44px] !px-6 !text-xs cursor-pointer disabled:opacity-55"
          >
            {savingCollection && <Loader2 className="h-4 w-4 animate-spin" />}
            <span>Submit Collection &amp; Generate Invoice</span>
          </button>
        </section>
      )}

      {/* Step C: Mass-Balanced Recycling & Sorting (Only when PAID) */}
      {canRecycle && (
        <section className="rounded-[3px] border border-[#dce8e0] bg-white p-6 shadow-card-rest space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Recycle className="h-5 w-5 text-forest-mid" />
              <div>
                <h3 className="text-lg font-extrabold text-forest">
                  Waste Sorting &amp; Recycling Allocation
                </h3>
                <p className="text-xs text-ink-muted">
                  Strict mass balance: Recyclable (kg) + Non-Recyclable (kg) must
                  equal Actual Collected Weight (kg).
                </p>
              </div>
            </div>

            {allProcessed && (
              <button
                type="button"
                disabled={completing}
                onClick={() => void handleComplete()}
                className="nw-btn-green !min-h-[42px] !px-5 !text-xs cursor-pointer disabled:opacity-55"
              >
                {completing ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <CheckCircle2 className="h-4 w-4" />
                )}
                <span>Mark Request COMPLETED</span>
              </button>
            )}
          </div>

          <div className="space-y-4">
            {request.items.map((item) => {
              const draft = recyclingDraft[item._id] ?? {
                recyclable: '0',
                nonRecyclable: '0',
                centerId: centers[0]?._id ?? '',
                notes: '',
              };
              const actual = item.actualWeightKg ?? 0;
              const sum =
                (Number.parseFloat(draft.recyclable) || 0) +
                (Number.parseFloat(draft.nonRecyclable) || 0);
              const balanced = Math.abs(sum - actual) < 0.001;

              return (
                <div
                  key={item._id}
                  className="rounded-xs border border-[#dce8e0] bg-eco-mist/40 p-4 sm:p-5 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="font-extrabold text-forest text-sm">
                        {item.categoryNameSnapshot} — Actual: {actual} kg
                      </p>
                      <p
                        className={`text-xs font-bold ${
                          balanced ? 'text-emerald-700' : 'text-red-600'
                        }`}
                      >
                        {balanced
                          ? `Balanced: ${sum.toFixed(2)} / ${actual.toFixed(2)} kg`
                          : `Mismatch: ${sum.toFixed(2)} / ${actual.toFixed(2)} kg`}
                      </p>
                    </div>
                    <ProcessingStatusBadge status={item.processingStatus} />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-[10.5px] font-extrabold uppercase tracking-[0.12em] text-forest mb-1">
                        Recyclable (kg) *
                      </label>
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        value={draft.recyclable}
                        onChange={(e) =>
                          setRecyclingDraft((prev) => ({
                            ...prev,
                            [item._id]: { ...draft, recyclable: e.target.value },
                          }))
                        }
                        className="nw-input !min-h-[42px]"
                      />
                    </div>
                    <div>
                      <label className="block text-[10.5px] font-extrabold uppercase tracking-[0.12em] text-forest mb-1">
                        Non-Recyclable (kg) *
                      </label>
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        value={draft.nonRecyclable}
                        onChange={(e) =>
                          setRecyclingDraft((prev) => ({
                            ...prev,
                            [item._id]: {
                              ...draft,
                              nonRecyclable: e.target.value,
                            },
                          }))
                        }
                        className="nw-input !min-h-[42px]"
                      />
                    </div>
                    <div>
                      <label className="block text-[10.5px] font-extrabold uppercase tracking-[0.12em] text-forest mb-1">
                        Recycling Center
                      </label>
                      <select
                        value={draft.centerId}
                        onChange={(e) =>
                          setRecyclingDraft((prev) => ({
                            ...prev,
                            [item._id]: { ...draft, centerId: e.target.value },
                          }))
                        }
                        className="nw-input !min-h-[42px]"
                      >
                        <option value="">Select facility...</option>
                        {centers.map((c) => (
                          <option key={c._id} value={c._id}>
                            {c.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10.5px] font-extrabold uppercase tracking-[0.12em] text-forest mb-1">
                      Sorting Notes (optional)
                    </label>
                    <input
                      type="text"
                      value={draft.notes}
                      onChange={(e) =>
                        setRecyclingDraft((prev) => ({
                          ...prev,
                          [item._id]: { ...draft, notes: e.target.value },
                        }))
                      }
                      placeholder="Baling batch #, contamination notes..."
                      className="nw-input !min-h-[40px]"
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <button
            type="button"
            disabled={savingRecycling}
            onClick={() => void handleSaveRecycling()}
            className="nw-btn-dark !min-h-[42px] !px-5 !text-xs cursor-pointer disabled:opacity-55"
          >
            {savingRecycling && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            <span>Save Recycling Allocation</span>
          </button>
        </section>
      )}

      {/* Read-Only Items Summary */}
      <section className="rounded-[3px] border border-[#dce8e0] bg-white overflow-hidden shadow-card-rest">
        <div className="px-6 py-4 border-b border-[#e5ece8]">
          <h3 className="text-base font-extrabold text-forest">
            Request Items Summary
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-eco-mist font-extrabold uppercase tracking-[0.1em] text-forest">
              <tr>
                <th className="px-5 py-3">Category</th>
                <th className="px-5 py-3">Locked Rate</th>
                <th className="px-5 py-3">Est / Actual</th>
                <th className="px-5 py-3">Recyclable / Non-Rec</th>
                <th className="px-5 py-3">Processing</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#edf3ef]">
              {request.items.map((item) => (
                <tr key={item._id}>
                  <td className="px-5 py-3.5 font-extrabold text-forest">
                    {item.categoryNameSnapshot}
                  </td>
                  <td className="px-5 py-3.5">
                    ${item.unitPriceSnapshot.toFixed(2)}/kg
                  </td>
                  <td className="px-5 py-3.5">
                    {item.estimatedWeightKg} kg /{' '}
                    <strong>
                      {item.actualWeightKg !== null
                        ? `${item.actualWeightKg} kg`
                        : '—'}
                    </strong>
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
    </div>
  );
}
