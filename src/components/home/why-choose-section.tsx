'use client';

import Image from 'next/image';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Building2,
  Check,
  Cpu,
  Home,
  Store,
} from 'lucide-react';

const CHECK_POINTS = [
  'Unit-price snapshots locked on submission',
  'Backend-computed actual-weight fees',
  'Idempotent raw-body Stripe verification',
  'Exact mass-balance recycling validation',
] as const;

const IMPACT_STATS = [
  { value: '98.4%', label: 'Scheduled pickup reliability' },
  { value: '12k+', label: 'Kilograms diverted from landfill' },
  { value: '0.1 kg', label: 'Calibrated weighing resolution' },
  { value: '24/7', label: 'Portal & Gemini AI support' },
] as const;

const SECTORS = [
  {
    title: 'Households & Estates',
    detail:
      'Convenient multi-stream doorstep pickups for apartments, gated communities, and family homes.',
    icon: Home,
  },
  {
    title: 'Offices & Campuses',
    detail:
      'Scheduled paper, corrugated packaging, and IT e-waste recovery with full audit receipts.',
    icon: Building2,
  },
  {
    title: 'Retail & Hospitality',
    detail:
      'High-frequency glass, aluminum, and rigid plastic collection tailored to commercial volumes.',
    icon: Store,
  },
  {
    title: 'Electronics & E-Waste',
    detail:
      'Certified dismantling and precious-metal recovery for retired laptops, cables, and appliances.',
    icon: Cpu,
  },
] as const;

export function WhyChooseSection() {
  return (
    <div>
      {/* Editorial Asymmetric 2-Column About/Why Split (donor-self #about) */}
      <section className="bg-white py-24 lg:py-28">
        <div className="nw-container grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-20 items-center">
          {/* Left Framed Image + Floating Dark Forest Metric Card */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.55 }}
            className="lg:col-span-6 relative pb-6 sm:pb-10"
          >
            <div className="relative w-full sm:w-[90%] h-[420px] sm:h-[500px] bg-eco-light p-3">
              <div className="relative h-full w-full overflow-hidden group">
                <Image
                  src="/hero-image.jpg"
                  alt="NexWaste precision collection fleet"
                  fill
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover object-[70%_center] transition-transform duration-700 group-hover:scale-105"
                />
              </div>
            </div>

            {/* Overlapping Dark Metric Card */}
            <div className="hidden sm:block absolute bottom-0 right-2 w-60 bg-forest p-6 text-white shadow-shell">
              <p className="text-4xl font-extrabold tracking-tight text-eco-lime">
                100%
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-white/85 font-medium">
                Mass-balance verified across every collected and recycled stream.
              </p>
            </div>
          </motion.div>

          {/* Right Editorial Copy */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.55 }}
            className="lg:col-span-6 space-y-6"
          >
            <span className="nw-eyebrow">Why Choose NexWaste</span>
            <h2 className="font-extrabold text-[36px] sm:text-[52px] leading-[1.04] tracking-[-0.045em] text-forest">
              Waste management that works{' '}
              <span className="text-eco-lime">for everyone.</span>
            </h2>
            <p className="text-[17px] leading-[1.75] text-ink-body font-medium">
              Conventional waste collection relies on opaque flat fees and
              unverified disposal. NexWaste engineers fairness and transparency
              into every step.
            </p>
            <p className="text-sm leading-[1.8] text-ink-muted">
              From locked unit-price snapshots when you book to calibrated on-site
              weighing and certified Material Recovery Facility logs, households
              and businesses see exactly where their resources go.
            </p>

            {/* 2x2 Mint Checkmark Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-2">
              {CHECK_POINTS.map((point) => (
                <div key={point} className="flex items-center gap-3">
                  <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-eco-light text-forest-mid">
                    <Check className="h-4 w-4 stroke-[2.5]" />
                  </span>
                  <span className="text-xs font-bold text-forest">{point}</span>
                </div>
              ))}
            </div>

            <div className="pt-3">
              <Link href="/about" className="nw-text-link">
                <span>Discover our operating approach</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Deep Forest 4-Column Impact Stats Band (donor-self stats bar) */}
      <section className="bg-forest text-white">
        <div className="nw-container grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 divide-x divide-white/15">
          {IMPACT_STATS.map((stat, idx) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: idx * 0.06 }}
              className="py-12 px-6 text-center"
            >
              <p className="font-extrabold text-4xl sm:text-5xl tracking-[-0.04em] text-eco-lime">
                {stat.value}
              </p>
              <p className="mt-2 text-xs sm:text-sm font-semibold text-white/80">
                {stat.label}
              </p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Seamless 1px-Bordered Sectors Matrix with Full Dark-Forest Hover Flip (donor-self #industries) */}
      <section className="bg-white py-24 lg:py-28">
        <div className="nw-container space-y-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="space-y-3 max-w-xl">
              <span className="nw-eyebrow">Who We Serve</span>
              <h2 className="font-extrabold text-[36px] sm:text-[50px] leading-[1.04] tracking-[-0.045em] text-forest">
                Built for every{' '}
                <span className="text-eco-lime">community sector.</span>
              </h2>
            </div>

            <Link href="/services" className="nw-text-link self-start md:self-auto">
              <span>Explore service plans</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border border-line-card divide-y sm:divide-y-0 sm:divide-x divide-line-card">
            {SECTORS.map((sector) => {
              const Icon = sector.icon;
              return (
                <Link
                  key={sector.title}
                  href="/services"
                  className="group bg-white p-8 flex flex-col justify-between min-h-[255px] transition-all duration-300 hover:bg-forest hover:-translate-y-1.5 hover:shadow-card-lift"
                >
                  <div className="space-y-4">
                    <span className="inline-flex h-12 w-12 items-center justify-center bg-eco-light text-forest transition-colors duration-300 group-hover:bg-white/15 group-hover:text-eco-lime">
                      <Icon className="h-5 w-5" />
                    </span>
                    <h3 className="font-extrabold text-[19px] tracking-[-0.02em] text-forest group-hover:text-white transition-colors">
                      {sector.title}
                    </h3>
                    <p className="text-xs leading-relaxed text-ink-muted group-hover:text-white/80 transition-colors">
                      {sector.detail}
                    </p>
                  </div>

                  <span className="pt-6 inline-flex items-center gap-1.5 text-xs font-extrabold text-forest-mid group-hover:text-eco-lime transition-colors">
                    <span>Explore solutions</span>
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
