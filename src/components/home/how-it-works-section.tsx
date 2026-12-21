'use client';

import { motion } from 'framer-motion';
import {
  ClipboardList,
  CreditCard,
  Recycle,
  ShieldCheck,
  Truck,
} from 'lucide-react';

const WORKFLOW_STEPS = [
  {
    num: '01',
    title: 'Submit Collection Request',
    detail: 'Select active categories, enter estimated kg & preferred pickup window.',
    icon: ClipboardList,
  },
  {
    num: '02',
    title: 'Admin Approves & Assigns',
    detail: 'Platform Admin reviews coverage & dispatches an active field Operator.',
    icon: ShieldCheck,
  },
  {
    num: '03',
    title: 'Operator Collects Waste',
    detail: 'Operator confirms schedule, weighs actual kg & uploads proof.',
    icon: Truck,
  },
  {
    num: '04',
    title: 'Pay Verified Fee',
    detail: 'Backend calculates exact fee from actual weight; pay via Stripe.',
    icon: CreditCard,
  },
  {
    num: '05',
    title: 'Sorted & Recycled',
    detail: 'Waste is split into recyclable & residual streams at certified hubs.',
    icon: Recycle,
  },
] as const;

export function HowItWorksSection() {
  return (
    <section className="bg-white py-24 lg:py-28 border-y border-line-card">
      <div className="nw-container space-y-12">
        {/* Split Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <span className="nw-eyebrow">Connected By Design · How It Works</span>
            <h2 className="font-extrabold text-[36px] sm:text-[50px] leading-[1.04] tracking-[-0.045em] text-forest">
              From first request to{' '}
              <span className="text-eco-lime">certified recovery.</span>
            </h2>
          </div>

          <p className="max-w-md text-sm leading-relaxed text-ink-muted">
            Nothing falls through the cracks. Every pickup travels through a
            5-stage state-verified pipeline with instant in-app notifications.
          </p>
        </div>

        {/* Animated Truck & Progress Track Banner (donor-self .service-journey) */}
        <div className="rounded-sm bg-forest p-6 sm:p-8 text-white shadow-shell overflow-hidden">
          <div className="relative py-4">
            <div className="h-[2px] w-full bg-white/20" />
            <div className="absolute top-1/2 -translate-y-1/2 animate-truck-glide">
              <span className="inline-flex h-10 w-10 -translate-x-1/2 items-center justify-center rounded-full bg-eco-lime text-forest-deep shadow-lime-btn">
                <Truck className="h-5 w-5" />
              </span>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-3 gap-4 text-center sm:text-left">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-eco-lime">
                01 · Collect
              </p>
              <p className="hidden sm:block text-xs text-white/75 mt-0.5">
                On schedule, weighed accurately at your doorstep
              </p>
            </div>
            <div className="sm:text-center">
              <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-eco-lime">
                02 · Verify &amp; Settle
              </p>
              <p className="hidden sm:block text-xs text-white/75 mt-0.5">
                Locked snapshot rates &amp; cryptographic Stripe receipts
              </p>
            </div>
            <div className="sm:text-right">
              <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-eco-lime">
                03 · Sort &amp; Recover
              </p>
              <p className="hidden sm:block text-xs text-white/75 mt-0.5">
                Mass-balance audited diversion at certified MRF plants
              </p>
            </div>
          </div>
        </div>

        {/* 5-Stage Detailed Step Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
          {WORKFLOW_STEPS.map((step, index) => {
            const Icon = step.icon;
            return (
              <motion.div
                key={step.num}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: index * 0.07 }}
                className="nw-card group p-6 flex flex-col justify-between space-y-5"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex h-11 w-11 items-center justify-center bg-eco-light text-forest transition-all duration-300 group-hover:bg-forest group-hover:text-eco-lime">
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="font-extrabold text-2xl text-forest/15 group-hover:text-eco-lime transition-colors">
                      {step.num}
                    </span>
                  </div>

                  <h3 className="font-extrabold text-[17.5px] leading-snug tracking-[-0.02em] text-forest">
                    {step.title}
                  </h3>
                  <p className="text-xs leading-relaxed text-ink-muted">
                    {step.detail}
                  </p>
                </div>

                <span className="text-[10px] font-extrabold uppercase tracking-[0.15em] text-forest-mid">
                  Stage {step.num}
                </span>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
