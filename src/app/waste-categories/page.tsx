'use client';

import { Suspense, useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  CheckCircle2,
  Eye,
  Info,
  Recycle,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { PublicShell } from '@/components/layout/public-shell';
import { publicApi } from '@/lib/api';
import { formatCurrency } from '@/lib/utils';
import { useAuth } from '@/providers/auth-provider';
import { ROLE_REDIRECTS, type WasteCategory } from '@/types';

type SortOption = 'name-asc' | 'price-asc' | 'price-desc';

function WasteCategoriesContent() {
  const searchParams = useSearchParams();
  const { user } = useAuth();

  const [categories, setCategories] = useState<WasteCategory[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState(searchParams.get('q') ?? '');
  const [sortBy, setSortBy] = useState<SortOption>('name-asc');
  const [selectedCategory, setSelectedCategory] = useState<WasteCategory | null>(
    null
  );

  useEffect(() => {
    let active = true;
    publicApi
      .getCategories()
      .then((res) => {
        if (!active) return;
        setCategories(res.data);
        const initialSlug = searchParams.get('category');
        if (initialSlug) {
          const found = res.data.find(
            (c) => c.slug === initialSlug || c._id === initialSlug
          );
          if (found) {
            setSelectedCategory(found);
          }
        }
        setIsLoading(false);
      })
      .catch(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [searchParams]);

  const filteredCategories = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = categories.filter((cat) => {
      if (!q) return true;
      return (
        cat.name.toLowerCase().includes(q) ||
        cat.description.toLowerCase().includes(q) ||
        cat.acceptedExamples.some((ex) => ex.toLowerCase().includes(q))
      );
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'price-asc') return a.pricePerKg - b.pricePerKg;
      if (sortBy === 'price-desc') return b.pricePerKg - a.pricePerKg;
      return a.name.localeCompare(b.name);
    });
  }, [categories, searchQuery, sortBy]);

  const getPickupHref = (categoryId?: string) => {
    const target = categoryId
      ? `/dashboard/request-pickup?category=${categoryId}`
      : '/dashboard/request-pickup';
    if (!user) return `/login?next=${encodeURIComponent(target)}`;
    if (user.role === 'CUSTOMER') return target;
    return ROLE_REDIRECTS[user.role];
  };

  return (
    <>
      {/* Header Banner */}
      <section className="bg-canvas-hero border-b border-[#162b49] py-16 lg:py-20">
        <div className="nw-container space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-2xl space-y-3">
              <span className="nw-eyebrow">Live Waste Catalog</span>
              <h1 className="font-display font-medium text-[44px] sm:text-[56px] leading-[1.04] tracking-[-1.1px] text-ink">
                Accepted Waste{' '}
                <em className="font-normal text-brand-mint">Categories.</em>
              </h1>
              <p className="text-[13.5px] leading-[1.85] text-ink-muted">
                Browse every active waste stream currently accepted for
                collection, review accepted examples, inspect per-kilogram
                collection rates, and schedule your pickup.
              </p>
            </div>

            <Link href={getPickupHref()} className="nw-btn-green !min-h-[46px] self-start">
              <span>Request Pickup</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {/* Search & Sort Controls */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3 rounded-[7px] border border-line-glass bg-[#0c2747]/85 p-3.5 backdrop-blur-xl">
            <div className="md:col-span-8 flex items-center gap-2.5 px-2">
              <Search className="h-4 w-4 text-brand-green shrink-0" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by category name, description, or accepted item (e.g. aluminum cans, cardboard)..."
                className="w-full bg-transparent text-xs text-ink placeholder:text-[#869bb4] focus:outline-none py-1.5"
              />
              {searchQuery && (
                <button
                  type="button"
                  aria-label="Clear search"
                  onClick={() => setSearchQuery('')}
                  className="text-ink-muted hover:text-ink cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            <div className="md:col-span-4 flex items-center gap-2 md:border-l md:border-[#24476e] md:pl-4">
              <SlidersHorizontal className="h-3.5 w-3.5 text-brand-green shrink-0" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                aria-label="Sort categories"
                className="w-full bg-transparent text-xs text-ink focus:outline-none py-1.5 cursor-pointer"
              >
                <option value="name-asc" className="bg-[#08162b]">
                  Sort: Category Name (A → Z)
                </option>
                <option value="price-asc" className="bg-[#08162b]">
                  Sort: Rate per KG (Low → High)
                </option>
                <option value="price-desc" className="bg-[#08162b]">
                  Sort: Rate per KG (High → Low)
                </option>
              </select>
            </div>
          </div>
        </div>
      </section>

      {/* Active Categories Grid */}
      <section className="nw-container py-16 lg:py-20">
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[0, 1, 2, 3, 4].map((idx) => (
              <div
                key={idx}
                className="h-[440px] rounded-[8px] border border-line-card bg-canvas-card animate-pulse"
              />
            ))}
          </div>
        ) : filteredCategories.length === 0 ? (
          <div className="rounded-xl border border-line-card bg-canvas-card p-14 text-center space-y-4">
            <Recycle className="h-8 w-8 text-brand-green mx-auto" />
            <h2 className="font-display text-3xl text-ink">
              No matching waste categories found.
            </h2>
            <p className="text-xs text-ink-muted max-w-md mx-auto">
              Try clearing your search query or ask the NexWaste AI Assistant in
              the bottom-right corner which category fits your item.
            </p>
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="nw-btn-glass mx-auto cursor-pointer"
              >
                Reset Search
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredCategories.map((category, idx) => (
              <motion.article
                key={category._id}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: idx * 0.05 }}
                className="nw-card group flex flex-col overflow-hidden"
              >
                <div className="relative h-56 w-full overflow-hidden bg-[#0a1b34]">
                  <Image
                    src={category.image}
                    alt={category.name}
                    fill
                    sizes="(max-width: 768px) 100vw, 33vw"
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div
                    className="absolute inset-0"
                    style={{
                      background:
                        'linear-gradient(180deg, rgba(4,14,29,0.2) 0%, rgba(7,20,41,0.94) 100%)',
                    }}
                  />

                  <span className="absolute top-3.5 left-3.5 rounded-[5px] border border-[#4788c8]/40 bg-[#063773]/85 px-2.5 py-1 text-[9.5px] font-mono uppercase tracking-[1.4px] text-ink backdrop-blur-md">
                    ACTIVE STREAM
                  </span>

                  <span className="absolute top-3.5 right-3.5 rounded-[5px] border border-brand-green/40 bg-[#092e1f]/90 px-3 py-1 font-mono text-xs font-semibold text-brand-mintSoft backdrop-blur-md">
                    {formatCurrency(category.pricePerKg)} / kg
                  </span>
                </div>

                <div className="flex flex-1 flex-col justify-between p-6 space-y-5">
                  <div className="space-y-3">
                    <h2 className="font-display font-medium text-[29px] leading-[1.1] text-ink">
                      {category.name}
                    </h2>
                    <p className="text-[13px] leading-[1.75] text-ink-muted">
                      {category.description}
                    </p>

                    {/* Accepted Waste Examples */}
                    <div className="pt-2 space-y-2">
                      <p className="text-[10px] font-semibold uppercase tracking-[1.5px] text-[#9fb2ca]">
                        Examples of Accepted Waste
                      </p>
                      <ul className="space-y-1.5">
                        {category.acceptedExamples.length > 0 ? (
                          category.acceptedExamples.map((example) => (
                            <li
                              key={example}
                              className="flex items-center gap-2 text-xs text-ink-body"
                            >
                              <CheckCircle2 className="h-3.5 w-3.5 text-brand-green shrink-0" />
                              <span>{example}</span>
                            </li>
                          ))
                        ) : (
                          <li className="text-xs text-ink-muted">
                            Clean dry items matching this material stream
                          </li>
                        )}
                      </ul>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="pt-4 border-t border-[#1d2f4a] flex items-center justify-between gap-2.5">
                    <button
                      type="button"
                      onClick={() => setSelectedCategory(category)}
                      className="inline-flex items-center gap-1.5 rounded-[4px] border border-[#28476e] bg-[#0a1d38] px-3 py-2 text-xs font-medium text-ink-body hover:border-brand-green hover:text-ink transition-colors cursor-pointer"
                    >
                      <Eye className="h-3.5 w-3.5 text-brand-green" />
                      <span>Details</span>
                    </button>

                    <Link
                      href={getPickupHref(category._id)}
                      className="nw-btn-green !min-h-[38px] !px-4 !py-2 !text-xs"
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
      </section>

      {/* Category Details Modal */}
      <AnimatePresence>
        {selectedCategory && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedCategory(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#020810]/80 p-4 backdrop-blur-md"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-xl overflow-hidden rounded-[9px] border border-[#385070] bg-canvas-modal shadow-2xl"
            >
              <div className="relative h-56 w-full">
                <Image
                  src={selectedCategory.image}
                  alt={selectedCategory.name}
                  fill
                  className="object-cover"
                />
                <div
                  className="absolute inset-0"
                  style={{
                    background:
                      'linear-gradient(180deg, rgba(8,22,43,0.2) 0%, rgba(8,22,43,0.97) 100%)',
                  }}
                />
                <button
                  type="button"
                  aria-label="Close category details"
                  onClick={() => setSelectedCategory(null)}
                  className="absolute top-4 right-4 inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#446388] bg-[#061428]/85 text-ink hover:border-brand-green cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
                <div className="absolute bottom-4 left-6 right-6 flex flex-wrap items-end justify-between gap-3">
                  <div>
                    <span className="nw-eyebrow">Category Specification</span>
                    <h3 className="mt-1 font-display text-4xl text-ink">
                      {selectedCategory.name}
                    </h3>
                  </div>
                  <div className="rounded-md border border-brand-green/50 bg-[#0b3323] px-3.5 py-1.5 text-right">
                    <span className="block text-[9px] uppercase tracking-[1.4px] text-brand-mintSoft">
                      Collection Rate
                    </span>
                    <span className="font-mono text-sm font-semibold text-white">
                      {formatCurrency(selectedCategory.pricePerKg)} / kg
                    </span>
                  </div>
                </div>
              </div>

              <div className="p-6 sm:p-7 space-y-5">
                <p className="text-[13.5px] leading-relaxed text-ink-body">
                  {selectedCategory.description}
                </p>

                <div>
                  <h4 className="text-[10.5px] font-semibold uppercase tracking-[1.6px] text-[#c0c8d2] mb-2.5">
                    Accepted Examples
                  </h4>
                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {selectedCategory.acceptedExamples.map((item) => (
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

                <div className="rounded-md border border-[#1e385b] bg-[#061529] p-3.5 flex items-start gap-2.5 text-xs text-ink-muted">
                  <Info className="h-4 w-4 text-brand-blueBright shrink-0 mt-0.5" />
                  <span>
                    Please rinse food residue and keep items dry prior to pickup.
                    This per-kilogram rate is snapshotted when you submit your
                    request.
                  </span>
                </div>

                <div className="flex flex-wrap items-center justify-end gap-3 pt-2 border-t border-[#1c3454]">
                  <button
                    type="button"
                    onClick={() => setSelectedCategory(null)}
                    className="nw-btn-glass !min-h-[42px] cursor-pointer"
                  >
                    Close
                  </button>
                  <Link
                    href={getPickupHref(selectedCategory._id)}
                    className="nw-btn-green !min-h-[42px]"
                  >
                    <span>Request Pickup</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

export default function WasteCategoriesPage() {
  return (
    <PublicShell>
      <Suspense
        fallback={
          <div className="nw-container py-20">
            <div className="h-72 rounded-xl border border-line-card bg-canvas-card animate-pulse" />
          </div>
        }
      >
        <WasteCategoriesContent />
      </Suspense>
    </PublicShell>
  );
}
