'use client';

import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { RoleGuard } from '@/components/auth/role-guard';
import { PublicShell } from '@/components/layout/public-shell';
import { useAuth } from '@/providers/auth-provider';

export default function CustomerProfilePlaceholder() {
  const { user } = useAuth();

  return (
    <RoleGuard allowedRoles={['CUSTOMER']}>
      <PublicShell>
        <section className="nw-container py-16">
          <div className="nw-card p-8 sm:p-10 space-y-4">
            <span className="nw-eyebrow">Customer Profile</span>
            <h1 className="font-display text-4xl text-ink">{user?.name}</h1>
            <p className="text-sm text-ink-muted">
              {user?.email} · {user?.phone || 'No phone on file'}
            </p>
            <Link href="/dashboard" className="nw-btn-glass !min-h-[38px] !px-4 !py-1.5">
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to Dashboard</span>
            </Link>
          </div>
        </section>
      </PublicShell>
    </RoleGuard>
  );
}
