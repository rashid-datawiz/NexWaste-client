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
    detail: 'Select waste categories, enter estimated kg & preferred time slot.',
    icon: ClipboardList,
  },
  {
    num: '02',
    title: 'Admin Approves Request',
    detail: 'Platform Admin reviews coverage & assigns an active field Operator.',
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
    title: 'Pay Collection Fee',
    detail: 'Backend calculates exact fee; pay securely via Stripe Checkout.',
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
    <section className="bg-canvas-band border-y border-[#15253e] py-16 lg:py-20">
      <div className="nw-container space-y-12">
        {/* Split Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-2.5 max-w-xl">
            <span className="nw-eyebrow">Connected By Design · How It Works</span>
            <h2 className="font-display font-medium text-[34px] sm:text-[43px] leading-[1.08] tracking-[-0.9px] text-ink">
              From first request to{' '}
              <em className="font-normal text-[#c8cfd8]">
                certified recycling.
              </em>
            </h2>
          </div>

          <p className="max-w-md text-[12.5px] leading-[1.85] text-ink-muted">
            Nothing falls through the cracks. Every pickup moves through a
            transparent, state-verified 5-stage pipeline with automatic in-app
            notifications at every milestone.
          </p>
        </div>

        {/* 5-Step Connected Pipeline Row (Figma .workflow-row) */}
        <div className="relative pt-4">
          {/* Desktop Connecting Gradient Line */}
          <div
            aria-hidden="true"
            className="hidden lg:block absolute top-[39px] left-[7%] right-[7%] h-px"
            style={{
              background:
                'linear-gradient(90deg, #315c87 0%, #39d754 50%, #315c87 100%)',
              opacity: 0.55,
            }}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
            {WORKFLOW_STEPS.map((step, index) => {
              const Icon = step.icon;
              return (
                <motion.div
                  key={step.num}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: index * 0.08 }}
                  className="relative flex flex-col rounded-[7px] border border-[#192f4d] bg-[#07162b]/90 p-5 hover:border-brand-green/70 transition-colors"
                >
                  <div className="flex items-center justify-between mb-4">
                    <div className="relative inline-flex h-11 w-12 items-center justify-center rounded-[6px] border border-line-bright bg-[#0c294b] text-brand-mintSoft">
                      <Icon className="h-5 w-5" />
                      <span className="absolute -bottom-2 -right-2 rounded border border-brand-green/40 bg-[#0c3424] px-1.5 py-0.5 font-mono text-[9.5px] font-semibold text-brand-mintSoft">
                        {step.num}
                      </span>
                    </div>
                    <span className="text-[9.5px] uppercase tracking-[1.5px] text-[#6d86a6]">
                      Stage {step.num}
                    </span>
                  </div>

                  <h3 className="font-display font-medium text-[22px] leading-[1.15] text-ink mb-2">
                    {step.title}
                  </h3>
                  <p className="text-xs leading-[1.7] text-ink-muted">
                    {step.detail}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
