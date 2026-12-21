'use client';

import { useState, type FormEvent } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Layers,
  MapPin,
  Scale,
  Search,
  ShieldCheck,
} from 'lucide-react';
import { useAuth } from '@/providers/auth-provider';
import { ROLE_REDIRECTS, type ServiceArea, type WasteCategory } from '@/types';

interface HeroSectionProps {
  categories: WasteCategory[];
  areas: ServiceArea[];
}

export function HeroSection({ categories, areas }: HeroSectionProps) {
  const router = useRouter();
  const { user } = useAuth();

  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedArea, setSelectedArea] = useState('');

  const pickupHref = !user
    ? '/login?next=/dashboard/request-pickup'
    : user.role === 'CUSTOMER'
      ? '/dashboard/request-pickup'
      : ROLE_REDIRECTS[user.role];

  const handleQuickLookup = (event: FormEvent) => {
    event.preventDefault();
    const params = new URLSearchParams();
    if (query.trim()) params.set('q', query.trim());
    if (selectedCategory) params.set('category', selectedCategory);
    if (selectedArea) params.set('area', selectedArea);
    const qs = params.toString();
    router.push(`/waste-categories${qs ? `?${qs}` : ''}`);
  };

  return (
    <div className="relative">
      {/* Full-Bleed Atmospheric Hero */}
      <section className="relative min-h-[640px] xl:min-h-[705px] w-full overflow-hidden bg-canvas-hero flex items-center">
        <Image
          src="https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?auto=format&fit=crop&w=2000&q=85"
          alt="Smart waste collection and circular material recovery"
          fill
          priority
          className="object-cover object-[center_54%] opacity-55"
        />

        {/* Exact Figma Directional Hero Shade */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(90deg, rgba(3, 11, 23, 0.94) 0%, rgba(3, 11, 23, 0.78) 36%, rgba(3, 11, 23, 0.18) 80%), linear-gradient(180deg, rgba(5, 15, 32, 0.18) 0%, rgba(0, 0, 0, 0) 58%, rgba(5, 15, 32, 0.86) 100%)',
          }}
        />

        <div className="nw-container relative z-10 pt-14 pb-24">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="max-w-[760px] space-y-6"
          >
            <span className="nw-eyebrow !text-[9.5px] !tracking-[2px]">
              Smart Waste Collection &amp; Recycling Platform
            </span>

            <h1
              className="font-display font-medium text-[48px] sm:text-[64px] xl:text-[78px] leading-[1.02] tracking-[-1.6px] text-ink"
              style={{ textShadow: '0 2px 25px rgba(0,0,0,0.28)' }}
            >
              Smarter Waste.
              <br />
              <em className="font-normal text-brand-mint">
                Cleaner Communities.
              </em>
            </h1>

            <p className="max-w-[490px] text-[13.5px] leading-[1.9] text-[#b8c6d8]">
              One unified platform for scheduled doorstep waste pickups,
              calibrated per-kilogram billing, field operator dispatch, and
              verifiable closed-loop recycling across households and businesses.
            </p>

            {/* Stats Strip */}
            <div className="flex flex-wrap items-center gap-y-3 pt-1">
              <div className="flex items-center gap-2.5 pr-6 border-r border-white/15">
                <Layers className="h-4 w-4 text-brand-green shrink-0" />
                <span className="text-xs font-medium text-ink">
                  {categories.length || 5} Active Waste Streams
                </span>
              </div>
              <div className="flex items-center gap-2.5 px-6 border-r border-white/15">
                <MapPin className="h-4 w-4 text-brand-green shrink-0" />
                <span className="text-xs font-medium text-ink">
                  {areas.length || 4} Connected Zones
                </span>
              </div>
              <div className="flex items-center gap-2.5 pl-0 sm:pl-6">
                <Scale className="h-4 w-4 text-brand-green shrink-0" />
                <span className="text-xs font-medium text-ink">
                  100% Weight-Verified Pricing
                </span>
              </div>
            </div>

            {/* Required Hero CTAs */}
            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <Link href={pickupHref} className="nw-btn-green !min-h-[48px] !px-6 !text-[12.5px]">
                <span>Request Waste Pickup</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link href="/services" className="nw-btn-glass !min-h-[48px] !px-6 !text-[12.5px]">
                <span>Explore Services</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </motion.div>
        </div>

        {/* Bottom Corner Metadata Anchors */}
        <div className="pointer-events-none absolute inset-x-0 bottom-14 hidden lg:block z-10">
          <div className="nw-container flex items-end justify-between text-[9px] uppercase tracking-[1.7px] text-[#7f95b0]">
            <span>NWMS 1.0 &nbsp;|&nbsp; TECHNOLOGY WITH PURPOSE</span>
            <span className="inline-flex items-center gap-2 text-right">
              <span className="h-1.5 w-1.5 rounded-full bg-brand-green animate-pulse" />
              <span>VERIFIED MATERIAL RECOVERY · BUILT FOR CLEANER CITIES</span>
            </span>
          </div>
        </div>
      </section>

      {/* Overlapping Floating Glass Search & Filter Bar (Figma .glass-search) */}
      <div className="nw-container relative z-20 -mt-11">
        <motion.form
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.15 }}
          onSubmit={handleQuickLookup}
          className="rounded-[7px] border border-line-glass bg-[#0c2747]/92 p-3.5 sm:px-5 sm:py-4 shadow-glass-bar backdrop-blur-xl"
        >
          <div className="grid grid-cols-1 md:grid-cols-12 items-center gap-3">
            {/* Search Input */}
            <div className="md:col-span-5 flex items-center gap-2.5 md:border-r md:border-[#24476e] md:pr-4">
              <Search className="h-4 w-4 text-brand-green shrink-0" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search accepted item (e.g. PET bottles, cardboard, laptop)..."
                className="w-full bg-transparent text-xs text-ink placeholder:text-[#869bb4] focus:outline-none py-1.5"
              />
            </div>

            {/* Category Selector */}
            <div className="md:col-span-3 md:border-r md:border-[#24476e] md:px-2">
              <label className="block text-[8.5px] font-semibold uppercase tracking-[1.5px] text-brand-mintSoft">
                Waste Stream
              </label>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                aria-label="Filter by waste category"
                className="w-full bg-transparent text-xs text-ink focus:outline-none py-0.5 cursor-pointer"
              >
                <option value="" className="bg-[#08162b]">
                  All Active Categories
                </option>
                {categories.map((cat) => (
                  <option key={cat._id} value={cat.slug} className="bg-[#08162b]">
                    {cat.name} (${cat.pricePerKg.toFixed(2)}/kg)
                  </option>
                ))}
              </select>
            </div>

            {/* Service Area Selector */}
            <div className="md:col-span-2 md:px-2">
              <label className="block text-[8.5px] font-semibold uppercase tracking-[1.5px] text-brand-mintSoft">
                Coverage Zone
              </label>
              <select
                value={selectedArea}
                onChange={(e) => setSelectedArea(e.target.value)}
                aria-label="Filter by service area"
                className="w-full bg-transparent text-xs text-ink focus:outline-none py-0.5 cursor-pointer"
              >
                <option value="" className="bg-[#08162b]">
                  All Active Zones
                </option>
                {areas.map((area) => (
                  <option key={area._id} value={area.name} className="bg-[#08162b]">
                    {area.name} ({area.city})
                  </option>
                ))}
              </select>
            </div>

            {/* Submit Button */}
            <div className="md:col-span-2 flex justify-end">
              <button
                type="submit"
                className="nw-btn-green w-full !min-h-[43px] !px-5 cursor-pointer"
              >
                <span>Check Stream</span>
              </button>
            </div>
          </div>
        </motion.form>

        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 px-1 text-[10.5px] text-[#7890ac]">
          <span>One connected circular ecosystem. Every kilogram accounted for.</span>
          <span className="inline-flex items-center gap-1.5 uppercase tracking-[1.4px] text-[9.5px] text-[#90a7c4]">
            <ShieldCheck className="h-3.5 w-3.5 text-brand-green" />
            Live Catalog Driven by MongoDB
          </span>
        </div>
      </div>
    </div>
  );
}
