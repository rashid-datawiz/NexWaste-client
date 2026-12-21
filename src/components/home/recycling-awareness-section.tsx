'use client';

import Image from 'next/image';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowRight, Leaf, Sparkles } from 'lucide-react';

const MATERIAL_IMPACTS = [
  {
    material: 'Aluminum & Metals',
    energySaved: 95,
    fact: 'Recycling aluminum saves 95% of the energy required to smelt virgin bauxite ore.',
  },
  {
    material: 'Glass Containers',
    energySaved: 100,
    fact: 'Clean color-sorted glass is 100% infinitely recyclable without any loss in purity.',
  },
  {
    material: 'Clean PET & HDPE Plastics',
    energySaved: 72,
    fact: 'Rinsed rigid plastics become food-grade pellets instead of century-long microplastics.',
  },
  {
    material: 'Corrugated Paper & Fiber',
    energySaved: 64,
    fact: 'Keeping cardboard dry preserves long cellulose fibers for up to 7 pulping cycles.',
  },
] as const;

export function RecyclingAwarenessSection() {
  return (
    <section className="nw-container py-20 lg:py-24 space-y-12">
      {/* Section Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="space-y-2.5 max-w-2xl">
          <span className="nw-eyebrow">Recycling Awareness</span>
          <h2 className="font-display font-medium text-[36px] sm:text-[46px] leading-[1.08] tracking-[-0.9px] text-ink">
            Why Source Sorting{' '}
            <em className="font-normal text-brand-mint">
              Changes Everything.
            </em>
          </h2>
        </div>

        <p className="max-w-md text-[13px] leading-[1.85] text-ink-muted">
          Up to 25% of single-bin municipal recycling ends up in landfills due
          to food, liquid, and battery contamination. Clean dry separation at
          home keeps high-value materials in productive circulation.
        </p>
      </div>

      {/* Full-Frame 16:9 Architectural Showcase for recycle-awareness.jpg (Zero Clipped Typography) */}
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        className="group relative w-full aspect-[16/9] rounded-[8px] border border-[#223756] bg-canvas-hero overflow-hidden shadow-shell"
      >
        <Image
          src="/recycle-awareness.jpg"
          alt="Cleaner starts at home — A better place to live, a simpler way to care"
          fill
          sizes="(max-width: 1440px) 100vw, 1380px"
          className="object-cover object-center transition-transform duration-1000 ease-out group-hover:scale-[1.015]"
        />

        {/* Top-Right Non-Intrusive Telemetry Badge (leaves bottom-left artwork typography 100% clear) */}
        <div className="absolute top-4 right-4 z-10 hidden sm:inline-flex items-center gap-2 rounded-[5px] border border-brand-green/40 bg-[#06152c]/85 px-3 py-1.5 text-[10px] font-mono uppercase tracking-[1.4px] text-brand-mintSoft backdrop-blur-md">
          <Leaf className="h-3.5 w-3.5 text-brand-green" />
          <span>0.1 KG Mass-Balance Verified</span>
        </div>
      </motion.div>

      {/* 2x2 Animated Material Recovery & Energy Savings Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {MATERIAL_IMPACTS.map((item, idx) => (
          <motion.div
            key={item.material}
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4, delay: idx * 0.06 }}
            className="nw-card p-5 space-y-2.5"
          >
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-ink">{item.material}</span>
              <span className="font-mono text-brand-mintSoft">
                {item.energySaved}%{' '}
                {item.energySaved === 100 ? 'Circular Purity' : 'Energy Saved'}
              </span>
            </div>
            <div className="h-1.5 w-full rounded-full bg-[#0e2442] overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                whileInView={{ width: `${item.energySaved}%` }}
                viewport={{ once: true }}
                transition={{ duration: 0.75, delay: idx * 0.08 }}
                className="h-full rounded-full bg-gradient-to-r from-brand-blue to-brand-green"
              />
            </div>
            <p className="text-xs leading-relaxed text-ink-muted">{item.fact}</p>
          </motion.div>
        ))}
      </div>

      {/* Bottom Action & AI Guidance Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-[#162b48]">
        <div className="inline-flex items-center gap-2 text-xs text-ink-muted">
          <Sparkles className="h-3.5 w-3.5 text-brand-green shrink-0" />
          <span>
            Unsure how to prepare an item? Ask our Gemini Recycling Assistant in
            the bottom-right corner.
          </span>
        </div>

        <Link href="/waste-categories" className="nw-btn-glass !min-h-[42px]">
          <span>See All Accepted Examples</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </section>
  );
}
