'use client';

import Link from 'next/link';
import { ArrowRight, ShieldAlert } from 'lucide-react';
import { PublicShell } from '@/components/layout/public-shell';
import { useAuth } from '@/providers/auth-provider';
import { ROLE_REDIRECTS } from '@/types';

export default function AccessDeniedPage() {
  const { user } = useAuth();
  const safeHref = user ? ROLE_REDIRECTS[user.role] : '/';

  return (
    <PublicShell>
      <section className="nw-container py-20 flex items-center justify-center">
        <div className="max-w-lg w-full rounded-xl border border-[#532635] bg-canvas-card p-10 text-center space-y-5">
          <span className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-full border border-[#6e2d3e] bg-[#28111b] text-[#f28b82]">
            <ShieldAlert className="h-5 w-5" />
          </span>
          <span className="nw-eyebrow justify-center !text-[#f28b82]">
            403 · Access Denied
          </span>
          <h1 className="font-display text-4xl text-ink">
            Restricted Role Boundary.
          </h1>
          <p className="text-xs leading-relaxed text-ink-muted">
            Your current role{user ? ` (${user.role})` : ''} does not have
            authorization to open this workspace. Role boundaries are strictly
            enforced across all NexWaste dashboards and APIs.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Link href={safeHref} className="nw-btn-green">
              <span>{user ? 'Go to My Workspace' : 'Return Home'}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
