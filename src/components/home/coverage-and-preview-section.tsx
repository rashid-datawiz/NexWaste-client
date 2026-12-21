'use client';

import { useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  BarChart3,
  Building2,
  CheckCircle2,
  Compass,
  Factory,
  Leaf,
  MapPin,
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
      { label: 'Active Requests', value: '03', accent: 'text-ink' },
      { label: 'Waste Diverted', value: '84.5 kg', accent: 'text-brand-mint' },
      { label: 'Verified Paid', value: '$196.40', accent: 'text-ink' },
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
      { label: 'Assigned Queue', value: '08', accent: 'text-ink' },
      { label: 'Today Scheduled', value: '04', accent: 'text-brand-mint' },
      { label: 'Collected Mass', value: '412.0 kg', accent: 'text-ink' },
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
      { label: 'Recovery Rate', value: '81.4%', accent: 'text-brand-mint' },
      { label: 'Active Operators', value: '12', accent: 'text-ink' },
      { label: 'Monthly Revenue', value: '$4,820', accent: 'text-ink' },
    ],
    highlights: [
      'Approve requests, assign or reassign active Operators, or reject with reason',
      'Manage Waste Categories, Service Areas & Recycling Centers with soft-deactivation',
      'Monitor 7 live MongoDB aggregation charts across revenue, zones & centers',
    ],
  },
] as const;

