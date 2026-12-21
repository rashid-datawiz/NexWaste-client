'use client';

import Link from 'next/link';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { RoleGuard } from '@/components/auth/role-guard';
import { PublicShell } from '@/components/layout/public-shell';
import { useAuth } from '@/providers/auth-provider';

export default function CustomerDashboardPlaceholder() {
  const { user } = useAuth();

  return (
    <RoleGuard allowedRoles={['CUSTOMER']}>
      <PublicShell>
        <section className="nw-container py-16">
          <div className="nw-card p-8 sm:p-10 space-y-4">
            <span className="nw-eyebrow">Customer Workspace</span>
            <h1 className="font-display text-4xl text-ink">
              Welcome, {user?.name}.
            </h1>
            <p className="text-sm text-ink-muted max-w-2xl">
              Authenticated as <span className="text-brand-mintSoft">CUSTOMER</span> ({user?.email}).
              Your verified Bearer JWT session is active.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <span className="inline-flex items-center gap-2 rounded-md border border-brand-green/40 bg-[#0c3324] px-3 py-1.5 text-xs text-brand-mintSoft">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Role Guard Verified
              </span>
              <Link href="/waste-categories" className="nw-btn-glass !min-h-[38px] !px-4 !py-1.5">
                <span>Browse Active Categories</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </section>
      </PublicShell>
    </RoleGuard>
  );
}
