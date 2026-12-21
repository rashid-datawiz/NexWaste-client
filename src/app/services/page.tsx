'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Building2,
  Calculator,
  CheckCircle2,
  Factory,
  Home,
  MapPin,
  Recycle,
  Scale,
  Truck,
} from 'lucide-react';
import { PublicShell } from '@/components/layout/public-shell';
import { publicApi } from '@/lib/api';
import { formatCurrency } from '@/lib/utils';
import { useAuth } from '@/providers/auth-provider';
import {
  ROLE_REDIRECTS,
  type RecyclingCenter,
  type ServiceArea,
  type WasteCategory,
} from '@/types';

const SERVICE_CAPABILITIES = [
  {
    eyebrow: 'HOUSEHOLDS & APARTMENTS',
    title: 'Scheduled Doorstep Collection',
    description:
      'Flexible morning and afternoon pickup windows for clean sorted household recyclables with locked per-kilogram rate snapshots.',
    icon: Home,
  },
  {
    eyebrow: 'OFFICES & RETAIL',
    title: 'Commercial Stream Recovery',
    description:
      'High-volume corrugated cardboard, packaging plastics, metals, and retired office electronics weighed on-site by certified operators.',
    icon: Building2,
  },
  {
    eyebrow: 'CALIBRATED DISPATCH',
    title: 'Verified Field Weighing',
    description:
      'Operators confirm pickup schedules, record actual collected kilograms per stream, and upload optional visual collection proofs.',
    icon: Truck,
  },
  {
    eyebrow: 'CERTIFIED MRF SORTING',
    title: 'Audited Material Diversion',
    description:
      'Every collected batch is split into recyclable and residual weights with strict mass-balance verification at certified hubs.',
    icon: Factory,
  },
] as const;

