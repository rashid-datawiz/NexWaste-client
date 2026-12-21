'use client';

import Image from 'next/image';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Globe2,
  Leaf,
  Scale,
  ShieldCheck,
} from 'lucide-react';
import { PublicShell } from '@/components/layout/public-shell';

const PRINCIPLES = [
  {
    title: 'Measured Accountability',
    body: 'Every collection request tracks estimated weight, actual collected weight, recyclable recovery, and non-recyclable residue with exact mathematical conservation.',
    icon: Scale,
  },
  {
    title: 'Role-Isolated Governance',
    body: 'Customers, Field Operators, and Platform Administrators work in dedicated, server-guarded workspaces where ownership boundaries cannot be bypassed.',
    icon: ShieldCheck,
  },
  {
    title: 'Circular Material Loop',
    body: 'Partnering directly with certified Material Recovery Facilities ensures clean source-separated streams become industrial feedstock instead of landfill burden.',
    icon: Globe2,
  },
] as const;

export default function AboutPage() {
  return (
    <PublicShell>
      {/* Editorial Hero */}
      <section className="relative overflow-hidden bg-canvas-hero border-b border-[#162b49] py-16 lg:py-24">
        <div className="nw-container grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-5">
            <span className="nw-eyebrow">About NexWaste</span>
            <h1 className="font-display font-medium text-[44px] sm:text-[58px] leading-[1.04] tracking-[-1.2px] text-ink">
              Infrastructure Built for{' '}
              <em className="font-normal text-brand-mint">
                Circular Communities.
              </em>
            </h1>
            <p className="max-w-2xl text-[14px] leading-[1.9] text-ink-muted">
              NexWaste was created to modernize municipal and commercial waste
              collection—replacing unpredictable pickups, opaque billing, and
              untracked disposal with a transparent digital operating system from
              doorstep bin to certified recycling plant.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link href="/register" className="nw-btn-green">
                <span>Join NexWaste</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link href="/services" className="nw-btn-glass">
                <span>Explore Our Services</span>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5 relative h-[360px] rounded-xl border border-[#243f64] overflow-hidden">
            <Image
              src="https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?auto=format&fit=crop&w=1000&q=85"
              alt="NexWaste circular recycling operations"
              fill
              className="object-cover"
            />
            <div
              className="absolute inset-0"
              style={{
                background:
                  'linear-gradient(180deg, rgba(5,15,32,0.15) 0%, rgba(5,15,32,0.88) 100%)',
              }}
            />
            <div className="absolute bottom-5 left-5 right-5 flex items-center justify-between text-xs">
              <span className="inline-flex items-center gap-2 font-medium text-ink">
                <Award className="h-4 w-4 text-brand-green" />
                Certified Circular Logistics
              </span>
              <span className="font-mono text-brand-mintSoft">NWMS 1.0</span>
            </div>
          </div>
        </div>
      </section>

      {/* Principles */}
      <section className="nw-container py-16 lg:py-20 space-y-12">
        <div className="max-w-xl space-y-2">
          <span className="nw-eyebrow">Our Operating Principles</span>
          <h2 className="font-display text-4xl text-ink">
            Technology empowers.{' '}
            <em className="font-normal text-[#c8cfd8]">
              People make the difference.
            </em>
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {PRINCIPLES.map((p, idx) => {
            const Icon = p.icon;
            return (
              <motion.div
                key={p.title}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: idx * 0.07 }}
                className="nw-card p-7 space-y-4"
              >
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-[#26466d] bg-[#0a203e] text-brand-green">
                  <Icon className="h-5 w-5" />
                </span>
                <h3 className="font-display text-[26px] text-ink">{p.title}</h3>
                <p className="text-xs leading-[1.85] text-ink-muted">{p.body}</p>
              </motion.div>
            );
          })}
        </div>

        {/* How All Three Roles Collaborate */}
        <div className="rounded-xl border border-[#213a5c] bg-canvas-band p-8 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-5 space-y-3">
            <span className="nw-eyebrow">Three Roles, One Loop</span>
            <h3 className="font-display text-3xl text-ink">
              Coordinated from household doorstep to recovery furnace.
            </h3>
            <p className="text-xs leading-[1.8] text-ink-muted">
              Every stakeholder interacts with live database state—preventing
              lost pickups, billing disputes, and unverified dumping.
            </p>
          </div>

          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[
              {
                role: 'Customers',
                points: ['Schedule multi-stream pickups', 'Pay exact weighed fees', 'Track recycling proof'],
              },
              {
                role: 'Operators',
                points: ['Confirm assigned slots', 'Record calibrated kg', 'Sort & log MRF weights'],
              },
              {
                role: 'Admins',
                points: ['Manage active catalog', 'Approve & dispatch', 'Audit live aggregations'],
              },
            ].map((block) => (
              <div
                key={block.role}
                className="rounded-lg border border-[#1d3454] bg-[#07152a] p-4 space-y-2.5"
              >
                <p className="font-display text-xl text-brand-mint">
                  {block.role}
                </p>
                <ul className="space-y-1.5 text-xs text-ink-body">
                  {block.points.map((pt) => (
                    <li key={pt} className="flex items-start gap-1.5">
                      <CheckCircle2 className="h-3.5 w-3.5 text-brand-green shrink-0 mt-0.5" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2.5 pt-2 text-xs text-ink-muted">
          <Leaf className="h-4 w-4 text-brand-green" />
          <span>Committed to verifiable zero-waste urban infrastructure.</span>
        </div>
      </section>
    </PublicShell>
  );
}
