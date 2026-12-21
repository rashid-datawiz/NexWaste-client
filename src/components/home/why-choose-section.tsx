'use client';

import { motion } from 'framer-motion';
import {
  BadgeCheck,
  FileCheck2,
  LockKeyhole,
  RefreshCw,
  Scale,
  ShieldCheck,
  Wifi,
} from 'lucide-react';

const BENEFITS = [
  {
    eyebrow: 'PRICE INTEGRITY',
    title: 'Locked Unit-Price Snapshots',
    description:
      'Every request locks the per-kilogram category rate at submission time. Even if catalog pricing changes later, your scheduled order stays protected.',
    icon: LockKeyhole,
  },
  {
    eyebrow: 'CALIBRATED BILLING',
    title: 'Pay Strictly for Actual Weight',
    description:
      'Initial estimates are for route planning only. Your final fee is computed on the backend from actual collected kilograms—never arbitrary operator edits.',
    icon: Scale,
  },
  {
    eyebrow: 'CRYPTOGRAPHIC PAYMENTS',
    title: 'Verified Stripe Checkout',
    description:
      'Payments are confirmed exclusively through signed server-to-server webhooks with strict idempotency—eliminating duplicate charges.',
    icon: ShieldCheck,
  },
  {
    eyebrow: 'CLOSED-LOOP PROOF',
    title: 'Audited Material Recovery',
    description:
      'Operators log recyclable versus non-recyclable weights enforced by exact mass-balance validation before any request can be marked completed.',
    icon: BadgeCheck,
  },
] as const;

const GOVERNANCE_PILLARS = [
  {
    title: 'Human-Verified Collections',
    quote: 'Technology dispatches. Certified operators confirm on site.',
    icon: FileCheck2,
  },
  {
    title: 'Strict Ownership Boundaries',
    quote: 'Customers and operators access only their own verified records.',
    icon: LockKeyhole,
  },
  {
    title: 'Idempotent Ledger Integrity',
    quote: 'Every status transition and transaction is audit-consistent.',
    icon: RefreshCw,
  },
] as const;

export function WhyChooseSection() {
  return (
    <div className="space-y-0">
      {/* Main Why Choose Us Grid */}
      <section className="nw-container py-20 lg:py-24">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
          <div className="space-y-2.5 max-w-2xl">
            <span className="nw-eyebrow">Why Choose NexWaste</span>
            <h2 className="font-display font-medium text-[36px] sm:text-[46px] leading-[1.08] tracking-[-0.9px] text-ink">
              Engineered for Fairness.{' '}
              <em className="font-normal text-[#c8cfd8]">
                Built for Accountability.
              </em>
            </h2>
          </div>

          <p className="max-w-md text-[12.5px] leading-[1.85] text-ink-muted">
            Conventional waste pickups rely on guesswork and opaque flat fees.
            NexWaste replaces uncertainty with measured weights, locked rates,
            and verifiable recycling outcomes.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {BENEFITS.map((item, idx) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: idx * 0.07 }}
                className="nw-card p-6 flex flex-col justify-between space-y-5"
              >
                <div className="space-y-3.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[9.5px] font-semibold uppercase tracking-[1.6px] text-[#7dd78a]">
                      {item.eyebrow}
                    </span>
                    <span className="inline-flex h-9 w-9 items-center justify-center rounded-[5px] border border-[#25446b] bg-[#0a2140] text-brand-green">
                      <Icon className="h-4 w-4" />
                    </span>
                  </div>
                  <h3 className="font-display font-medium text-[25px] leading-[1.12] text-ink">
                    {item.title}
                  </h3>
                  <p className="text-xs leading-[1.8] text-ink-muted">
                    {item.description}
                  </p>
                </div>

                <div className="pt-3 border-t border-[#182c48] flex items-center justify-between text-[10px] uppercase tracking-[1.4px] text-[#6d87a8]">
                  <span>Server-Enforced</span>
                  <span className="text-brand-mintSoft">Active ✓</span>
                </div>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* Full-Bleed Reliability Band (Figma .offline-band) */}
      <section
        className="border-y border-[#235382] py-9"
        style={{
          background: 'linear-gradient(110deg, #092c55 0%, #081c36 100%)',
        }}
      >
        <div className="nw-container flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-brand-green/40 bg-[#0b2a3e] text-brand-green">
              <Wifi className="h-4 w-4" />
            </span>
            <span className="h-px w-5 bg-brand-green/50" />
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-brand-green/40 bg-[#0b2a3e] text-brand-green">
              <RefreshCw className="h-4 w-4" />
            </span>
            <span className="h-px w-5 bg-brand-green/50" />
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-brand-green/40 bg-[#0b2a3e] text-brand-green">
              <ShieldCheck className="h-4 w-4" />
            </span>
          </div>

          <div className="flex-1 max-w-2xl">
            <p className="text-[9.5px] font-semibold uppercase tracking-[1.7px] text-brand-green">
              Idempotent · Always Verifiable
            </p>
            <h3 className="mt-1 font-display text-[28px] leading-[1.12] text-ink">
              Zero duplicate bills. Zero unverified weight edits.
            </h3>
            <p className="mt-1 text-xs text-ink-body">
              Every payment session, webhook signature, and recycling split is
              validated server-side before updating your permanent ledger.
            </p>
          </div>

          <div className="hidden xl:block text-right">
            <span className="rounded border border-[#356396] bg-[#071c36]/70 px-3 py-1.5 text-[9.5px] font-semibold uppercase tracking-[1.6px] text-[#b4c8e0]">
              Built for Real-World Operations
            </span>
          </div>
        </div>
      </section>

      {/* 3-Column Trust & Governance Cards (Figma .trust-cards) */}
      <section className="nw-container pt-9 pb-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {GOVERNANCE_PILLARS.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <div
                key={pillar.title}
                className="rounded-[6px] border border-[#182b48] bg-canvas-cardSm p-5 flex items-start gap-3.5"
              >
                <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded border border-[#25446b] bg-[#0a1e3a] text-brand-green mt-0.5">
                  <Icon className="h-4 w-4" />
                </span>
                <div>
                  <h4 className="text-xs font-semibold text-ink-body">
                    {pillar.title}
                  </h4>
                  <p className="mt-1 font-display italic text-[17px] text-ink-muted">
                    “{pillar.quote}”
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
