'use client';

import { useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  BarChart3,
  Building2,
  CheckCircle2,
  Compass,
  Factory,
  MapPin,
  Quote,
  Shield,
  Truck,
  UserCheck,
} from 'lucide-react';
import type { RecyclingCenter, ServiceArea } from '@/types';

interface CoverageAndPreviewSectionProps {
  areas: ServiceArea[];
  centers: RecyclingCenter[];
}

const PIN_POSITIONS = [
  { x: '26%', y: '38%' },
  { x: '52%', y: '28%' },
  { x: '68%', y: '56%' },
  { x: '38%', y: '68%' },
  { x: '78%', y: '34%' },
  { x: '18%', y: '62%' },
] as const;

const WORKSPACE_TABS = [
  {
    id: 'customer',
    code: '01',
    label: 'Customer Portal',
    role: 'CUSTOMER',
    route: '/dashboard',
    headline: 'Multi-Stream Pickup Wizard & Live Timeline',
    kpis: [
      { label: 'Active Requests', value: '03', accent: 'text-white' },
      { label: 'Waste Diverted', value: '84.5 kg', accent: 'text-eco-lime' },
      { label: 'Verified Paid', value: '$196.40', accent: 'text-white' },
    ],
    highlights: [
      'Select multiple active categories in one guided 5-step pickup form',
      'Track visual status timeline from REQUESTED through COMPLETED',
      'Pay exact weighed fees via Stripe Checkout and view transaction receipts',
    ],
  },
  {
    id: 'operator',
    code: '02',
    label: 'Operator Console',
    role: 'OPERATOR',
    route: '/operator/dashboard',
    headline: 'Assigned Route Scheduling, Weighing & Mass-Balance Sorting',
    kpis: [
      { label: 'Assigned Queue', value: '08', accent: 'text-white' },
      { label: 'Today Scheduled', value: '04', accent: 'text-eco-lime' },
      { label: 'Collected Mass', value: '412.0 kg', accent: 'text-white' },
    ],
    highlights: [
      'Confirm pickup dates & time slots strictly for your own assigned requests',
      'Record actual collected kilograms & optional Cloudinary proof photos',
      'Log recyclable vs. non-recyclable weights linked to certified recycling centers',
    ],
  },
  {
    id: 'admin',
    code: '03',
    label: 'Admin Command',
    role: 'ADMIN',
    route: '/admin/dashboard',
    headline: 'Platform Dispatch, Catalog Pricing & MongoDB Aggregations',
    kpis: [
      { label: 'Recovery Rate', value: '81.4%', accent: 'text-eco-lime' },
      { label: 'Active Operators', value: '12', accent: 'text-white' },
      { label: 'Monthly Revenue', value: '$4,820', accent: 'text-white' },
    ],
    highlights: [
      'Approve requests, assign or reassign active Operators, or reject with reason',
      'Manage Waste Categories, Service Areas & Recycling Centers with soft-deactivation',
      'Monitor 7 live MongoDB aggregation charts across revenue, zones & centers',
    ],
  },
] as const;

const TESTIMONIALS = [
  {
    initials: 'DR',
    name: 'David Reynolds',
    role: 'Facilities Director · Harborview Commercial Tower',
    quote:
      'Switching to NexWaste gave our building verifiable diversion metrics overnight. We only pay for calibrated kilograms collected, and our tenants love seeing real recycling proof.',
  },
  {
    initials: 'AR',
    name: 'Amina Rahman',
    role: 'Homeowner · Greenwood Heights',
    quote:
      'Booking multi-category pickups for cardboard, glass, and old electronics takes less than two minutes. Knowing my per-kg price is locked when I submit makes billing completely stress-free.',
  },
  {
    initials: 'LC',
    name: 'Lucas Chen',
    role: 'Sustainability Lead · Northside Roasters',
    quote:
      'The combination of scheduled operator dispatch, Stripe receipts, and mass-balance MRF reporting turned our weekly packaging waste into an audited sustainability asset.',
  },
] as const;

