'use client';

import { useEffect, useState, type FormEvent } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  CheckCircle2,
  Scale,
  Search,
  ShieldCheck,
  Truck,
} from 'lucide-react';
import { useAuth } from '@/providers/auth-provider';
import { ROLE_REDIRECTS, type ServiceArea, type WasteCategory } from '@/types';

interface HeroSectionProps {
  categories: WasteCategory[];
  areas: ServiceArea[];
}

const HERO_SLIDES = [
  {
    id: 'slide-1',
    image: '/hero-image.jpg',
    eyebrow: 'Responsible Collection · Reliable Service',
    titleLead: 'Waste handled',
    titleAccent: 'better.',
    description:
      'Scheduled doorstep waste pickups, calibrated per-kilogram billing, field operator dispatch, and verifiable closed-loop recycling for households and businesses.',
  },
  {
    id: 'slide-2',
    image:
      'https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?auto=format&fit=crop&w=2000&q=85',
    eyebrow: 'A Practical Path to Circularity',
    titleLead: 'Turning waste into',
    titleAccent: 'opportunity.',
    description:
      'Every collected kilogram is weighed on site, locked to transparent unit-price snapshots, and sorted into certified recyclable streams.',
  },
  {
    id: 'slide-3',
    image:
      'https://images.unsplash.com/photo-1604187351574-c75ca79f5807?auto=format&fit=crop&w=2000&q=85',
    eyebrow: 'Local Operators · Measurable Impact',
    titleLead: 'Cleaner communities,',
    titleAccent: 'together.',
    description:
      'Track your requests in real time from approval to certified Material Recovery Facility processing—with zero guesswork.',
  },
] as const;

const TRUST_PILLARS = [
  {
    title: 'Locked Price Snapshots',
    sub: 'Per-kg rates protected at booking time',
    icon: ShieldCheck,
  },
  {
    title: 'Reliable Scheduled Pickups',
    sub: 'Dispatched to verified field operators',
    icon: Truck,
  },
  {
    title: 'Mass-Balance Verified',
    sub: '100% of collected weight accounted for',
    icon: Scale,
  },
] as const;