export function CoverageAndPreviewSection({
  areas,
  centers,
}: CoverageAndPreviewSectionProps) {
  const [activeZoneIdx, setActiveZoneIdx] = useState(0);
  const [activeTabIdx, setActiveTabIdx] = useState(0);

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

  return (
    <>
      {/* ADDITIONAL SECTION 1: Interactive Coverage Map & Active Zones (Figma .coverage-section) */}
      <section className="bg-canvas-band/60 border-t border-[#15253e] py-20 lg:py-24">
        <div className="nw-container space-y-10">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="space-y-2.5">
              <span className="nw-eyebrow">Active Coverage &amp; Recovery Hubs</span>
              <h2 className="font-display font-medium text-[36px] sm:text-[46px] leading-[1.08] tracking-[-0.9px] text-ink">
                Mapping Operations,{' '}
                <em className="font-normal text-[#c8cfd8]">Zone by Zone.</em>
              </h2>
            </div>

            <p className="max-w-md text-[12.5px] leading-[1.85] text-ink-muted">
              Collection requests are validated dynamically against live
              Admin-managed service areas and routed to certified material
              recovery facilities.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7">
            {/* Interactive Dark Vector Map Card */}
            <div
              className="lg:col-span-7 relative min-h-[380px] rounded-[8px] border border-[#223756] p-6 overflow-hidden flex flex-col justify-between"
              style={{
                background:
                  'radial-gradient(at 15% 25%, #182b48, rgba(0,0,0,0) 55%), radial-gradient(at 90% 60%, #0c1e3a, #0b182c 80%)',
              }}
            >
              {/* Subtle Topographic Grid SVG */}
              <svg
                aria-hidden="true"
                viewBox="0 0 800 450"
                className="pointer-events-none absolute inset-0 h-full w-full opacity-25"
              >
                <defs>
                  <pattern
                    id="nw-map-grid"
                    width="50"
                    height="50"
                    patternUnits="userSpaceOnUse"
                  >
                    <path
                      d="M 50 0 L 0 0 0 50"
                      fill="none"
                      stroke="#355982"
                      strokeWidth="0.7"
                    />
                  </pattern>
                </defs>
                <rect width="800" height="450" fill="url(#nw-map-grid)" />
                <path
                  d="M40,340 Q220,240 410,275 T760,150"
                  fill="none"
                  stroke="#39d754"
                  strokeWidth="1.4"
                  strokeDasharray="6 6"
                />
                <path
                  d="M120,90 Q320,190 520,160 T750,330"
                  fill="none"
                  stroke="#2a8bf2"
                  strokeWidth="1.2"
                  strokeDasharray="4 6"
                />
              </svg>

              {/* Map Top Telemetry Bar */}
              <div className="relative z-10 flex items-start justify-between">
                <div>
                  <span className="inline-flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[1.6px] text-brand-mintSoft">
                    <span className="h-2 w-2 rounded-full bg-brand-green animate-ping" />
                    Metro Operations Grid
                  </span>
                  <p className="mt-0.5 font-mono text-[11px] text-ink-muted">
                    {displayAreas.length} Active Zones · {centers.length || 3} Certified MRF Hubs
                  </p>
                </div>

                <span className="inline-flex items-center gap-1.5 rounded border border-[#2c4d75] bg-[#07182f]/80 px-2.5 py-1 font-mono text-[10.5px] text-ink-muted">
                  <Compass className="h-3.5 w-3.5 text-brand-green" />
                  N ↑
                </span>
              </div>

              {/* Interactive Glowing Zone Pins */}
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
                          className={`absolute inline-flex h-full w-full rounded-full opacity-70 ${
                            isActive
                              ? 'bg-brand-green animate-ping'
                              : 'bg-brand-blueBright/40'
                          }`}
                        />
                        <span
                          className={`relative inline-flex h-3 w-3 rounded-full border-2 border-[#051123] ${
                            isActive ? 'bg-brand-green' : 'bg-brand-blueBright'
                          }`}
                        />
                      </span>
                      <span
                        className={`mt-1.5 block whitespace-nowrap rounded px-2 py-0.5 text-[10.5px] font-medium border transition-colors ${
                          isActive
                            ? 'bg-[#0a2344]/95 border-brand-green text-brand-mintSoft shadow-lg'
                            : 'bg-[#07182f]/85 border-[#29486d] text-ink-body group-hover:border-brand-green/60'
                        }`}
                      >
                        {area.name}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Selected Zone Tooltip Footer */}
              {selectedArea && (
                <div className="relative z-10 rounded-[6px] border border-[#325a88] bg-[#0a2344]/92 p-4 backdrop-blur-md flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <MapPin className="h-3.5 w-3.5 text-brand-green" />
                      <span className="font-display text-xl text-ink">
                        {selectedArea.name}
                      </span>
                      <span className="rounded bg-[#0d3526] border border-brand-green/40 px-2 py-0.5 text-[9.5px] uppercase tracking-[1.3px] text-brand-mintSoft">
                        {selectedArea.city}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-ink-muted">
                      {selectedArea.description ||
                        'Active residential and commercial waste collection zone.'}
                    </p>
                  </div>
                  <Link
                    href="/services"
                    className="shrink-0 text-xs font-medium text-brand-mintSoft hover:text-brand-green inline-flex items-center gap-1"
                  >
                    <span>Zone Schedule</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              )}
            </div>

            {/* Right Column: Connected Zones + Recycling Centers */}
            <div className="lg:col-span-5 flex flex-col justify-between space-y-5">
              <div className="space-y-3">
                <div className="flex items-center justify-between text-[10px] font-semibold uppercase tracking-[1.6px] text-ink-muted">
                  <span>Connected Service Zones</span>
                  <span className="text-brand-mintSoft">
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
                        className={`w-full text-left rounded-[6px] border p-3.5 flex items-center justify-between gap-3 transition-all cursor-pointer ${
                          isActive
                            ? 'border-[#357dc2] bg-[#0068c9]/15'
                            : 'border-[#1b2c47] bg-canvas-cardSm hover:border-[#365985]'
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded border border-[#25446b] bg-[#0a1e39] text-brand-green">
                            <Building2 className="h-4 w-4" />
                          </span>
                          <div className="min-w-0">
                            <h4 className="font-display text-[20px] leading-tight text-ink truncate">
                              {area.name}
                            </h4>
                            <p className="text-[11px] text-ink-muted truncate">
                              {area.city}
                            </p>
                          </div>
                        </div>
                        <span className="inline-flex items-center gap-1.5 text-[10px] font-mono text-brand-mintSoft shrink-0">
                          <span className="h-2 w-2 rounded-full bg-brand-green" />
                          Active
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Certified Recycling Centers Summary */}
              {centers.length > 0 && (
                <div className="rounded-[6px] border border-[#1c3252] bg-[#061326] p-4 space-y-2.5">
                  <div className="flex items-center justify-between text-[10px] font-semibold uppercase tracking-[1.5px] text-[#9eb2ca]">
                    <span>Certified Sorting Facilities</span>
                    <Factory className="h-3.5 w-3.5 text-brand-green" />
                  </div>
                  <div className="space-y-1.5">
                    {centers.slice(0, 3).map((center) => (
                      <div
                        key={center._id}
                        className="flex items-center justify-between gap-2 text-xs text-ink-muted"
                      >
                        <span className="truncate text-ink-body font-medium">
                          {center.name}
                        </span>
                        <span className="text-[10px] text-brand-green shrink-0">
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

      {/* ADDITIONAL SECTION 2: Interactive 3-Role Workspace Preview (Figma .app-section / .product-shell) */}
      <section className="nw-container py-20 lg:py-24 space-y-9">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-2.5">
            <span className="nw-eyebrow">The Platform, In Practice</span>
            <h2 className="font-display font-medium text-[36px] sm:text-[46px] leading-[1.08] tracking-[-0.9px] text-ink">
              One Ecosystem.{' '}
              <em className="font-normal text-brand-mint">
                Three Dedicated Workspaces.
              </em>
            </h2>
          </div>

          <p className="max-w-md text-[12.5px] leading-[1.85] text-ink-muted">
            Switch across Customer, Operator, and Admin views below to preview
            how role-isolated dashboards coordinate every pickup end-to-end.
          </p>
        </div>

        {/* Role Tabs */}
        <div className="flex overflow-x-auto border-b border-[#1c3251] gap-2">
          {WORKSPACE_TABS.map((tab, idx) => {
            const active = idx === activeTabIdx;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTabIdx(idx)}
                className={`px-5 py-3 text-xs font-medium whitespace-nowrap border-b-2 transition-colors cursor-pointer ${
                  active
                    ? 'border-brand-green text-brand-mintSoft bg-[#0a203d]/45'
                    : 'border-transparent text-ink-muted hover:text-ink'
                }`}
              >
                <span className="font-mono mr-2 text-[11px] opacity-75">
                  {tab.code}
                </span>
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Browser Mockup Shell (Figma .product-shell) */}
        <div className="rounded-[8px] border border-[#314662] bg-canvas-shell overflow-hidden shadow-shell">
          {/* Top Chrome */}
          <div className="h-9 bg-canvas-topbar border-b border-[#1e3350] px-4 flex items-center justify-between text-[11px]">
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-[#e5534b]/80" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#e5c94b]/80" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#35cc53]/80" />
            </div>
            <span className="font-mono text-[11px] text-ink-muted">
              workspace.nexwaste.com{currentTab.route}
            </span>
            <span className="text-[9.5px] font-semibold uppercase tracking-[1.5px] text-brand-green">
              Interactive Preview
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12">
            {/* Left Workspace Sidebar */}
            <div className="hidden lg:flex lg:col-span-3 flex-col justify-between bg-[#071428] border-r border-[#1a2f4b] p-5">
              <div className="space-y-4">
                <p className="text-[9.5px] font-semibold uppercase tracking-[1.6px] text-[#7590b2]">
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
                        className={`w-full flex items-center gap-2.5 rounded-md px-3 py-2.5 text-xs font-medium transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#112647] text-brand-mintSoft border border-[#284d7a]'
                            : 'text-ink-muted hover:text-ink hover:bg-[#0c1d37]'
                        }`}
                      >
                        <Icon className="h-4 w-4 text-brand-green" />
                        <span>{tab.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="rounded-md border border-[#1d3554] bg-[#061224] p-3 text-[11px] space-y-1">
                <div className="flex items-center gap-1.5 text-brand-mintSoft font-medium">
                  <Shield className="h-3.5 w-3.5 text-brand-green" />
                  <span>RBAC: {currentTab.role}</span>
                </div>
                <p className="text-[10.5px] text-ink-muted">
                  Protected by verifyJWT + requireRole
                </p>
              </div>
            </div>

            {/* Main Interactive Preview Canvas */}
            <motion.div
              key={currentTab.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25 }}
              className="lg:col-span-9 p-6 sm:p-8 space-y-6"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <span className="text-[10px] font-semibold uppercase tracking-[1.6px] text-brand-green">
                    {currentTab.role} WORKSPACE
                  </span>
                  <h3 className="mt-1 font-display text-[28px] leading-tight text-ink">
                    {currentTab.headline}
                  </h3>
                </div>
                <Link
                  href="/login"
                  className="nw-btn-green !min-h-[40px] !px-4 !py-2 !text-xs self-start"
                >
                  <span>Try Live Demo</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              {/* 3 KPI Preview Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {currentTab.kpis.map((kpi) => (
                  <div
                    key={kpi.label}
                    className="rounded-[6px] border border-[#1f3351] bg-[#08172e] p-4"
                  >
                    <p className="text-[10px] uppercase tracking-[1.5px] text-ink-muted">
                      {kpi.label}
                    </p>
                    <p className={`mt-1.5 font-display text-3xl ${kpi.accent}`}>
                      {kpi.value}
                    </p>
                  </div>
                ))}
              </div>

              {/* Capabilities List */}
              <div className="rounded-[6px] border border-[#1c304d] bg-[#061328] p-5 space-y-3">
                <p className="text-[10px] font-semibold uppercase tracking-[1.5px] text-[#9ab0cb]">
                  Key Capabilities in This Workspace
                </p>
                <ul className="space-y-2.5">
                  {currentTab.highlights.map((bullet) => (
                    <li
                      key={bullet}
                      className="flex items-start gap-2.5 text-xs text-ink-body"
                    >
                      <CheckCircle2 className="h-4 w-4 text-brand-green shrink-0 mt-0.5" />
                      <span>{bullet}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </motion.div>
          </div>
        </div>

        {/* Bottom Pager */}
        <div className="flex items-center justify-between text-xs text-ink-muted">
          <span>Designed for operational clarity. Engineered for accountability.</span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-label="Previous workspace"
              onClick={() =>
                setActiveTabIdx(
                  (prev) =>
                    (prev - 1 + WORKSPACE_TABS.length) % WORKSPACE_TABS.length
                )
              }
              className="inline-flex h-8 w-8 items-center justify-center rounded border border-[#274368] bg-canvas-card hover:border-brand-green text-ink cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
            </button>
            <span className="font-mono text-[11px] px-2">
              {currentTab.code} / 03
            </span>
            <button
              type="button"
              aria-label="Next workspace"
              onClick={() =>
                setActiveTabIdx((prev) => (prev + 1) % WORKSPACE_TABS.length)
              }
              className="inline-flex h-8 w-8 items-center justify-center rounded border border-[#274368] bg-canvas-card hover:border-brand-green text-ink cursor-pointer"
            >
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Figma Closing Statement (.closing-line) */}
        <div className="pt-8 border-t border-[#162b47] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Leaf className="h-5 w-5 text-brand-green shrink-0" />
            <p className="font-display text-[24px] text-ink">
              Better systems. Cleaner streets.{' '}
              <em className="font-normal text-brand-mint">
                Stronger communities.
              </em>
            </p>
          </div>
          <span className="text-[9.5px] font-semibold uppercase tracking-[1.6px] text-[#6d87a8]">
            This Is NexWaste.
          </span>
        </div>
      </section>
    </>
  );
}
