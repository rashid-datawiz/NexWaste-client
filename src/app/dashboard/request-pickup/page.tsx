'use client';

import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { RoleGuard } from '@/components/auth/role-guard';
import { PublicShell } from '@/components/layout/public-shell';

export default function RequestPickupPlaceholder() {
  return (
    <RoleGuard allowedRoles={['CUSTOMER']}>
      <PublicShell>
        <div className="bg-eco-mist py-16 lg:py-20 border-b border-[#e2ece5]">
          <section className="nw-container">
            <div className="nw-card p-8 sm:p-11 space-y-5">
              <span className="nw-eyebrow">Customer Pickup Wizard</span>
              <h1 className="text-3xl sm:text-4xl font-extrabold tracking-[-0.03em] text-forest">
                Request Waste Collection.
              </h1>
              <p className="text-sm text-ink-muted max-w-xl">
                Your Customer role is verified. The 5-step pickup request wizard
                mounts here in Batch 6.
              </p>
              <Link
                href="/dashboard"
                className="nw-btn-glass !min-h-[40px] !px-4 !py-2"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Back to Dashboard</span>
              </Link>
            </div>
          </section>
        </div>
      </PublicShell>
    </RoleGuard>
  );
}