export function HeroSection({ categories, areas }: HeroSectionProps) {
  const router = useRouter();
  const { user } = useAuth();

  const [slideIdx, setSlideIdx] = useState(0);
  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedArea, setSelectedArea] = useState('');

  useEffect(() => {
    const timer = window.setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 6800);
    return () => window.clearInterval(timer);
  }, []);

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

  const activeSlide = HERO_SLIDES[slideIdx];

  return (
    <div className="relative">
      {/* Full-Bleed Cinematic Hero with 3-Slide Ken Burns Crossfade */}
      <section className="relative min-h-[620px] lg:min-h-[700px] w-full overflow-hidden bg-forest-darker flex items-center">
        <AnimatePresence mode="sync">
          <motion.div
            key={activeSlide.id}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.1, ease: 'easeInOut' }}
            className="absolute inset-0"
          >
            <Image
              src={activeSlide.image}
              alt={activeSlide.eyebrow}
              fill
              priority={slideIdx === 0}
              sizes="100vw"
              className="object-cover object-[center_56%] animate-ken-burns"
            />
          </motion.div>
        </AnimatePresence>

        {/* Directional Forest-Green Scrim (donor-self .hero-overlay) */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(90deg, rgba(2, 36, 20, 0.94) 0%, rgba(4, 65, 36, 0.74) 46%, rgba(4, 65, 36, 0.22) 100%)',
          }}
        />

        <div className="nw-container relative z-10 py-20 lg:py-28">
          <div className="max-w-[740px] space-y-6">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeSlide.id}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.45, ease: [0.2, 0.75, 0.25, 1] }}
                className="space-y-5"
              >
                <span className="nw-eyebrow nw-eyebrow-light">
                  {activeSlide.eyebrow}
                </span>

                <h1 className="font-extrabold text-[48px] sm:text-[68px] xl:text-[86px] leading-[0.97] tracking-[-0.055em] text-white">
                  {activeSlide.titleLead}{' '}
                  <span className="text-eco-lime">{activeSlide.titleAccent}</span>
                </h1>

                <p className="max-w-[540px] text-base sm:text-[17px] leading-[1.75] text-white/80 font-normal">
                  {activeSlide.description}
                </p>
              </motion.div>
            </AnimatePresence>

            {/* Primary & Ghost CTAs */}
            <div className="flex flex-col sm:flex-row sm:items-center gap-3.5 pt-2">
              <Link
                href={pickupHref}
                className="nw-btn-green !min-h-[52px] !px-7 !text-[13.5px]"
              >
                <span>Request Waste Pickup</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/services"
                className="nw-btn-ghost-light !min-h-[52px] !px-7 !text-[13.5px]"
              >
                <span>Explore Services</span>
              </Link>
            </div>

            {/* Live Catalog Pill Row */}
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-2 text-xs font-semibold text-white/75">
              <span className="inline-flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-eco-lime" />
                {categories.length || 5} Active Waste Streams
              </span>
              <span className="inline-flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-eco-lime" />
                {areas.length || 4} Connected Service Zones
              </span>
              <span className="inline-flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-eco-lime" />
                Verified Stripe Billing
              </span>
            </div>
          </div>

          {/* Bottom Slide Dots + Scroll Cue (donor-self .slide-dot) */}
          <div className="mt-14 flex items-center justify-between">
            <div className="flex items-center gap-2.5" role="tablist" aria-label="Hero slides">
              {HERO_SLIDES.map((slide, idx) => {
                const active = idx === slideIdx;
                return (
                  <button
                    key={slide.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    aria-label={`Show slide ${idx + 1}`}
                    onClick={() => setSlideIdx(idx)}
                    className={`h-1 transition-all duration-300 cursor-pointer ${
                      active
                        ? 'w-16 bg-eco-lime'
                        : 'w-8 bg-white/35 hover:bg-white/60'
                    }`}
                  />
                );
              })}
            </div>

            <div className="hidden sm:flex items-center gap-3 text-[10.5px] font-extrabold uppercase tracking-[0.18em] text-white/70">
              <span>Scroll to Discover</span>
              <span className="h-px w-10 bg-eco-lime" />
            </div>
          </div>
        </div>
      </section>

      {/* Vibrant Eco-Lime Trust Strip (donor-self bg-brand-lime band) */}
      <div className="relative z-20 bg-eco-lime text-forest-deep -mt-px">
        <div className="nw-container grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-[#043d23]/15">
          {TRUST_PILLARS.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <div
                key={pillar.title}
                className="flex items-center gap-3.5 py-5 md:px-6 first:md:pl-0 last:md:pr-0"
              >
                <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-sm bg-[#043d23]/10 text-forest-deep">
                  <Icon className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-sm font-extrabold tracking-[-0.01em] text-forest-deep">
                    {pillar.title}
                  </p>
                  <p className="text-xs font-medium text-forest-deep/75">
                    {pillar.sub}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Architectural Quick Stream & Zone Lookup Bar */}
      <div className="bg-eco-mist border-b border-line py-5">
        <div className="nw-container">
          <form
            onSubmit={handleQuickLookup}
            className="grid grid-cols-1 md:grid-cols-12 items-center gap-3 rounded-sm border border-line bg-white p-3 shadow-card-rest"
          >
            <div className="md:col-span-5 flex items-center gap-2.5 md:border-r md:border-line md:pr-4 px-2">
              <Search className="h-4 w-4 text-forest-mid shrink-0" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search accepted item (PET bottles, cardboard, laptop)..."
                className="w-full bg-transparent text-xs font-medium text-forest placeholder:text-ink-subtle focus:outline-none py-1.5"
              />
            </div>

            <div className="md:col-span-3 md:border-r md:border-line px-2">
              <label className="block text-[9px] font-extrabold uppercase tracking-[0.15em] text-forest-mid">
                Waste Stream
              </label>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                aria-label="Filter by waste category"
                className="w-full bg-transparent text-xs font-bold text-forest focus:outline-none py-0.5 cursor-pointer"
              >
                <option value="">All Active Categories</option>
                {categories.map((cat) => (
                  <option key={cat._id} value={cat.slug}>
                    {cat.name} (${cat.pricePerKg.toFixed(2)}/kg)
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-2 px-2">
              <label className="block text-[9px] font-extrabold uppercase tracking-[0.15em] text-forest-mid">
                Service Zone
              </label>
              <select
                value={selectedArea}
                onChange={(e) => setSelectedArea(e.target.value)}
                aria-label="Filter by service area"
                className="w-full bg-transparent text-xs font-bold text-forest focus:outline-none py-0.5 cursor-pointer"
              >
                <option value="">All Active Zones</option>
                {areas.map((area) => (
                  <option key={area._id} value={area.name}>
                    {area.name} ({area.city})
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-2">
              <button
                type="submit"
                className="nw-btn-dark w-full !min-h-[42px] !px-4 !py-2 !text-xs cursor-pointer"
              >
                <span>Check Stream</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
