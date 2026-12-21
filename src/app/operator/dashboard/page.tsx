'use client';

import { CheckCircle2 } from 'lucide-react';
import { RoleGuard } from '@/components/auth/role-guard';
import { PublicShell } from '@/components/layout/public-shell';
import { useAuth } from '@/providers/auth-provider';

export default function OperatorDashboardPlaceholder() {
  const { user } = useAuth();

  return (
    <RoleGuard allowedRoles={['OPERATOR']}>
      <PublicShell>
        <div className="bg-eco-mist py-16 lg:py-20 border-b border-[#e2ece5]">
          <section className="nw-container">
            <div className="nw-card p-8 sm:p-11 space-y-5">
              <span className="nw-eyebrow">Field Operations Console</span>
              <h1 className="text-3xl sm:text-4xl font-extrabold tracking-[-0.03em] text-forest">
                Welcome, {user?.name}.
              </h1>
              <p className="text-sm text-ink-muted max-w-2xl">
                Authenticated as{' '}
                <span className="font-extrabold text-forest-mid">OPERATOR</span>{' '}
                ({user?.email}). Your verified Bearer JWT session is active.
              </p>
              <span className="inline-flex items-center gap-2 rounded-[3px] border border-eco-lime/60 bg-eco-light/60 px-3.5 py-2 text-xs font-extrabold text-forest">
                <CheckCircle2 className="h-4 w-4 text-forest-mid" />
                Operator Role Guard Verified
              </span>
            </div>
          </section>
        </div>
      </PublicShell>
    </RoleGuard>
  );
}
