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
      <section className="bg-forest nw-dot-matrix text-white py-20 lg:py-24">
        <div className="nw-container grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-5">
            <span className="nw-eyebrow nw-eyebrow-light">About NexWaste</span>
            <h1 className="font-extrabold text-[42px] sm:text-[58px] leading-[1.01] tracking-[-0.05em] text-white">
              Infrastructure built for{' '}
              <span className="text-eco-lime">circular communities.</span>
            </h1>
            <p className="max-w-2xl text-base leading-relaxed text-white/80">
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
              <Link href="/services" className="nw-btn-ghost-light">
                <span>Explore Our Services</span>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5 relative h-[360px] bg-eco-light p-2.5 shadow-shell">
            <div className="relative h-full w-full overflow-hidden">
              <Image
                src="/hero-image.jpg"
                alt="NexWaste circular recycling operations"
                fill
                className="object-cover object-[70%_center]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-forest-darker/85 via-transparent to-transparent" />
              <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between text-xs text-white">
                <span className="inline-flex items-center gap-2 font-bold">
                  <Award className="h-4 w-4 text-eco-lime" />
                  Certified Circular Logistics
                </span>
                <span className="font-mono font-extrabold text-eco-lime">
                  NWMS 1.0
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Operating Principles */}
      <section className="bg-eco-mist py-20 lg:py-24">
        <div className="nw-container space-y-12">
          <div className="max-w-2xl space-y-2.5">
            <span className="nw-eyebrow">Our Operating Principles</span>
            <h2 className="font-extrabold text-[34px] sm:text-[46px] leading-[1.05] tracking-[-0.04em] text-forest">
              Technology empowers.{' '}
              <span className="text-eco-lime">People make the difference.</span>
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
            {PRINCIPLES.map((p, idx) => {
              const Icon = p.icon;
              return (
                <motion.div
                  key={p.title}
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: idx * 0.07 }}
                  className="nw-card group p-8 space-y-4"
                >
                  <span className="inline-flex h-12 w-12 items-center justify-center bg-eco-light text-forest transition-all duration-300 group-hover:bg-forest group-hover:text-eco-lime">
                    <Icon className="h-5 w-5" />
                  </span>
                  <h3 className="font-extrabold text-xl tracking-[-0.02em] text-forest">
                    {p.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-ink-muted">
                    {p.body}
                  </p>
                </motion.div>
              );
            })}
          </div>

          {/* 3-Role Collaboration Band */}
          <div className="bg-white border border-line p-8 sm:p-11 shadow-card-rest grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-5 space-y-3">
              <span className="nw-eyebrow">Three Roles, One Loop</span>
              <h3 className="font-extrabold text-2xl sm:text-3xl tracking-tight text-forest">
                Coordinated from household doorstep to recovery furnace.
              </h3>
              <p className="text-xs leading-relaxed text-ink-muted">
                Every stakeholder interacts with live database state—preventing
                lost pickups, billing disputes, and unverified dumping.
              </p>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-4">
              {[
                {
                  role: 'Customers',
                  points: [
                    'Schedule multi-stream pickups',
                    'Pay exact weighed fees',
                    'Track recycling proof',
                  ],
                },
                {
                  role: 'Operators',
                  points: [
                    'Confirm assigned slots',
                    'Record calibrated kg',
                    'Sort & log MRF weights',
                  ],
                },
                {
                  role: 'Admins',
                  points: [
                    'Manage active catalog',
                    'Approve & dispatch',
                    'Audit live aggregations',
                  ],
                },
              ].map((block) => (
                <div
                  key={block.role}
                  className="bg-eco-mist border border-line p-5 space-y-3"
                >
                  <p className="font-extrabold text-base text-forest">
                    {block.role}
                  </p>
                  <ul className="space-y-2 text-xs font-medium text-ink-body">
                    {block.points.map((pt) => (
                      <li key={pt} className="flex items-start gap-2">
                        <CheckCircle2 className="h-4 w-4 text-forest-mid shrink-0 mt-0.5" />
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2.5 text-xs font-semibold text-forest">
            <Leaf className="h-4 w-4 text-forest-mid" />
            <span>Committed to verifiable zero-waste urban infrastructure.</span>
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
