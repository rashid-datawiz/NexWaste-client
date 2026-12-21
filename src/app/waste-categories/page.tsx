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
      {/* Deep-Forest Header Banner */}
      <section className="bg-forest nw-dot-matrix text-white py-20 lg:py-24">
        <div className="nw-container space-y-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-2xl space-y-3.5">
              <span className="nw-eyebrow nw-eyebrow-light">
                Live Waste Catalog
              </span>
              <h1 className="font-extrabold text-[42px] sm:text-[58px] leading-[1.01] tracking-[-0.05em] text-white">
                Accepted waste{' '}
                <span className="text-eco-lime">categories.</span>
              </h1>
              <p className="text-base leading-relaxed text-white/80">
                Browse every active waste stream currently accepted for
                collection, review accepted examples, inspect per-kilogram
                collection rates, and schedule your pickup.
              </p>
            </div>

            <Link href={getPickupHref()} className="nw-btn-green self-start">
              <span>Request Pickup</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {/* Crisp White Search & Sort Bar */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3 rounded-xs bg-white p-3.5 text-forest shadow-shell">
            <div className="md:col-span-8 flex items-center gap-2.5 px-2">
              <Search className="h-4 w-4 text-forest-mid shrink-0" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by category name, description, or item (e.g. aluminum cans, cardboard)..."
                className="w-full bg-transparent text-xs font-medium text-forest placeholder:text-ink-subtle focus:outline-none py-1.5"
              />
              {searchQuery && (
                <button
                  type="button"
                  aria-label="Clear search"
                  onClick={() => setSearchQuery('')}
                  className="text-ink-muted hover:text-forest cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            <div className="md:col-span-4 flex items-center gap-2 md:border-l md:border-line md:pl-4">
              <SlidersHorizontal className="h-3.5 w-3.5 text-forest-mid shrink-0" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                aria-label="Sort categories"
                className="w-full bg-transparent text-xs font-extrabold text-forest focus:outline-none py-1.5 cursor-pointer"
              >
                <option value="name-asc">Sort: Category Name (A → Z)</option>
                <option value="price-asc">Sort: Rate per KG (Low → High)</option>
                <option value="price-desc">Sort: Rate per KG (High → Low)</option>
              </select>
            </div>
          </div>
        </div>
      </section>

      {/* Active Categories Grid on Eco-Mist */}
      <section className="bg-eco-mist py-20 lg:py-24">
        <div className="nw-container">
          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
              {[0, 1, 2, 3, 4].map((idx) => (
                <div
                  key={idx}
                  className="h-[460px] bg-white border border-line animate-pulse"
                />
              ))}
            </div>
          ) : filteredCategories.length === 0 ? (
            <div className="bg-white border border-line p-14 text-center space-y-4 shadow-card-rest">
              <Recycle className="h-8 w-8 text-forest-mid mx-auto" />
              <h2 className="text-2xl font-extrabold text-forest">
                No matching waste categories found.
              </h2>
              <p className="text-sm text-ink-muted max-w-md mx-auto">
                Try clearing your search query or ask the NexWaste AI Assistant
                in the bottom-right corner which category fits your item.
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
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
              {filteredCategories.map((category, idx) => (
                <motion.article
                  key={category._id}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.35, delay: idx * 0.05 }}
                  className="nw-card group flex flex-col overflow-hidden"
                >
                  <div className="relative h-56 w-full overflow-hidden bg-forest-deep">
                    <Image
                      src={category.image}
                      alt={category.name}
                      fill
                      sizes="(max-width: 768px) 100vw, 33vw"
                      className="object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-black/10" />

                    <span className="absolute top-3.5 left-3.5 rounded-xs bg-white/95 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-[0.12em] text-forest">
                      Active Stream
                    </span>

                    <span className="absolute bottom-3.5 left-3.5 rounded-xs bg-forest px-3 py-1 font-mono text-xs font-extrabold text-eco-lime">
                      {formatCurrency(category.pricePerKg)} / kg
                    </span>
                  </div>

                  <div className="relative flex flex-1 flex-col justify-between p-7 space-y-5">
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute top-5 right-7 font-extrabold text-4xl text-forest/10 select-none"
                    >
                      {String(idx + 1).padStart(2, '0')}
                    </span>

                    <div className="space-y-3.5">
                      <h2 className="font-extrabold text-[23px] tracking-[-0.02em] text-forest pr-10">
                        {category.name}
                      </h2>
                      <p className="text-sm leading-relaxed text-ink-muted">
                        {category.description}
                      </p>

                      <div className="pt-1 space-y-2">
                        <p className="text-[10.5px] font-extrabold uppercase tracking-[0.14em] text-forest-mid">
                          Examples of Accepted Waste
                        </p>
                        <ul className="space-y-1.5">
                          {category.acceptedExamples.length > 0 ? (
                            category.acceptedExamples.map((example) => (
                              <li
                                key={example}
                                className="flex items-center gap-2 text-xs font-semibold text-ink-body"
                              >
                                <CheckCircle2 className="h-4 w-4 text-forest-mid shrink-0" />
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

                    <div className="pt-4 border-t border-line-card flex items-center justify-between gap-2.5">
                      <button
                        type="button"
                        onClick={() => setSelectedCategory(category)}
                        className="inline-flex items-center gap-1.5 rounded-xs border border-line bg-eco-mist px-3.5 py-2 text-xs font-bold text-forest hover:border-forest transition-colors cursor-pointer"
                      >
                        <Eye className="h-3.5 w-3.5 text-forest-mid" />
                        <span>Details</span>
                      </button>

                      <Link
                        href={getPickupHref(category._id)}
                        className="nw-btn-dark !min-h-[38px] !px-4 !py-2 !text-xs"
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
        </div>
      </section>

      {/* Category Details Modal */}
      <AnimatePresence>
        {selectedCategory && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedCategory(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-forest-darker/75 p-4 backdrop-blur-sm"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-xl overflow-hidden rounded-sm border border-line bg-white shadow-2xl"
            >
              <div className="relative h-56 w-full bg-forest">
                <Image
                  src={selectedCategory.image}
                  alt={selectedCategory.name}
                  fill
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-forest-darker/90 via-forest-darker/35 to-transparent" />
                <button
                  type="button"
                  aria-label="Close category details"
                  onClick={() => setSelectedCategory(null)}
                  className="absolute top-4 right-4 inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/95 text-forest hover:bg-eco-lime transition-colors cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
                <div className="absolute bottom-5 left-6 right-6 flex flex-wrap items-end justify-between gap-3">
                  <div>
                    <span className="nw-eyebrow nw-eyebrow-light">
                      Category Specification
                    </span>
                    <h3 className="mt-1.5 text-3xl font-extrabold tracking-tight text-white">
                      {selectedCategory.name}
                    </h3>
                  </div>
                  <span className="rounded-xs bg-eco-lime px-3.5 py-1.5 font-mono text-sm font-extrabold text-forest-deep">
                    {formatCurrency(selectedCategory.pricePerKg)} / kg
                  </span>
                </div>
              </div>

              <div className="p-7 space-y-5">
                <p className="text-sm leading-relaxed text-ink-body">
                  {selectedCategory.description}
                </p>

                <div>
                  <h4 className="text-xs font-extrabold uppercase tracking-[0.15em] text-forest mb-2.5">
                    Accepted Examples
                  </h4>
                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {selectedCategory.acceptedExamples.map((item) => (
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

                <div className="rounded-xs border border-line bg-eco-light/45 p-4 flex items-start gap-2.5 text-xs font-medium text-forest">
                  <Info className="h-4 w-4 text-forest-mid shrink-0 mt-0.5" />
                  <span>
                    Please rinse food residue and keep items dry prior to pickup.
                    This per-kilogram rate is snapshotted when you submit your
                    request.
                  </span>
                </div>

                <div className="flex flex-wrap items-center justify-end gap-3 pt-3 border-t border-line-card">
                  <button
                    type="button"
                    onClick={() => setSelectedCategory(null)}
                    className="nw-btn-glass !min-h-[44px] cursor-pointer"
                  >
                    Close
                  </button>
                  <Link
                    href={getPickupHref(selectedCategory._id)}
                    className="nw-btn-green !min-h-[44px]"
                  >
                    <span>Request Pickup</span>
                    <ArrowRight className="h-4 w-4" />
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
            <div className="h-72 bg-eco-mist border border-line animate-pulse" />
          </div>
        }
      >
        <WasteCategoriesContent />
      </Suspense>
    </PublicShell>
  );
}
