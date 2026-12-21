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
    <section className="nw-container py-20 lg:py-24">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
        {/* Left Editorial Photo Card (Figma .role-photo aesthetic) */}
        <motion.div
          initial={{ opacity: 0, x: -16 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="lg:col-span-5 relative min-h-[470px] rounded-[8px] border border-[#223756] overflow-hidden flex flex-col justify-end p-8"
        >
          <Image
            src="https://images.unsplash.com/photo-1604187351574-c75ca79f5807?auto=format&fit=crop&w=1000&q=85"
            alt="Clean sorted recyclables ready for recovery"
            fill
            className="object-cover"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, rgba(4,13,27,0.18) 0%, rgba(4,13,27,0.72) 55%, rgba(4,13,27,0.96) 100%)',
            }}
          />

          <div className="relative z-10 space-y-3">
            <span className="text-[9.5px] font-semibold uppercase tracking-[1.7px] text-[#7dd78a]">
              Environmental Stewardship
            </span>
            <p className="font-display text-[31px] leading-[1.1] text-ink">
              Clean separation at home multiplies recovery at the plant.
            </p>
            <div className="pt-3 border-t border-white/15 flex items-center gap-2 text-[11px] text-ink-body">
              <Leaf className="h-3.5 w-3.5 text-brand-green shrink-0" />
              <span>Every batch tracked down to 0.1 kg precision.</span>
            </div>
          </div>
        </motion.div>

        {/* Right Content & Animated Recovery Metrics */}
        <div className="lg:col-span-7 space-y-6">
          <div className="space-y-3">
            <span className="nw-eyebrow">Recycling Awareness</span>
            <h2 className="font-display font-medium text-[36px] sm:text-[46px] leading-[1.08] tracking-[-0.9px] text-ink">
              Why Source Sorting{' '}
              <em className="font-normal text-brand-mint">
                Changes Everything.
              </em>
            </h2>
            <p className="text-[13.5px] leading-[1.85] text-ink-muted">
              Up to 25% of single-bin municipal recycling ends up in landfills due
              to food, liquid, and battery contamination. By separating dry streams
              before pickup—and verifying recyclable weights at processing—NexWaste
              keeps high-value materials in productive circulation.
            </p>
          </div>

          {/* Material Impact Bars */}
          <div className="space-y-3.5 pt-1">
            {MATERIAL_IMPACTS.map((item, idx) => (
              <div
                key={item.material}
                className="rounded-[6px] border border-[#1b3150] bg-[#07152a] p-4 space-y-2"
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-ink">{item.material}</span>
                  <span className="font-mono text-brand-mintSoft">
                    {item.energySaved}% {item.energySaved === 100 ? 'Circular Purity' : 'Energy Saved'}
                  </span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-[#0e2442] overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    whileInView={{ width: `${item.energySaved}%` }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.7, delay: idx * 0.1 }}
                    className="h-full rounded-full bg-gradient-to-r from-brand-blue to-brand-green"
                  />
                </div>
                <p className="text-[11.5px] text-ink-muted">{item.fact}</p>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-4 pt-2">
            <Link href="/waste-categories" className="nw-btn-glass">
              <span>See Accepted Examples</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <span className="inline-flex items-center gap-1.5 text-xs text-ink-muted">
              <Sparkles className="h-3.5 w-3.5 text-brand-green" />
              <span>Unsure about an item? Ask our Gemini AI Assistant in the bottom-right corner.</span>
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
