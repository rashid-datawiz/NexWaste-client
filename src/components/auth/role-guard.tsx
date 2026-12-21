'use client';

import { useEffect, type ReactNode } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/providers/auth-provider';
import type { UserRole } from '@/types';

interface RoleGuardProps {
  allowedRoles: readonly UserRole[];
  children: ReactNode;
}

export function RoleGuard({ allowedRoles, children }: RoleGuardProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, isLoading } = useAuth();

  useEffect(() => {
    if (isLoading) return;

    if (!user) {
      const nextParam = pathname ? `?next=${encodeURIComponent(pathname)}` : '';
      router.replace(`/login${nextParam}`);
      return;
    }

    if (!allowedRoles.includes(user.role)) {
      router.replace('/access-denied');
    }
  }, [isLoading, user, allowedRoles, router, pathname]);

  if (isLoading) {
    return (
      <div className="min-h-[65vh] flex flex-col items-center justify-center gap-4 bg-eco-mist px-4">
        <div className="h-10 w-10 rounded-full border-2 border-[#d3e5d8] border-t-forest-mid animate-spin" />
        <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-forest">
          Verifying workspace credentials...
        </p>
      </div>
    );
  }

  if (!user || !allowedRoles.includes(user.role)) {
    return null;
  }

  return <>{children}</>;
}
