'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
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
    <section className="bg-eco-mist py-24 lg:py-28">
      <div className="nw-container">
        {/* Editorial Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
          <div className="space-y-3 max-w-2xl">
            <span className="nw-eyebrow">Active Collection Streams</span>
            <h2 className="font-extrabold text-[36px] sm:text-[52px] leading-[1.04] tracking-[-0.045em] text-forest">
              Distinct streams,{' '}
              <span className="text-eco-lime">complete control.</span>
            </h2>
          </div>

          <Link href="/waste-categories" className="nw-text-link self-start md:self-auto">
            <span>View all active categories</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {/* Loading Skeletons */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {[0, 1, 2].map((idx) => (
              <div
                key={idx}
                className="h-[440px] bg-white border border-line animate-pulse"
              >
                <div className="h-[210px] bg-eco-light/50" />
                <div className="p-8 space-y-4">
                  <div className="h-3 w-24 bg-eco-mist rounded" />
                  <div className="h-7 w-48 bg-eco-mist rounded" />
                  <div className="h-14 w-full bg-eco-mist rounded" />
                </div>
              </div>
            ))}
          </div>
        ) : categories.length === 0 ? (
          <div className="bg-white border border-line p-14 text-center shadow-card-rest">
            <p className="text-2xl font-extrabold text-forest">
              No active waste categories available right now.
            </p>
            <p className="mt-2 text-sm text-ink-muted">
              Categories created by Platform Administrators appear here dynamically.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {categories.map((category, index) => (
              <motion.article
                key={category._id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-50px' }}
                transition={{ duration: 0.45, delay: index * 0.06 }}
                className="nw-card group flex flex-col overflow-hidden"
              >
                {/* Sharp Architectural Photo Header */}
                <div className="relative h-[215px] w-full overflow-hidden bg-forest-deep">
                  <Image
                    src={category.image}
                    alt={category.name}
                    fill
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                    className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-black/15" />

                  {/* Live Rate Pill */}
                  <span className="absolute bottom-3.5 left-4 rounded-xs bg-forest px-3 py-1 font-mono text-xs font-extrabold text-eco-lime shadow">
                    {formatCurrency(category.pricePerKg)} / kg
                  </span>
                </div>

                {/* Card Content with donor-self Icon-Tile Invert + Watermark Number */}
                <div className="relative flex flex-1 flex-col justify-between p-7 sm:p-8 space-y-6">
                  {/* Faded Top-Right Watermark Number */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute top-5 right-7 font-extrabold text-4xl tracking-tight text-forest/10 select-none"
                  >
                    {String(index + 1).padStart(2, '0')}
                  </span>

                  <div className="space-y-4">
                    {/* Soft Mint Icon Tile that inverts & tilts -4deg on hover */}
                    <span className="inline-flex h-12 w-12 items-center justify-center bg-eco-light text-forest transition-all duration-300 group-hover:bg-forest group-hover:text-eco-lime group-hover:-rotate-3">
                      <Recycle className="h-5 w-5" />
                    </span>

                    <div>
                      <h3 className="font-extrabold text-[23px] leading-snug tracking-[-0.025em] text-forest">
                        {category.name}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-ink-muted line-clamp-2">
                        {category.description}
                      </p>
                    </div>

                    {/* Accepted Waste Chips */}
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {category.acceptedExamples.slice(0, 2).map((example) => (
                        <span
                          key={example}
                          className="bg-eco-mist border border-line px-2.5 py-0.5 text-[11px] font-semibold text-forest"
                        >
                          {example}
                        </span>
                      ))}
                      {category.acceptedExamples.length > 2 && (
                        <span className="bg-eco-light/60 px-2.5 py-0.5 text-[11px] font-bold text-forest">
                          +{category.acceptedExamples.length - 2} more
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Bottom Pinned Actions */}
                  <div className="pt-4 border-t border-line-card flex items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => setSelected(category)}
                      className="inline-flex items-center gap-1.5 text-xs font-extrabold text-forest-mid group-hover:text-forest transition-colors cursor-pointer"
                    >
                      <span>Learn more</span>
                      <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1" />
                    </button>

                    <Link
                      href={getPickupLink(category._id)}
                      className="rounded-xs bg-forest px-3.5 py-2 text-xs font-extrabold text-white hover:bg-forest-deep transition-colors"
                    >
                      Request Pickup
                    </Link>
                  </div>
                </div>
              </motion.article>
            ))}
          </div>
        )}
      </div>

      {/* Category Details Modal */}
      <AnimatePresence>
        {selected && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelected(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-forest-darker/75 p-4 backdrop-blur-sm"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              transition={{ duration: 0.22 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-xl overflow-hidden rounded-sm border border-line bg-white shadow-2xl"
            >
              <div className="relative h-56 w-full bg-forest">
                <Image
                  src={selected.image}
                  alt={selected.name}
                  fill
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-forest-darker/90 via-forest-darker/35 to-transparent" />
                <button
                  type="button"
                  aria-label="Close modal"
                  onClick={() => setSelected(null)}
                  className="absolute top-4 right-4 inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/95 text-forest hover:bg-eco-lime transition-colors cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
                <div className="absolute bottom-5 left-6 right-6 flex items-end justify-between gap-4">
                  <div>
                    <span className="nw-eyebrow nw-eyebrow-light">
                      Active Stream
                    </span>
                    <h3 className="mt-1.5 text-3xl font-extrabold tracking-tight text-white">
                      {selected.name}
                    </h3>
                  </div>
                  <span className="rounded-xs bg-eco-lime px-3.5 py-1.5 font-mono text-sm font-extrabold text-forest-deep">
                    {formatCurrency(selected.pricePerKg)} / kg
                  </span>
                </div>
              </div>

              <div className="p-7 space-y-6">
                <p className="text-sm leading-relaxed text-ink-body">
                  {selected.description}
                </p>

                <div>
                  <h4 className="text-xs font-extrabold uppercase tracking-[0.15em] text-forest mb-3">
                    Accepted Waste Examples
                  </h4>
                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {selected.acceptedExamples.map((item) => (
                      <li
                        key={item}
                        className="flex items-center gap-2 rounded-xs border border-line bg-eco-mist px-3 py-2 text-xs font-semibold text-forest"
                      >
                        <CheckCircle2 className="h-4 w-4 text-forest-mid shrink-0" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="flex flex-wrap items-center justify-end gap-3 pt-4 border-t border-line-card">
                  <button
                    type="button"
                    onClick={() => setSelected(null)}
                    className="nw-btn-glass !min-h-[44px] cursor-pointer"
                  >
                    Close
                  </button>
                  <Link
                    href={getPickupLink(selected._id)}
                    className="nw-btn-green !min-h-[44px]"
                  >
                    <span>Schedule Pickup</span>
                    <ArrowRight className="h-4 w-4" />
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
