'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Calculator,
  CheckCircle2,
  Mail,
  Phone,
  ShieldCheck,
} from 'lucide-react';
import { formatCurrency } from '@/lib/utils';
import { useAuth } from '@/providers/auth-provider';
import { ROLE_REDIRECTS, type ServiceArea, type WasteCategory } from '@/types';

interface CtaSectionProps {
  categories: WasteCategory[];
  areas: ServiceArea[];
}

export function CtaSection({ categories, areas }: CtaSectionProps) {
  const { user } = useAuth();

  const [selectedCatId, setSelectedCatId] = useState('');
  const [selectedAreaId, setSelectedAreaId] = useState('');
  const [weightKg, setWeightKg] = useState(15);

  useEffect(() => {
    if (!selectedCatId && categories[0]) {
      setSelectedCatId(categories[0]._id);
    }
  }, [categories, selectedCatId]);

  useEffect(() => {
    if (!selectedAreaId && areas[0]) {
      setSelectedAreaId(areas[0]._id);
    }
  }, [areas, selectedAreaId]);

  const activeCategory =
    categories.find((c) => c._id === selectedCatId) ?? categories[0];
  const estimatedTotal = activeCategory
    ? weightKg * activeCategory.pricePerKg
    : weightKg * 2.5;

  const buildLaunchHref = () => {
    const params = new URLSearchParams();
    if (activeCategory) params.set('category', activeCategory._id);
    if (selectedAreaId) params.set('area', selectedAreaId);
    const target = `/dashboard/request-pickup${
      params.toString() ? `?${params.toString()}` : ''
    }`;

    if (!user) {
      return `/login?next=${encodeURIComponent(target)}`;
    }
    if (user.role === 'CUSTOMER') {
      return target;
    }
    return ROLE_REDIRECTS[user.role];
  };

  return (
    <section className="bg-white py-24 lg:py-28">
      <div className="nw-container">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="grid grid-cols-1 lg:grid-cols-12 overflow-hidden border border-line shadow-shell"
        >
          {/* Left Deep-Forest CTA Panel with 1px Lime Radial Dot Matrix (donor-self .contact-panel) */}
          <div className="lg:col-span-6 bg-forest nw-dot-matrix p-8 sm:p-12 lg:p-14 text-white flex flex-col justify-between space-y-8">
            <div className="space-y-5">
              <span className="nw-eyebrow nw-eyebrow-light">
                Ready to Start Collecting?
              </span>
              <h2 className="font-extrabold text-[34px] sm:text-[46px] leading-[1.03] tracking-[-0.04em] text-white">
                Turn everyday waste into{' '}
                <span className="text-eco-lime">measurable impact.</span>
              </h2>
              <p className="text-sm sm:text-[15px] leading-relaxed text-white/80 max-w-md">
                Schedule a verified doorstep waste collection in under two
                minutes—or register a free Customer account to track pickups,
                invoices, and certified recycling summaries in one workspace.
              </p>

              <ul className="space-y-2.5 pt-1 text-xs font-semibold text-white/90">
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="h-4 w-4 text-eco-lime shrink-0" />
                  <span>No hidden flat fees — billed strictly on actual collected kg</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="h-4 w-4 text-eco-lime shrink-0" />
                  <span>Free cancellation anytime before collection begins</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="h-4 w-4 text-eco-lime shrink-0" />
                  <span>Full recyclable vs. residual breakdown on completion</span>
                </li>
              </ul>
            </div>

            <div className="space-y-5 pt-4 border-t border-white/15">
              <div className="flex flex-wrap items-center gap-5 text-xs text-white/85">
                <a
                  href="tel:+15550102026"
                  className="inline-flex items-center gap-2.5 hover:text-eco-lime transition-colors"
                >
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-eco-lime">
                    <Phone className="h-4 w-4" />
                  </span>
                  <span className="font-bold">+1 (555) 010-2026</span>
                </a>
                <a
                  href="mailto:operations@nexwaste.com"
                  className="inline-flex items-center gap-2.5 hover:text-eco-lime transition-colors"
                >
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-eco-lime">
                    <Mail className="h-4 w-4" />
                  </span>
                  <span className="font-bold">operations@nexwaste.com</span>
                </a>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <Link href={buildLaunchHref()} className="nw-btn-green">
                  <span>Request Waste Pickup</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                {!user && (
                  <Link href="/register" className="nw-btn-ghost-light">
                    <span>Create Free Account</span>
                  </Link>
                )}
              </div>
            </div>
          </div>

          {/* Right Crisp White Interactive Pickup Launchpad */}
          <div className="lg:col-span-6 bg-white p-8 sm:p-12 lg:p-14 flex flex-col justify-between space-y-6">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.16em] text-forest-mid">
                <Calculator className="h-4 w-4 text-eco-lime" />
                <span>Instant Pickup Estimator</span>
              </div>
              <h3 className="font-extrabold text-2xl sm:text-3xl tracking-[-0.03em] text-forest">
                Preview your collection plan
              </h3>
              <p className="text-xs leading-relaxed text-ink-muted">
                Powered live by active MongoDB waste streams and service zones.
                Select your stream to preview estimated rates and launch your
                request.
              </p>
            </div>

            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10.5px] font-extrabold uppercase tracking-[0.14em] text-forest mb-1.5">
                    Waste Category
                  </label>
                  <select
                    value={selectedCatId}
                    onChange={(e) => setSelectedCatId(e.target.value)}
                    className="nw-input cursor-pointer"
                  >
                    {categories.length > 0 ? (
                      categories.map((cat) => (
                        <option key={cat._id} value={cat._id}>
                          {cat.name} ({formatCurrency(cat.pricePerKg)}/kg)
                        </option>
                      ))
                    ) : (
                      <option value="">Plastic Waste ($2.50/kg)</option>
                    )}
                  </select>
                </div>

                <div>
                  <label className="block text-[10.5px] font-extrabold uppercase tracking-[0.14em] text-forest mb-1.5">
                    Service Zone
                  </label>
                  <select
                    value={selectedAreaId}
                    onChange={(e) => setSelectedAreaId(e.target.value)}
                    className="nw-input cursor-pointer"
                  >
                    {areas.length > 0 ? (
                      areas.map((area) => (
                        <option key={area._id} value={area._id}>
                          {area.name} ({area.city})
                        </option>
                      ))
                    ) : (
                      <option value="">Downtown Core (Metro City)</option>
                    )}
                  </select>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between text-[10.5px] font-extrabold uppercase tracking-[0.14em] text-forest mb-2">
                  <span>Estimated Quantity</span>
                  <span className="font-mono text-xs bg-eco-light text-forest px-2.5 py-0.5">
                    {weightKg} kg
                  </span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={100}
                  step={1}
                  value={weightKg}
                  onChange={(e) => setWeightKg(Number(e.target.value))}
                  className="w-full accent-[#65b741] cursor-pointer"
                />
              </div>

              <div className="rounded-xs border border-line bg-eco-mist p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <p className="text-[10.5px] font-extrabold uppercase tracking-[0.14em] text-ink-muted">
                    Estimated Collection Fee
                  </p>
                  <p className="mt-0.5 font-extrabold text-3xl tracking-tight text-forest">
                    {formatCurrency(estimatedTotal)}
                  </p>
                  <p className="text-[11px] text-ink-muted">
                    Rate snapshot:{' '}
                    {formatCurrency(activeCategory?.pricePerKg ?? 2.5)} / kg
                  </p>
                </div>

                <Link
                  href={buildLaunchHref()}
                  className="nw-btn-dark !min-h-[46px]"
                >
                  <span>Book This Pickup</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>

            <p className="flex items-center gap-2 text-[11px] text-ink-muted">
              <ShieldCheck className="h-4 w-4 text-forest-mid shrink-0" />
              <span>
                Final fee is computed strictly after our field Operator weighs
                your collected waste on site.
              </span>
            </p>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
