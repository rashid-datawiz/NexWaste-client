'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AlertCircle } from 'lucide-react';
import { toast } from 'sonner';
import { NexWasteLogo } from '@/components/brand/nexwaste-logo';
import { refreshJwtFromSession } from '@/lib/auth-client';
import { useAuth } from '@/providers/auth-provider';
import { ROLE_REDIRECTS } from '@/types';

export default function AuthCallbackPage() {
  const router = useRouter();
  const { refreshUser } = useAuth();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    (async () => {
      await refreshJwtFromSession();
      const profile = await refreshUser();

      if (!active) return;

      if (profile) {
        toast.success(`Welcome, ${profile.name}!`);
        router.replace(ROLE_REDIRECTS[profile.role]);
      } else {
        setErrorMessage(
          'We could not complete your Google sign-in session. Please try signing in again.'
        );
      }
    })();

    return () => {
      active = false;
    };
  }, [refreshUser, router]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-canvas px-4">
      <div className="w-full max-w-md rounded-xl border border-line-card bg-canvas-card p-8 text-center space-y-5">
        <div className="flex justify-center">
          <NexWasteLogo size="md" href={undefined} />
        </div>

        {errorMessage ? (
          <>
            <div className="mx-auto inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#5d2630] bg-[#241018] text-[#f28b82]">
              <AlertCircle className="h-5 w-5" />
            </div>
            <p className="text-sm text-ink-body">{errorMessage}</p>
            <Link href="/login" className="nw-btn-green w-full">
              Return to Sign In
            </Link>
          </>
        ) : (
          <>
            <div className="mx-auto h-9 w-9 rounded-full border-2 border-line-bright border-t-brand-green animate-spin" />
            <div>
              <h1 className="font-display text-2xl text-ink">
                Finalizing Secure Session
              </h1>
              <p className="mt-1 text-xs text-ink-muted">
                Syncing your role permissions and redirecting to your workspace...
              </p>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