export default function ServicesPage() {
  const { user } = useAuth();
  const [categories, setCategories] = useState<WasteCategory[]>([]);
  const [areas, setAreas] = useState<ServiceArea[]>([]);
  const [centers, setCenters] = useState<RecyclingCenter[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Interactive Live Rate Calculator state
  const [calcCategoryId, setCalcCategoryId] = useState<string>('');
  const [calcWeightKg, setCalcWeightKg] = useState<number>(12);

  useEffect(() => {
    let active = true;
    Promise.all([
      publicApi.getCategories().catch(() => ({ data: [] as WasteCategory[] })),
      publicApi.getAreas().catch(() => ({ data: [] as ServiceArea[] })),
      publicApi
        .getRecyclingCenters()
        .catch(() => ({ data: [] as RecyclingCenter[] })),
    ]).then(([catRes, areaRes, centerRes]) => {
      if (!active) return;
      setCategories(catRes.data);
      setAreas(areaRes.data);
      setCenters(centerRes.data);
      if (catRes.data[0]) {
        setCalcCategoryId(catRes.data[0]._id);
      }
      setIsLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  const getPickupHref = (categoryId?: string) => {
    const target = categoryId
      ? `/dashboard/request-pickup?category=${categoryId}`
      : '/dashboard/request-pickup';
    if (!user) return `/login?next=${encodeURIComponent(target)}`;
    if (user.role === 'CUSTOMER') return target;
    return ROLE_REDIRECTS[user.role];
  };

  const selectedCalcCategory =
    categories.find((c) => c._id === calcCategoryId) ?? categories[0];
  const estimatedFee = selectedCalcCategory
    ? Math.max(0.1, calcWeightKg) * selectedCalcCategory.pricePerKg
    : 0;

  return (
    <PublicShell>
      {/* Page Hero Banner */}
      <section className="relative overflow-hidden bg-canvas-hero border-b border-[#162b49] py-16 lg:py-20">
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(at 15% 20%, rgba(0, 104, 201, 0.16), transparent 55%), radial-gradient(at 85% 70%, rgba(57, 215, 84, 0.1), transparent 55%)',
          }}
        />
        <div className="nw-container relative z-10 flex flex-col lg:flex-row lg:items-end justify-between gap-8">
          <div className="max-w-2xl space-y-4">
            <span className="nw-eyebrow">Waste Management Services</span>
            <h1 className="font-display font-medium text-[44px] sm:text-[58px] leading-[1.04] tracking-[-1.2px] text-ink">
              Precision Collection.{' '}
              <em className="font-normal text-brand-mint">
                Measurable Recovery.
              </em>
            </h1>
            <p className="text-[13.5px] leading-[1.85] text-ink-muted">
              Every collection service on NexWaste is powered directly by our
              live Admin-managed waste streams—ensuring real-time availability,
              transparent per-kilogram rates, and certified sorting.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link href={getPickupHref()} className="nw-btn-green !min-h-[46px]">
              <span>Request Pickup</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link href="/waste-categories" className="nw-btn-glass !min-h-[46px]">
              <span>Compare All Categories</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Core Operational Capabilities */}
      <section className="nw-container py-16 lg:py-20">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {SERVICE_CAPABILITIES.map((cap, idx) => {
            const Icon = cap.icon;
            return (
              <motion.div
                key={cap.title}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: idx * 0.06 }}
                className="nw-card p-6 space-y-3.5"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[9.5px] font-semibold uppercase tracking-[1.6px] text-[#7dd78a]">
                    {cap.eyebrow}
                  </span>
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-[5px] border border-[#27466e] bg-[#0a2140] text-brand-green">
                    <Icon className="h-4 w-4" />
                  </span>
                </div>
                <h2 className="font-display text-[25px] leading-tight text-ink">
                  {cap.title}
                </h2>
                <p className="text-xs leading-[1.8] text-ink-muted">
                  {cap.description}
                </p>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* Dynamic Collection Services Driven by MongoDB WasteCategory Collection */}
      <section className="bg-canvas-band border-y border-[#15253e] py-16 lg:py-20">
        <div className="nw-container space-y-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2">
              <span className="nw-eyebrow">Active Collection Streams</span>
              <h2 className="font-display font-medium text-[34px] sm:text-[44px] leading-[1.08] tracking-[-0.8px] text-ink">
                Available Collection Services
              </h2>
            </div>
            <p className="max-w-md text-xs leading-relaxed text-ink-muted">
              Fetched live from the central WasteCategory catalog. Only active
              streams appear for new customer pickup bookings.
            </p>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  className="h-[380px] rounded-[8px] border border-line-card bg-canvas-card animate-pulse"
                />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {categories.map((cat, idx) => (
                <motion.article
                  key={cat._id}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: idx * 0.05 }}
                  className="nw-card group flex flex-col overflow-hidden"
                >
                  <div className="relative h-52 w-full overflow-hidden">
                    <Image
                      src={cat.image}
                      alt={cat.name}
                      fill
                      sizes="(max-width: 768px) 100vw, 33vw"
                      className="object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    <div
                      className="absolute inset-0"
                      style={{
                        background:
                          'linear-gradient(180deg, rgba(4,14,29,0.2) 0%, rgba(7,20,41,0.92) 100%)',
                      }}
                    />
                    <span className="absolute top-3.5 left-3.5 inline-flex items-center gap-1.5 rounded-[5px] border border-[#4788c8]/40 bg-[#063773]/85 px-2.5 py-1 text-[9.5px] font-mono uppercase tracking-[1.3px] text-ink backdrop-blur-md">
                      <Recycle className="h-3 w-3 text-brand-mintSoft" />
                      SERVICE {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span className="absolute top-3.5 right-3.5 rounded-[5px] border border-brand-green/40 bg-[#092e1f]/90 px-2.5 py-1 font-mono text-xs font-semibold text-brand-mintSoft">
                      {formatCurrency(cat.pricePerKg)} / kg
                    </span>
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-6 space-y-5">
                    <div className="space-y-2.5">
                      <h3 className="font-display text-[28px] leading-tight text-ink">
                        {cat.name} Collection
                      </h3>
                      <p className="text-[13px] leading-[1.75] text-ink-muted">
                        {cat.description}
                      </p>

                      {cat.acceptedExamples.length > 0 && (
                        <ul className="pt-2 space-y-1.5">
                          {cat.acceptedExamples.slice(0, 3).map((ex) => (
                            <li
                              key={ex}
                              className="flex items-center gap-2 text-xs text-ink-body"
                            >
                              <CheckCircle2 className="h-3.5 w-3.5 text-brand-green shrink-0" />
                              <span>{ex}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>

                    <div className="pt-4 border-t border-[#1c2f4a] flex items-center justify-between gap-3">
                      <span className="inline-flex items-center gap-1.5 text-[11px] text-ink-muted">
                        <Scale className="h-3.5 w-3.5 text-brand-green" />
                        Weighed on pickup
                      </span>
                      <Link
                        href={getPickupHref(cat._id)}
                        className="nw-btn-green !min-h-[38px] !px-4 !py-2 !text-xs"
                      >
                        <span>Request Pickup</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </div>
                </motion.article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Interactive Fee Estimator & Active Service Areas */}
      <section className="nw-container py-16 lg:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Live Rate Estimator */}
          <div
            className="lg:col-span-6 rounded-xl border border-[#243e63] p-7 sm:p-8 flex flex-col justify-between space-y-6"
            style={{
              background: 'linear-gradient(135deg, #0d2a4e 0%, #081a32 100%)',
            }}
          >
            <div className="space-y-2">
              <span className="nw-eyebrow">Transparent Pricing Preview</span>
              <h3 className="font-display text-3xl text-ink flex items-center gap-2.5">
                <Calculator className="h-6 w-6 text-brand-green" />
                Estimate Your Collection Fee
              </h3>
              <p className="text-xs leading-relaxed text-ink-muted">
                Uses live per-kilogram pricing from MongoDB. Your actual invoice
                is computed strictly after the Operator weighs your waste.
              </p>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-[10px] font-semibold uppercase tracking-[1.5px] text-[#c0c8d2] mb-1.5">
                  Select Waste Category
                </label>
                <select
                  value={calcCategoryId}
                  onChange={(e) => setCalcCategoryId(e.target.value)}
                  className="nw-input cursor-pointer"
                >
                  {categories.map((cat) => (
                    <option key={cat._id} value={cat._id} className="bg-[#08162b]">
                      {cat.name} ({formatCurrency(cat.pricePerKg)} / kg)
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <div className="flex items-center justify-between text-[10px] font-semibold uppercase tracking-[1.5px] text-[#c0c8d2] mb-1.5">
                  <span>Estimated Weight (kg)</span>
                  <span className="font-mono text-brand-mintSoft text-xs">
                    {calcWeightKg} kg
                  </span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={100}
                  step={1}
                  value={calcWeightKg}
                  onChange={(e) => setCalcWeightKg(Number(e.target.value))}
                  className="w-full accent-[#39d754] cursor-pointer"
                />
              </div>

              <div className="rounded-lg border border-[#24456c] bg-[#061427] p-4 flex items-center justify-between">
                <div>
                  <p className="text-[10px] uppercase tracking-[1.5px] text-ink-muted">
                    Estimated Collection Fee
                  </p>
                  <p className="font-display text-3xl text-brand-mint">
                    {formatCurrency(estimatedFee)}
                  </p>
                </div>
                <Link
                  href={getPickupHref(selectedCalcCategory?._id)}
                  className="nw-btn-green !min-h-[42px]"
                >
                  <span>Book This Pickup</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </div>

          {/* Active Service Areas & Certified Recycling Hubs */}
          <div className="lg:col-span-6 nw-card p-7 sm:p-8 flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <div>
                <span className="nw-eyebrow">Active Coverage Zones</span>
                <h3 className="mt-1 font-display text-3xl text-ink">
                  Where We Currently Collect
                </h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {areas.map((area) => (
                  <div
                    key={area._id}
                    className="rounded-md border border-[#1c3252] bg-[#061326] p-3.5 space-y-1"
                  >
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-ink">
                      <MapPin className="h-3.5 w-3.5 text-brand-green shrink-0" />
                      <span>{area.name}</span>
                    </div>
                    <p className="text-[10.5px] uppercase tracking-[1.3px] text-brand-mintSoft">
                      {area.city}
                    </p>
                    {area.description && (
                      <p className="text-[11.5px] text-ink-muted line-clamp-2">
                        {area.description}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {centers.length > 0 && (
              <div className="pt-4 border-t border-[#1b2f4b] space-y-2">
                <p className="text-[10px] font-semibold uppercase tracking-[1.5px] text-ink-muted">
                  Partner Sorting &amp; Recovery Hubs ({centers.length})
                </p>
                <div className="flex flex-wrap gap-2">
                  {centers.map((c) => (
                    <span
                      key={c._id}
                      className="rounded border border-[#223c5e] bg-[#091c36] px-2.5 py-1 text-[11px] text-ink-body"
                    >
                      {c.name}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
