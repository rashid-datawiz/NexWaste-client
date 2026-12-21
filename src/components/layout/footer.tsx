'use client';

import { useEffect, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { ArrowRight, Mail, MapPin, Phone } from 'lucide-react';
import { toast } from 'sonner';
import { NexWasteLogo } from '@/components/brand/nexwaste-logo';
import { publicApi } from '@/lib/api';
import type { WasteCategory } from '@/types';

/** Latest X brand mark (replaces deprecated Twitter bird per PROJECT_SPEC.md Rule 4) */
function XBrandIcon({ className = 'h-3.5 w-3.5' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      fill="currentColor"
      className={className}
    >
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

function LinkedInIcon({ className = 'h-3.5 w-3.5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor" className={className}>
      <path d="M6.94 8.5H3.56V20h3.38V8.5ZM5.25 3A1.97 1.97 0 0 0 3.28 4.97c0 1.09.88 1.97 1.97 1.97a1.97 1.97 0 0 0 0-3.94ZM20.44 13.02c0-3.47-1.85-5.08-4.32-5.08-1.99 0-2.88 1.1-3.38 1.87V8.5H9.36c.04.95 0 11.5 0 11.5h3.38v-6.42c0-.34.03-.68.13-.93.27-.68.9-1.39 1.95-1.39 1.38 0 1.93 1.05 1.93 2.59V20h3.38v-6.98h.31Z" />
    </svg>
  );
}

function FacebookIcon({ className = 'h-3.5 w-3.5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor" className={className}>
      <path d="M13.5 21v-7.5h2.52l.38-2.93H13.5V8.7c0-.85.24-1.43 1.45-1.43h1.55V4.65A20.8 20.8 0 0 0 14.24 4.5c-2.24 0-3.77 1.37-3.77 3.88v2.19H7.95v2.93h2.52V21h3.03Z" />
    </svg>
  );
}

function InstagramIcon({ className = 'h-3.5 w-3.5' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      className={className}
    >
      <rect x="3.2" y="3.2" width="17.6" height="17.6" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.4" cy="6.6" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function Footer() {
  const [categories, setCategories] = useState<WasteCategory[]>([]);
  const [email, setEmail] = useState('');

  useEffect(() => {
    let active = true;
    publicApi
      .getCategories()
      .then((res) => {
        if (active) {
          setCategories(res.data.slice(0, 6));
        }
      })
      .catch(() => {
        // Keep graceful fallback link if API is offline
      });
    return () => {
      active = false;
    };
  }, []);

  const handleSubscribe = (event: FormEvent) => {
    event.preventDefault();
    if (!email.trim()) return;
    toast.success('Subscribed to NexWaste sustainability updates.');
    setEmail('');
  };

  return (
    <footer className="bg-canvas-footer border-t border-line-footer pt-12 text-ink">
      <div className="nw-container">
        {/* Top Brand + Tagline + Socials Row */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-10 border-b border-[#162b49]">
          <div className="max-w-md space-y-3">
            <NexWasteLogo size="md" />
            <p className="text-[12.5px] leading-relaxed text-ink-muted">
              An engineered smart waste collection and material recovery platform
              connecting households, commercial facilities, verified field
              operators, and certified recycling hubs.
            </p>
          </div>

          <div className="flex flex-col md:items-end gap-3">
            <p className="font-display text-[20px] italic text-[#b9c6d6]">
              Building Sustainable Communities.
            </p>
            <div className="flex items-center gap-2.5">
              <a
                href="https://x.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Follow NexWaste on X"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#334865] text-[#98a3b0] hover:border-brand-green hover:text-brand-green transition-colors"
              >
                <XBrandIcon className="h-3.5 w-3.5" />
              </a>
              <a
                href="https://linkedin.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Follow NexWaste on LinkedIn"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#334865] text-[#98a3b0] hover:border-brand-green hover:text-brand-green transition-colors"
              >
                <LinkedInIcon className="h-3.5 w-3.5" />
              </a>
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Follow NexWaste on Facebook"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#334865] text-[#98a3b0] hover:border-brand-green hover:text-brand-green transition-colors"
              >
                <FacebookIcon className="h-3.5 w-3.5" />
              </a>
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Follow NexWaste on Instagram"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#334865] text-[#98a3b0] hover:border-brand-green hover:text-brand-green transition-colors"
              >
                <InstagramIcon className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        </div>

        {/* 4-Column Navigation & Contact Matrix */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 py-10">
          {/* Col 1: Quick Navigation */}
          <div>
            <h4 className="text-[10.5px] font-semibold uppercase tracking-[1.65px] text-[#c0c8d2] mb-4">
              Quick Navigation
            </h4>
            <ul className="space-y-2.5 text-[12.5px] text-[#8895a5]">
              <li>
                <Link href="/" className="hover:text-brand-mintSoft transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-brand-mintSoft transition-colors">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/services" className="hover:text-brand-mintSoft transition-colors">
                  Our Services
                </Link>
              </li>
              <li>
                <Link
                  href="/waste-categories"
                  className="hover:text-brand-mintSoft transition-colors"
                >
                  Waste Categories
                </Link>
              </li>
              <li>
                <Link
                  href="/dashboard/request-pickup"
                  className="hover:text-brand-mintSoft transition-colors"
                >
                  Request Waste Pickup
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 2: Dynamic Waste Category Links from MongoDB */}
          <div>
            <h4 className="text-[10.5px] font-semibold uppercase tracking-[1.65px] text-[#c0c8d2] mb-4">
              Waste Categories
            </h4>
            <ul className="space-y-2.5 text-[12.5px] text-[#8895a5]">
              {categories.length > 0 ? (
                categories.map((category) => (
                  <li key={category._id}>
                    <Link
                      href={`/waste-categories?category=${encodeURIComponent(category.slug)}`}
                      className="inline-flex items-center justify-between gap-2 hover:text-brand-mintSoft transition-colors"
                    >
                      <span>{category.name}</span>
                      <span className="text-[10.5px] font-mono text-[#5c7899]">
                        ${category.pricePerKg.toFixed(2)}/kg
                      </span>
                    </Link>
                  </li>
                ))
              ) : (
                <li>
                  <Link
                    href="/waste-categories"
                    className="hover:text-brand-mintSoft transition-colors"
                  >
                    Explore All Active Streams →
                  </Link>
                </li>
              )}
            </ul>
          </div>

          {/* Col 3: Platform Access & Governance */}
          <div>
            <h4 className="text-[10.5px] font-semibold uppercase tracking-[1.65px] text-[#c0c8d2] mb-4">
              Platform &amp; Legal
            </h4>
            <ul className="space-y-2.5 text-[12.5px] text-[#8895a5]">
              <li>
                <Link href="/login" className="hover:text-brand-mintSoft transition-colors">
                  Sign In to Workspace
                </Link>
              </li>
              <li>
                <Link href="/register" className="hover:text-brand-mintSoft transition-colors">
                  Customer Registration
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="hover:text-brand-mintSoft transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-brand-mintSoft transition-colors">
                  Terms and Conditions
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 4: Contact Information */}
          <div>
            <h4 className="text-[10.5px] font-semibold uppercase tracking-[1.65px] text-[#c0c8d2] mb-4">
              Contact Operations
            </h4>
            <ul className="space-y-3 text-[12.5px] text-[#8895a5]">
              <li className="flex items-start gap-2.5">
                <MapPin className="h-4 w-4 text-brand-green shrink-0 mt-0.5" />
                <span>420 Eco Parkway, Downtown Core, Metro City</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 text-brand-green shrink-0" />
                <a
                  href="mailto:operations@nexwaste.com"
                  className="hover:text-brand-mintSoft transition-colors"
                >
                  operations@nexwaste.com
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 text-brand-green shrink-0" />
                <a
                  href="tel:+15550102026"
                  className="hover:text-brand-mintSoft transition-colors"
                >
                  +1 (555) 010-2026
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Newsletter Band (Figma .newsletter-row signature element) */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-y border-[#1c2f4c] py-6">
          <div className="flex items-center gap-3.5">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-[#244369] bg-[#081528] text-brand-green shrink-0">
              <Mail className="h-4 w-4" />
            </span>
            <div>
              <p className="font-display text-[21px] leading-tight text-ink">
                A little progress in your inbox.
              </p>
              <p className="text-[11px] text-ink-muted">
                Monthly diversion metrics, service area expansions, and zero-waste guides.
              </p>
            </div>
          </div>

          <form
            onSubmit={handleSubscribe}
            className="flex w-full sm:w-[320px] items-center rounded-[4px] border border-[#344a68] bg-[#081528] px-3 py-1.5 focus-within:border-brand-green transition-colors"
          >
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Your email address"
              className="w-full bg-transparent text-xs text-ink placeholder:text-[#6f7e90] focus:outline-none"
            />
            <button
              type="submit"
              aria-label="Subscribe"
              className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded bg-brand-greenDark text-white hover:bg-brand-greenPrimary transition-colors cursor-pointer"
            >
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </form>
        </div>

        {/* Bottom Legal Bar */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 py-5 text-[11px] text-[#5e7ea6]">
          <p>© {new Date().getFullYear()} NexWaste Platform. All rights reserved.</p>

          <div className="flex flex-wrap items-center gap-5">
            <span className="inline-flex items-center gap-1.5 uppercase tracking-[1.4px] text-[10px] text-[#88a2c0]">
              <span className="h-1.5 w-1.5 rounded-full bg-brand-green animate-pulse" />
              Engineered for Circular Cities
            </span>
            <Link href="/privacy" className="hover:text-ink transition-colors">
              Privacy Policy
            </Link>
            <Link href="/terms" className="hover:text-ink transition-colors">
              Terms &amp; Conditions
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
