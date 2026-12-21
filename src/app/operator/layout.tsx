'use client';

import type { ReactNode } from 'react';
import { RoleGuard } from '@/components/auth/role-guard';
import { OperatorShell } from '@/components/operator/operator-shell';

export default function OperatorLayout({ children }: { children: ReactNode }) {
  return (
    <RoleGuard allowedRoles={['OPERATOR']}>
      <OperatorShell>{children}</OperatorShell>
    </RoleGuard>
  );
}
