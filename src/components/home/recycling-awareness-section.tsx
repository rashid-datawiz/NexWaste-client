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
    <section className="bg-eco-mist border-y border-line py-24 lg:py-28">
      <div className="nw-container space-y-12">
        {/* Section Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <span className="nw-eyebrow">Recycling Awareness</span>
            <h2 className="font-extrabold text-[36px] sm:text-[52px] leading-[1.04] tracking-[-0.045em] text-forest">
              Sustainability you can{' '}
              <span className="text-eco-lime">see and measure.</span>
            </h2>
          </div>

          <p className="max-w-md text-sm leading-relaxed text-ink-muted">
            Up to 25% of single-bin municipal recycling ends up in landfills due
            to food and liquid contamination. Clean dry separation at home keeps
            high-value materials in productive circulation.
          </p>
        </div>

        {/* Full-Frame 16:9 Architectural Showcase for recycle-awareness.jpg */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.55 }}
          className="group relative w-full aspect-[16/9] rounded-xs border border-line bg-forest-darker overflow-hidden shadow-shell"
        >
          <Image
            src="/recycle-awareness.jpg"
            alt="Cleaner starts at home — A better place to live, a simpler way to care"
            fill
            sizes="(max-width: 1440px) 100vw, 1280px"
            className="object-cover object-center transition-transform duration-1000 ease-out group-hover:scale-[1.015]"
          />

          <div className="absolute top-4 right-4 z-10 hidden sm:inline-flex items-center gap-2 rounded-xs bg-forest/90 border border-eco-lime/40 px-3.5 py-1.5 text-[11px] font-extrabold uppercase tracking-[0.12em] text-white backdrop-blur-md">
            <Leaf className="h-3.5 w-3.5 text-eco-lime" />
            <span>0.1 KG Mass-Balance Verified</span>
          </div>
        </motion.div>

        {/* 2x2 Animated Material Recovery Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {MATERIAL_IMPACTS.map((item, idx) => (
            <motion.div
              key={item.material}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: idx * 0.06 }}
              className="bg-white border border-line p-6 shadow-card-rest space-y-3"
            >
              <div className="flex items-center justify-between text-sm">
                <span className="font-extrabold text-forest">{item.material}</span>
                <span className="font-mono text-xs font-extrabold text-forest-mid bg-eco-light px-2.5 py-0.5">
                  {item.energySaved}%{' '}
                  {item.energySaved === 100 ? 'Circular Purity' : 'Energy Saved'}
                </span>
              </div>
              <div className="h-2 w-full bg-eco-mist overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  whileInView={{ width: `${item.energySaved}%` }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.8, delay: idx * 0.08 }}
                  className="h-full bg-gradient-to-r from-forest-mid to-eco-lime"
                />
              </div>
              <p className="text-xs leading-relaxed text-ink-muted">{item.fact}</p>
            </motion.div>
          ))}
        </div>

        {/* Bottom Guidance Row */}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-ink-body">
            <Sparkles className="h-4 w-4 text-forest-mid shrink-0" />
            <span>
              Unsure how to sort an item? Ask our live Gemini Recycling Assistant
              in the bottom-right corner.
            </span>
          </div>

          <Link href="/waste-categories" className="nw-text-link">
            <span>See all accepted examples</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
