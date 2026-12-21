'use client';

import type { ReactNode } from 'react';
import { AdminShell } from '@/components/admin/admin-shell';
import { RoleGuard } from '@/components/auth/role-guard';

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <RoleGuard allowedRoles={['ADMIN']}>
      <AdminShell>{children}</AdminShell>
    </RoleGuard>
  );
}
