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
    eyebrow: 'HOUSEHOLDS & ESTATES',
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
      {/* Forest Editorial Header */}
      <section className="bg-forest nw-dot-matrix text-white py-20 lg:py-24">
        <div className="nw-container flex flex-col lg:flex-row lg:items-end justify-between gap-8">
          <div className="max-w-2xl space-y-4">
            <span className="nw-eyebrow nw-eyebrow-light">
              Waste Management Services
            </span>
            <h1 className="font-extrabold text-[42px] sm:text-[60px] leading-[1.01] tracking-[-0.05em] text-white">
              Precision collection.{' '}
              <span className="text-eco-lime">Measurable recovery.</span>
            </h1>
            <p className="text-base leading-relaxed text-white/80">
              Every collection service on NexWaste is powered directly by our
              live Admin-managed waste streams—ensuring real-time availability,
              transparent per-kilogram rates, and certified sorting.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link href={getPickupHref()} className="nw-btn-green">
              <span>Request Pickup</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link href="/waste-categories" className="nw-btn-ghost-light">
              <span>Compare All Categories</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Core Operational Capabilities */}
      <section className="bg-white py-20 lg:py-24">
        <div className="nw-container grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {SERVICE_CAPABILITIES.map((cap, idx) => {
            const Icon = cap.icon;
            return (
              <motion.div
                key={cap.title}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: idx * 0.06 }}
                className="nw-card group p-7 space-y-4"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-extrabold uppercase tracking-[0.15em] text-forest-mid">
                    {cap.eyebrow}
                  </span>
                  <span className="inline-flex h-11 w-11 items-center justify-center bg-eco-light text-forest transition-all duration-300 group-hover:bg-forest group-hover:text-eco-lime">
                    <Icon className="h-5 w-5" />
                  </span>
                </div>
                <h2 className="font-extrabold text-xl tracking-[-0.02em] text-forest">
                  {cap.title}
                </h2>
                <p className="text-xs leading-relaxed text-ink-muted">
                  {cap.description}
                </p>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* Dynamic Collection Services Driven by MongoDB WasteCategory Collection */}
      <section className="bg-eco-mist border-y border-line py-20 lg:py-24">
        <div className="nw-container space-y-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2.5">
              <span className="nw-eyebrow">Active Collection Streams</span>
              <h2 className="font-extrabold text-[34px] sm:text-[46px] leading-[1.05] tracking-[-0.04em] text-forest">
                Available collection <span className="text-eco-lime">services.</span>
              </h2>
            </div>
            <p className="max-w-md text-xs leading-relaxed text-ink-muted">
              Fetched live from the central WasteCategory catalog. Only active
              streams appear for new customer pickup bookings.
            </p>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  className="h-[410px] bg-white border border-line animate-pulse"
                />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
              {categories.map((cat, idx) => (
                <motion.article
                  key={cat._id}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: idx * 0.05 }}
                  className="nw-card group flex flex-col overflow-hidden"
                >
                  <div className="relative h-52 w-full overflow-hidden bg-forest-deep">
                    <Image
                      src={cat.image}
                      alt={cat.name}
                      fill
                      sizes="(max-width: 768px) 100vw, 33vw"
                      className="object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-black/10" />
                    <span className="absolute top-3.5 left-3.5 inline-flex items-center gap-1.5 rounded-xs bg-white/95 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-[0.12em] text-forest">
                      <Recycle className="h-3 w-3 text-forest-mid" />
                      Service {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span className="absolute bottom-3.5 left-3.5 rounded-xs bg-forest px-3 py-1 font-mono text-xs font-extrabold text-eco-lime">
                      {formatCurrency(cat.pricePerKg)} / kg
                    </span>
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-7 space-y-5">
                    <div className="space-y-3">
                      <h3 className="font-extrabold text-[22px] tracking-[-0.02em] text-forest">
                        {cat.name} Collection
                      </h3>
                      <p className="text-sm leading-relaxed text-ink-muted">
                        {cat.description}
                      </p>

                      {cat.acceptedExamples.length > 0 && (
                        <ul className="pt-1 space-y-1.5">
                          {cat.acceptedExamples.slice(0, 3).map((ex) => (
                            <li
                              key={ex}
                              className="flex items-center gap-2 text-xs font-semibold text-ink-body"
                            >
                              <CheckCircle2 className="h-4 w-4 text-forest-mid shrink-0" />
                              <span>{ex}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>

                    <div className="pt-4 border-t border-line-card flex items-center justify-between gap-3">
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-muted">
                        <Scale className="h-3.5 w-3.5 text-forest-mid" />
                        Weighed on pickup
                      </span>
                      <Link
                        href={getPickupHref(cat._id)}
                        className="nw-btn-dark !min-h-[40px] !px-4 !py-2 !text-xs"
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

      {/* Interactive Fee Estimator & Active Coverage Zones */}
      <section className="bg-white py-20 lg:py-24">
        <div className="nw-container grid grid-cols-1 lg:grid-cols-12 overflow-hidden border border-line shadow-shell">
          <div className="lg:col-span-6 bg-forest nw-dot-matrix p-8 sm:p-11 text-white flex flex-col justify-between space-y-6">
            <div className="space-y-2.5">
              <span className="nw-eyebrow nw-eyebrow-light">
                Transparent Pricing Preview
              </span>
              <h3 className="text-3xl font-extrabold tracking-tight flex items-center gap-2.5">
                <Calculator className="h-6 w-6 text-eco-lime" />
                Estimate Collection Fee
              </h3>
              <p className="text-xs leading-relaxed text-white/80">
                Uses live per-kilogram pricing from MongoDB. Your actual invoice
                is computed strictly after the Operator weighs your waste.
              </p>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-[10.5px] font-extrabold uppercase tracking-[0.14em] text-white/85 mb-1.5">
                  Select Waste Category
                </label>
                <select
                  value={calcCategoryId}
                  onChange={(e) => setCalcCategoryId(e.target.value)}
                  className="nw-input cursor-pointer"
                >
                  {categories.map((cat) => (
                    <option key={cat._id} value={cat._id}>
                      {cat.name} ({formatCurrency(cat.pricePerKg)} / kg)
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <div className="flex items-center justify-between text-[10.5px] font-extrabold uppercase tracking-[0.14em] text-white/85 mb-2">
                  <span>Estimated Weight (kg)</span>
                  <span className="font-mono text-xs bg-eco-lime text-forest-deep px-2.5 py-0.5">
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
                  className="w-full accent-[#65b741] cursor-pointer"
                />
              </div>

              <div className="rounded-xs border border-white/20 bg-white/10 p-5 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="text-[10.5px] font-extrabold uppercase tracking-[0.14em] text-white/75">
                    Estimated Collection Fee
                  </p>
                  <p className="text-3xl font-extrabold text-eco-lime">
                    {formatCurrency(estimatedFee)}
                  </p>
                </div>
                <Link
                  href={getPickupHref(selectedCalcCategory?._id)}
                  className="nw-btn-green !min-h-[44px]"
                >
                  <span>Book This Pickup</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 bg-white p-8 sm:p-11 flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <div>
                <span className="nw-eyebrow">Active Coverage Zones</span>
                <h3 className="mt-2 text-3xl font-extrabold tracking-tight text-forest">
                  Where we currently collect
                </h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {areas.map((area) => (
                  <div
                    key={area._id}
                    className="rounded-xs border border-line bg-eco-mist p-4 space-y-1"
                  >
                    <div className="flex items-center gap-1.5 text-sm font-extrabold text-forest">
                      <MapPin className="h-4 w-4 text-forest-mid shrink-0" />
                      <span>{area.name}</span>
                    </div>
                    <p className="text-[10.5px] font-extrabold uppercase tracking-[0.14em] text-forest-mid">
                      {area.city}
                    </p>
                    {area.description && (
                      <p className="text-xs text-ink-muted line-clamp-2">
                        {area.description}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {centers.length > 0 && (
              <div className="pt-4 border-t border-line-card space-y-2.5">
                <p className="text-[10.5px] font-extrabold uppercase tracking-[0.14em] text-forest">
                  Partner Sorting &amp; Recovery Hubs ({centers.length})
                </p>
                <div className="flex flex-wrap gap-2">
                  {centers.map((c) => (
                    <span
                      key={c._id}
                      className="rounded-xs bg-eco-light px-3 py-1 text-xs font-bold text-forest"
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
