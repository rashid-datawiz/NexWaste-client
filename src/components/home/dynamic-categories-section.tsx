'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Recycle,
  X,
} from 'lucide-react';
import { formatCurrency } from '@/lib/utils';
import { useAuth } from '@/providers/auth-provider';
import { ROLE_REDIRECTS, type WasteCategory } from '@/types';

interface DynamicCategoriesSectionProps {
  categories: WasteCategory[];
  isLoading: boolean;
}

export function DynamicCategoriesSection({
  categories,
  isLoading,
}: DynamicCategoriesSectionProps) {
  const { user } = useAuth();
  const [selected, setSelected] = useState<WasteCategory | null>(null);

  const getPickupLink = (categoryId: string) => {
    if (!user) {
      return `/login?next=${encodeURIComponent(`/dashboard/request-pickup?category=${categoryId}`)}`;
    }
    if (user.role === 'CUSTOMER') {
      return `/dashboard/request-pickup?category=${categoryId}`;
    }
    return ROLE_REDIRECTS[user.role];
  };

  return (
    <section className="nw-container py-20 lg:py-24">
      {/* Section Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
        <div className="space-y-2.5">
          <span className="nw-eyebrow">Active Collection Streams</span>
          <h2 className="font-display font-medium text-[36px] sm:text-[46px] leading-[1.08] tracking-[-0.9px] text-ink">
            Distinct Waste Streams,{' '}
            <em className="font-normal text-[#c8cfd8]">Complete Control.</em>
          </h2>
        </div>

        <Link
          href="/waste-categories"
          className="inline-flex items-center gap-2 text-xs font-medium text-brand-mintSoft border-b border-brand-green/50 pb-1 hover:text-brand-green hover:border-brand-green transition-colors self-start md:self-auto"
        >
          <span>View All Active Categories</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {/* Loading Skeleton Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[0, 1, 2].map((idx) => (
            <div
              key={idx}
              className="h-[410px] rounded-[8px] border border-line-card bg-canvas-card overflow-hidden animate-pulse"
            >
              <div className="h-[220px] bg-[#0d203d]" />
              <div className="p-6 space-y-3">
                <div className="h-3 w-28 rounded bg-[#132c52]" />
                <div className="h-7 w-48 rounded bg-[#132c52]" />
                <div className="h-12 w-full rounded bg-[#0f2444]" />
              </div>
            </div>
          ))}
        </div>
      ) : categories.length === 0 ? (
        <div className="rounded-[8px] border border-line-card bg-canvas-card p-12 text-center">
          <p className="font-display text-2xl text-ink">
            No active waste categories available right now.
          </p>
          <p className="mt-1 text-xs text-ink-muted">
            Categories managed by Platform Administrators appear here automatically.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {categories.map((category, index) => (
            <motion.article
              key={category._id}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-40px' }}
              transition={{ duration: 0.45, delay: index * 0.06 }}
              className="nw-card group flex flex-col overflow-hidden"
            >
              {/* Top Image Frame */}
              <div className="relative h-[222px] w-full overflow-hidden bg-[#0a1b34]">
                <Image
                  src={category.image}
                  alt={category.name}
                  fill
                  sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                  className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05]"
                />
                <div
                  className="absolute inset-0"
                  style={{
                    background:
                      'linear-gradient(180deg, rgba(4,14,29,0.25) 0%, rgba(4,14,29,0.05) 45%, rgba(7,20,41,0.92) 100%)',
                  }}
                />

                {/* Top-Left Frosted Index Badge (Figma .module-number) */}
                <span className="absolute top-3.5 left-3.5 rounded-[5px] border border-[#4788c8]/40 bg-[#063773]/85 px-2.5 py-1 text-[9.5px] font-mono uppercase tracking-[1.4px] text-ink backdrop-blur-md">
                  {String(index + 1).padStart(2, '0')} / ACTIVE STREAM
                </span>

                {/* Top-Right Live Rate Badge */}
                <span className="absolute top-3.5 right-3.5 rounded-[5px] border border-brand-green/40 bg-[#092e1f]/90 px-2.5 py-1 text-[11px] font-mono font-semibold text-brand-mintSoft backdrop-blur-md">
                  {formatCurrency(category.pricePerKg)} / kg
                </span>

                {/* Bottom-Right Icon Tile */}
                <span className="absolute bottom-3.5 right-3.5 inline-flex h-9 w-9 items-center justify-center rounded-[5px] border border-[#2d4d73] bg-[#07162c]/90 text-brand-green backdrop-blur-md">
                  <Recycle className="h-4 w-4" />
                </span>
              </div>

              {/* Card Body */}
              <div className="flex flex-1 flex-col justify-between p-6 space-y-5">
                <div className="space-y-2.5">
                  <p className="text-[9.5px] font-medium uppercase tracking-[1.6px] text-[#7dd78a]">
                    Certified Collection &amp; Sorting
                  </p>
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="font-display font-medium text-[27px] leading-[1.1] tracking-[-0.4px] text-ink-heading group-hover:text-white transition-colors">
                      {category.name}
                    </h3>
                    <ArrowUpRight className="h-5 w-5 text-brand-green shrink-0 mt-1 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </div>
                  <p className="text-[13px] leading-[1.75] text-ink-muted line-clamp-2">
                    {category.description}
                  </p>
                </div>

                {/* Metadata Footer + Learn More */}
                <div className="pt-4 border-t border-[#1d2f4a] space-y-3.5">
                  <div className="flex flex-wrap gap-1.5">
                    {category.acceptedExamples.slice(0, 2).map((example) => (
                      <span
                        key={example}
                        className="rounded border border-[#203a5c] bg-[#0a1c36] px-2 py-0.5 text-[10.5px] text-[#b4c3d6]"
                      >
                        {example}
                      </span>
                    ))}
                    {category.acceptedExamples.length > 2 && (
                      <span className="rounded border border-[#203a5c] bg-[#0a1c36] px-2 py-0.5 text-[10.5px] text-brand-mintSoft">
                        +{category.acceptedExamples.length - 2} more
                      </span>
                    )}
                  </div>

                  <div className="flex items-center justify-between gap-3 pt-1">
                    <button
                      type="button"
                      onClick={() => setSelected(category)}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-brand-mintSoft hover:text-brand-green transition-colors cursor-pointer"
                    >
                      <span>Learn More</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>

                    <Link
                      href={getPickupLink(category._id)}
                      className="rounded-[4px] border border-[#2d527c] bg-[#0b2140] px-3 py-1.5 text-[11px] font-medium text-ink hover:border-brand-green hover:text-brand-mintSoft transition-colors"
                    >
                      Request Pickup
                    </Link>
                  </div>
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      )}

      {/* Category Details Modal (Figma .modal) */}
      <AnimatePresence>
        {selected && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelected(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#020810]/80 p-4 backdrop-blur-md"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 10 }}
              transition={{ duration: 0.2 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-xl overflow-hidden rounded-[9px] border border-[#385070] bg-canvas-modal shadow-2xl"
            >
              <div className="relative h-52 w-full">
                <Image
                  src={selected.image}
                  alt={selected.name}
                  fill
                  className="object-cover"
                />
                <div
                  className="absolute inset-0"
                  style={{
                    background:
                      'linear-gradient(180deg, rgba(8,22,43,0.2) 0%, rgba(8,22,43,0.96) 100%)',
                  }}
                />
                <button
                  type="button"
                  aria-label="Close modal"
                  onClick={() => setSelected(null)}
                  className="absolute top-4 right-4 inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#446388] bg-[#061428]/85 text-ink hover:border-brand-green cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
                <div className="absolute bottom-4 left-6 right-6 flex items-end justify-between gap-4">
                  <div>
                    <span className="nw-eyebrow">Active Waste Category</span>
                    <h3 className="mt-1 font-display text-4xl text-ink">
                      {selected.name}
                    </h3>
                  </div>
                  <span className="rounded-md border border-brand-green/50 bg-[#0b3323] px-3 py-1.5 font-mono text-sm font-semibold text-brand-mintSoft">
                    {formatCurrency(selected.pricePerKg)} / kg
                  </span>
                </div>
              </div>

              <div className="p-6 sm:p-7 space-y-5">
                <p className="text-[13.5px] leading-relaxed text-ink-body">
                  {selected.description}
                </p>

                <div>
                  <h4 className="text-[10.5px] font-semibold uppercase tracking-[1.6px] text-[#c0c8d2] mb-2.5">
                    Accepted Waste Examples
                  </h4>
                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {selected.acceptedExamples.map((item) => (
                      <li
                        key={item}
                        className="flex items-center gap-2 rounded border border-[#1e3758] bg-[#061326] px-3 py-2 text-xs text-ink-body"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5 text-brand-green shrink-0" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="flex flex-wrap items-center justify-end gap-3 pt-3 border-t border-[#1c3454]">
                  <button
                    type="button"
                    onClick={() => setSelected(null)}
                    className="nw-btn-glass !min-h-[42px] cursor-pointer"
                  >
                    Close
                  </button>
                  <Link
                    href={getPickupLink(selected._id)}
                    className="nw-btn-green !min-h-[42px]"
                  >
                    <span>Schedule Pickup for {selected.name}</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
