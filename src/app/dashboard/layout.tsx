'use client';

import type { ReactNode } from 'react';
import { RoleGuard } from '@/components/auth/role-guard';
import { CustomerShell } from '@/components/customer/customer-shell';

export default function CustomerLayout({ children }: { children: ReactNode }) {
  return (
    <RoleGuard allowedRoles={['CUSTOMER']}>
      <CustomerShell>{children}</CustomerShell>
    </RoleGuard>
  );
}
