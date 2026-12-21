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
      <div className="bg-eco-mist py-20 lg:py-24 border-b border-[#e2ece5]">
        <section className="nw-container flex items-center justify-center">
          <div className="max-w-lg w-full nw-card p-10 sm:p-12 text-center space-y-5">
            <span className="mx-auto inline-flex h-13 w-13 items-center justify-center rounded-full border border-red-200 bg-red-50 text-red-600">
              <ShieldAlert className="h-5 w-5" />
            </span>
            <div className="flex justify-center">
              <span className="nw-eyebrow !text-red-700">
                403 · Access Denied
              </span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-[-0.03em] text-forest">
              Restricted Role Boundary.
            </h1>
            <p className="text-sm leading-relaxed text-ink-muted">
              Your current role{user ? ` (${user.role})` : ''} does not have
              authorization to open this workspace. Role boundaries are strictly
              enforced across all NexWaste dashboards and APIs.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <Link href={safeHref} className="nw-btn-green">
                <span>{user ? 'Go to My Workspace' : 'Return Home'}</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </section>
      </div>
    </PublicShell>
  );
}
