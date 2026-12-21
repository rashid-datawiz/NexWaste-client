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
        // Graceful fallback link if API is offline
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
    <footer className="bg-forest-deep text-white pt-16">
      <div className="nw-container">
        {/* Top 4-Column Architectural Footer Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 pb-14 border-b border-white/10">
          {/* Brand Column */}
          <div className="lg:col-span-4 space-y-5">
            <NexWasteLogo size="lg" variant="dark" />
            <p className="text-sm leading-relaxed text-white/75 max-w-sm">
              Responsible collection, calibrated per-kilogram billing, and
              verifiable closed-loop material recovery for households and
              commercial facilities.
            </p>
            <div className="flex items-center gap-2.5 pt-1">
              {[
                { label: 'X', href: 'https://x.com', Icon: XBrandIcon },
                { label: 'LinkedIn', href: 'https://linkedin.com', Icon: LinkedInIcon },
                { label: 'Facebook', href: 'https://facebook.com', Icon: FacebookIcon },
                { label: 'Instagram', href: 'https://instagram.com', Icon: InstagramIcon },
              ].map(({ label, href, Icon }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Follow NexWaste on ${label}`}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/20 text-white/80 hover:border-eco-lime hover:bg-eco-lime hover:text-forest-deep transition-all"
                >
                  <Icon className="h-3.5 w-3.5" />
                </a>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div className="lg:col-span-2">
            <h4 className="text-xs font-extrabold uppercase tracking-[0.14em] text-eco-lime mb-5">
              Quick Links
            </h4>
            <ul className="space-y-3 text-sm text-white/75">
              <li>
                <Link href="/" className="hover:text-eco-lime transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-eco-lime transition-colors">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/services" className="hover:text-eco-lime transition-colors">
                  Our Services
                </Link>
              </li>
              <li>
                <Link href="/waste-categories" className="hover:text-eco-lime transition-colors">
                  Waste Categories
                </Link>
              </li>
              <li>
                <Link href="/dashboard/request-pickup" className="hover:text-eco-lime transition-colors">
                  Request Pickup
                </Link>
              </li>
            </ul>
          </div>

          {/* Dynamic MongoDB Waste Categories */}
          <div className="lg:col-span-3">
            <h4 className="text-xs font-extrabold uppercase tracking-[0.14em] text-eco-lime mb-5">
              Waste Categories
            </h4>
            <ul className="space-y-3 text-sm text-white/75">
              {categories.length > 0 ? (
                categories.map((cat) => (
                  <li key={cat._id}>
                    <Link
                      href={`/waste-categories?category=${encodeURIComponent(cat.slug)}`}
                      className="inline-flex items-center justify-between w-full max-w-[220px] hover:text-eco-lime transition-colors"
                    >
                      <span>{cat.name}</span>
                      <span className="font-mono text-xs text-eco-light/80">
                        ${cat.pricePerKg.toFixed(2)}/kg
                      </span>
                    </Link>
                  </li>
                ))
              ) : (
                <li>
                  <Link href="/waste-categories" className="hover:text-eco-lime transition-colors">
                    Explore Active Streams →
                  </Link>
                </li>
              )}
            </ul>
          </div>

          {/* Contact & Newsletter */}
          <div className="lg:col-span-3 space-y-5">
            <h4 className="text-xs font-extrabold uppercase tracking-[0.14em] text-eco-lime">
              Contact Operations
            </h4>
            <ul className="space-y-3 text-sm text-white/75">
              <li className="flex items-start gap-2.5">
                <MapPin className="h-4 w-4 text-eco-lime shrink-0 mt-1" />
                <span>420 Eco Parkway, Downtown Core, Metro City</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 text-eco-lime shrink-0" />
                <a href="mailto:operations@nexwaste.com" className="hover:text-eco-lime transition-colors">
                  operations@nexwaste.com
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 text-eco-lime shrink-0" />
                <a href="tel:+15550102026" className="hover:text-eco-lime transition-colors">
                  +1 (555) 010-2026
                </a>
              </li>
            </ul>

            <form
              onSubmit={handleSubscribe}
              className="flex items-center rounded-sm border border-white/20 bg-white/5 p-1.5 focus-within:border-eco-lime transition-colors"
            >
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Sustainability updates..."
                className="w-full bg-transparent px-2 text-xs text-white placeholder:text-white/50 focus:outline-none"
              />
              <button
                type="submit"
                aria-label="Subscribe"
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-sm bg-eco-lime text-forest-deep hover:bg-eco-limeHover transition-colors cursor-pointer"
              >
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </form>
          </div>
        </div>

        {/* Bottom Copyright & Legal Bar */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 py-6 text-xs text-white/60">
          <p>© {new Date().getFullYear()} NexWaste Platform. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-6">
            <Link href="/privacy" className="hover:text-eco-lime transition-colors">
              Privacy Policy
            </Link>
            <Link href="/terms" className="hover:text-eco-lime transition-colors">
              Terms &amp; Conditions
            </Link>
            <Link href="/login" className="hover:text-eco-lime transition-colors">
              Workspace Login
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