export function CoverageAndPreviewSection({
  areas,
  centers,
}: CoverageAndPreviewSectionProps) {
  const [activeZoneIdx, setActiveZoneIdx] = useState(0);
  const [activeTabIdx, setActiveTabIdx] = useState(0);
  const [testimonialIdx, setTestimonialIdx] = useState(0);

  const displayAreas: ServiceArea[] =
    areas.length > 0
      ? areas
      : [
          {
            _id: 'fallback-1',
            name: 'Downtown Core',
            city: 'Metro City',
            description: 'Central business district & residential towers.',
            isActive: true,
            createdAt: '',
            updatedAt: '',
          },
          {
            _id: 'fallback-2',
            name: 'Greenwood Heights',
            city: 'Metro City',
            description: 'East Metro residential neighborhoods.',
            isActive: true,
            createdAt: '',
            updatedAt: '',
          },
        ];

  const selectedArea = displayAreas[activeZoneIdx] ?? displayAreas[0];
  const currentTab = WORKSPACE_TABS[activeTabIdx];
  const activeTestimonial = TESTIMONIALS[testimonialIdx];

  return (
    <>
      {/* Interactive Service Coverage Map & Zones */}
      <section className="bg-white py-24 lg:py-28">
        <div className="nw-container space-y-12">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="space-y-3 max-w-2xl">
              <span className="nw-eyebrow">Coverage &amp; Recovery Hubs</span>
              <h2 className="font-extrabold text-[36px] sm:text-[50px] leading-[1.04] tracking-[-0.045em] text-forest">
                Mapping operations,{' '}
                <span className="text-eco-lime">zone by zone.</span>
              </h2>
            </div>

            <p className="max-w-md text-sm leading-relaxed text-ink-muted">
              Collection requests are validated dynamically against live
              Admin-managed service areas and routed to certified material
              recovery facilities.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7">
            {/* Dark Forest Vector Coverage Map */}
            <div
              className="lg:col-span-7 relative min-h-[390px] rounded-xs border border-forest/20 p-6 overflow-hidden flex flex-col justify-between shadow-shell"
              style={{
                background:
                  'radial-gradient(at 18% 25%, #0b6337, transparent 55%), linear-gradient(135deg, #043d23 0%, #032615 100%)',
              }}
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 800 450"
                className="pointer-events-none absolute inset-0 h-full w-full opacity-25"
              >
                <defs>
                  <pattern
                    id="nw-forest-grid"
                    width="48"
                    height="48"
                    patternUnits="userSpaceOnUse"
                  >
                    <path
                      d="M 48 0 L 0 0 0 48"
                      fill="none"
                      stroke="#65b741"
                      strokeWidth="0.5"
                    />
                  </pattern>
                </defs>
                <rect width="800" height="450" fill="url(#nw-forest-grid)" />
                <path
                  d="M40,340 Q220,240 410,275 T760,150"
                  fill="none"
                  stroke="#65b741"
                  strokeWidth="1.5"
                  strokeDasharray="6 6"
                />
              </svg>

              <div className="relative z-10 flex items-start justify-between text-white">
                <div>
                  <span className="inline-flex items-center gap-2 text-[10.5px] font-extrabold uppercase tracking-[0.16em] text-eco-lime">
                    <span className="h-2 w-2 rounded-full bg-eco-lime animate-ping" />
                    Metro Operations Grid
                  </span>
                  <p className="mt-1 font-mono text-xs text-white/75">
                    {displayAreas.length} Active Zones · {centers.length || 3} Certified MRF Hubs
                  </p>
                </div>

                <span className="inline-flex items-center gap-1.5 rounded-xs border border-white/20 bg-white/10 px-2.5 py-1 font-mono text-xs text-white">
                  <Compass className="h-3.5 w-3.5 text-eco-lime" />
                  N ↑
                </span>
              </div>

              {/* Clickable Zone Pins */}
              <div className="relative z-10 my-auto h-52 w-full">
                {displayAreas.slice(0, 6).map((area, idx) => {
                  const pos = PIN_POSITIONS[idx % PIN_POSITIONS.length];
                  const isActive = idx === activeZoneIdx;
                  return (
                    <button
                      key={area._id}
                      type="button"
                      onClick={() => setActiveZoneIdx(idx)}
                      style={{ left: pos.x, top: pos.y }}
                      className="absolute -translate-x-1/2 -translate-y-1/2 group cursor-pointer focus:outline-none"
                    >
                      <span
                        className={`relative flex h-4 w-4 items-center justify-center rounded-full transition-transform duration-300 ${
                          isActive ? 'scale-125' : 'group-hover:scale-110'
                        }`}
                      >
                        <span
                          className={`absolute inline-flex h-full w-full rounded-full opacity-75 ${
                            isActive ? 'bg-eco-lime animate-ping' : 'bg-white/40'
                          }`}
                        />
                        <span
                          className={`relative inline-flex h-3 w-3 rounded-full border-2 border-forest-darker ${
                            isActive ? 'bg-eco-lime' : 'bg-white'
                          }`}
                        />
                      </span>
                      <span
                        className={`mt-1.5 block whitespace-nowrap rounded-xs px-2.5 py-0.5 text-[11px] font-bold border transition-colors ${
                          isActive
                            ? 'bg-eco-lime border-eco-lime text-forest-deep shadow-lg'
                            : 'bg-forest-darker/90 border-white/25 text-white group-hover:border-eco-lime'
                        }`}
                      >
                        {area.name}
                      </span>
                    </button>
                  );
                })}
              </div>

              {selectedArea && (
                <div className="relative z-10 rounded-xs border border-white/20 bg-white/10 p-4 backdrop-blur-md flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-white">
                  <div>
                    <div className="flex items-center gap-2">
                      <MapPin className="h-4 w-4 text-eco-lime" />
                      <span className="font-extrabold text-base">
                        {selectedArea.name}
                      </span>
                      <span className="bg-eco-lime text-forest-deep px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-[0.12em]">
                        {selectedArea.city}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-white/80">
                      {selectedArea.description ||
                        'Active residential and commercial waste collection zone.'}
                    </p>
                  </div>
                  <Link
                    href="/services"
                    className="shrink-0 text-xs font-extrabold text-eco-lime hover:underline inline-flex items-center gap-1"
                  >
                    <span>Zone Details</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              )}
            </div>

            {/* Right Zone Selector List */}
            <div className="lg:col-span-5 flex flex-col justify-between space-y-5">
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs font-extrabold uppercase tracking-[0.14em] text-forest">
                  <span>Connected Service Zones</span>
                  <span className="text-forest-mid">
                    {String(displayAreas.length).padStart(2, '0')} ACTIVE
                  </span>
                </div>

                <div className="space-y-2.5">
                  {displayAreas.slice(0, 4).map((area, idx) => {
                    const isActive = idx === activeZoneIdx;
                    return (
                      <button
                        key={area._id}
                        type="button"
                        onClick={() => setActiveZoneIdx(idx)}
                        className={`w-full text-left rounded-xs border p-4 flex items-center justify-between gap-3 transition-all cursor-pointer ${
                          isActive
                            ? 'border-forest bg-forest text-white shadow-card-rest'
                            : 'border-line bg-eco-mist/70 text-forest hover:border-forest-mid'
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span
                            className={`inline-flex h-10 w-10 shrink-0 items-center justify-center ${
                              isActive
                                ? 'bg-white/15 text-eco-lime'
                                : 'bg-eco-light text-forest'
                            }`}
                          >
                            <Building2 className="h-4 w-4" />
                          </span>
                          <div className="min-w-0">
                            <h4 className="font-extrabold text-sm truncate">
                              {area.name}
                            </h4>
                            <p
                              className={`text-xs truncate ${
                                isActive ? 'text-white/75' : 'text-ink-muted'
                              }`}
                            >
                              {area.city}
                            </p>
                          </div>
                        </div>
                        <span
                          className={`inline-flex items-center gap-1.5 text-[11px] font-bold shrink-0 ${
                            isActive ? 'text-eco-lime' : 'text-forest-mid'
                          }`}
                        >
                          <span className="h-2 w-2 rounded-full bg-eco-lime" />
                          Active
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {centers.length > 0 && (
                <div className="rounded-xs border border-line bg-eco-mist p-5 space-y-3">
                  <div className="flex items-center justify-between text-xs font-extrabold uppercase tracking-[0.14em] text-forest">
                    <span>Certified Sorting Facilities</span>
                    <Factory className="h-4 w-4 text-forest-mid" />
                  </div>
                  <div className="space-y-2">
                    {centers.slice(0, 3).map((center) => (
                      <div
                        key={center._id}
                        className="flex items-center justify-between gap-2 text-xs"
                      >
                        <span className="truncate font-bold text-forest">
                          {center.name}
                        </span>
                        <span className="bg-eco-light text-forest px-2 py-0.5 text-[10px] font-extrabold shrink-0">
                          MRF Verified
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Interactive 3-Role Workspace Preview */}
      <section className="bg-eco-mist border-t border-line py-24 lg:py-28">
        <div className="nw-container space-y-9">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="space-y-3 max-w-2xl">
              <span className="nw-eyebrow">The Platform, In Practice</span>
              <h2 className="font-extrabold text-[36px] sm:text-[50px] leading-[1.04] tracking-[-0.045em] text-forest">
                One ecosystem.{' '}
                <span className="text-eco-lime">Three role workspaces.</span>
              </h2>
            </div>

            <p className="max-w-md text-sm leading-relaxed text-ink-muted">
              Switch across Customer, Operator, and Admin views to preview how
              role-isolated dashboards coordinate every pickup end-to-end.
            </p>
          </div>

          <div className="flex overflow-x-auto border-b border-line gap-2">
            {WORKSPACE_TABS.map((tab, idx) => {
              const active = idx === activeTabIdx;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTabIdx(idx)}
                  className={`px-5 py-3 text-xs font-extrabold whitespace-nowrap border-b-2 transition-colors cursor-pointer ${
                    active
                      ? 'border-forest text-forest bg-white'
                      : 'border-transparent text-ink-muted hover:text-forest'
                  }`}
                >
                  <span className="font-mono mr-2 text-[11px] text-forest-mid">
                    {tab.code}
                  </span>
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="rounded-sm border border-forest/20 bg-canvas-shell text-white overflow-hidden shadow-shell">
            <div className="h-10 bg-canvas-topbar border-b border-white/10 px-4 flex items-center justify-between text-xs">
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-[#e5534b]" />
                <span className="h-2.5 w-2.5 rounded-full bg-[#e5c94b]" />
                <span className="h-2.5 w-2.5 rounded-full bg-[#65b741]" />
              </div>
              <span className="font-mono text-[11px] text-white/70">
                workspace.nexwaste.com{currentTab.route}
              </span>
              <span className="text-[10px] font-extrabold uppercase tracking-[0.15em] text-eco-lime">
                Interactive Preview
              </span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12">
              <div className="hidden lg:flex lg:col-span-3 flex-col justify-between bg-[#042419] border-r border-white/10 p-5">
                <div className="space-y-4">
                  <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-white/55">
                    Workspace 1.0
                  </p>
                  <div className="space-y-1.5">
                    {WORKSPACE_TABS.map((tab, idx) => {
                      const active = idx === activeTabIdx;
                      const Icon =
                        idx === 0 ? UserCheck : idx === 1 ? Truck : BarChart3;
                      return (
                        <button
                          key={tab.id}
                          type="button"
                          onClick={() => setActiveTabIdx(idx)}
                          className={`w-full flex items-center gap-2.5 rounded-xs px-3 py-2.5 text-xs font-bold transition-colors cursor-pointer ${
                            active
                              ? 'bg-eco-lime text-forest-deep'
                              : 'text-white/75 hover:text-white hover:bg-white/10'
                          }`}
                        >
                          <Icon className="h-4 w-4" />
                          <span>{tab.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="rounded-xs border border-white/15 bg-white/5 p-3 text-xs space-y-1">
                  <div className="flex items-center gap-1.5 text-eco-lime font-extrabold">
                    <Shield className="h-3.5 w-3.5" />
                    <span>RBAC: {currentTab.role}</span>
                  </div>
                  <p className="text-[11px] text-white/65">
                    Protected by verifyJWT + requireRole
                  </p>
                </div>
              </div>

              <motion.div
                key={currentTab.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.24 }}
                className="lg:col-span-9 p-6 sm:p-9 space-y-6"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <span className="text-[10.5px] font-extrabold uppercase tracking-[0.16em] text-eco-lime">
                      {currentTab.role} WORKSPACE
                    </span>
                    <h3 className="mt-1 text-2xl font-extrabold tracking-tight text-white">
                      {currentTab.headline}
                    </h3>
                  </div>
                  <Link
                    href="/login"
                    className="nw-btn-green !min-h-[42px] !px-5 !py-2 !text-xs self-start"
                  >
                    <span>Try Live Demo</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {currentTab.kpis.map((kpi) => (
                    <div
                      key={kpi.label}
                      className="rounded-xs border border-white/15 bg-white/5 p-4"
                    >
                      <p className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-white/65">
                        {kpi.label}
                      </p>
                      <p className={`mt-1.5 text-3xl font-extrabold ${kpi.accent}`}>
                        {kpi.value}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="rounded-xs border border-white/10 bg-white/5 p-5 space-y-3">
                  <p className="text-[10.5px] font-extrabold uppercase tracking-[0.14em] text-eco-light">
                    Key Capabilities in This Workspace
                  </p>
                  <ul className="space-y-2.5">
                    {currentTab.highlights.map((bullet) => (
                      <li
                        key={bullet}
                        className="flex items-start gap-2.5 text-xs text-white/85"
                      >
                        <CheckCircle2 className="h-4 w-4 text-eco-lime shrink-0 mt-0.5" />
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </section>

      {/* Eco-Light Working Customer Testimonials Carousel (donor-self bg-eco-light) */}
      <section className="bg-eco-light py-24 lg:py-28">
        <div className="nw-container grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          <div className="lg:col-span-5 space-y-6">
            <span className="nw-eyebrow">Community Stories</span>
            <h2 className="font-extrabold text-[36px] sm:text-[50px] leading-[1.04] tracking-[-0.045em] text-forest">
              Trusted to keep communities{' '}
              <span className="text-forest-mid">clean &amp; moving.</span>
            </h2>
            <p className="text-sm leading-relaxed text-forest/80">
              Households, commercial towers, and local businesses rely on
              NexWaste for punctual pickups and verifiable recycling outcomes.
            </p>

            <div className="flex items-center gap-3 pt-2">
              <button
                type="button"
                aria-label="Previous testimonial"
                onClick={() =>
                  setTestimonialIdx(
                    (prev) =>
                      (prev - 1 + TESTIMONIALS.length) % TESTIMONIALS.length
                  )
                }
                className="inline-flex h-12 w-12 items-center justify-center rounded-full border border-forest/25 text-forest hover:bg-forest hover:text-white transition-colors cursor-pointer"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                aria-label="Next testimonial"
                onClick={() =>
                  setTestimonialIdx((prev) => (prev + 1) % TESTIMONIALS.length)
                }
                className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-forest text-white hover:bg-forest-deep transition-colors cursor-pointer"
              >
                <ArrowRight className="h-4 w-4" />
              </button>
              <span className="ml-2 font-mono text-xs font-extrabold text-forest">
                0{testimonialIdx + 1} / 0{TESTIMONIALS.length}
              </span>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="bg-white p-8 sm:p-12 shadow-shell border border-forest/10 min-h-[290px] flex flex-col justify-between">
              <Quote className="h-10 w-10 text-eco-lime mb-4" />

              <AnimatePresence mode="wait">
                <motion.div
                  key={activeTestimonial.name}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.25 }}
                  className="space-y-6"
                >
                  <blockquote className="font-semibold text-xl sm:text-2xl leading-[1.5] tracking-[-0.02em] text-forest">
                    “{activeTestimonial.quote}”
                  </blockquote>

                  <div className="flex items-center gap-3.5 pt-4 border-t border-line-card">
                    <span className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-eco-light font-extrabold text-sm text-forest">
                      {activeTestimonial.initials}
                    </span>
                    <div>
                      <p className="font-extrabold text-sm text-forest">
                        {activeTestimonial.name}
                      </p>
                      <p className="text-xs text-ink-muted">
                        {activeTestimonial.role}
                      </p>
                    </div>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
