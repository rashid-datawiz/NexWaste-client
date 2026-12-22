'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { AlertTriangle, Home, RotateCcw } from 'lucide-react';
import { NexWasteLogo } from '@/components/brand/nexwaste-logo';

export default function GlobalErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('[NexWaste App Error]', error);
  }, [error]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-eco-mist px-4 py-16">
      <div className="max-w-lg w-full nw-card p-10 sm:p-12 text-center space-y-5">
        <div className="flex justify-center">
          <NexWasteLogo size="sm" variant="light" href="/" />
        </div>

        <span className="mx-auto inline-flex h-13 w-13 items-center justify-center rounded-full border border-red-200 bg-red-50 text-red-600">
          <AlertTriangle className="h-6 w-6" />
        </span>

        <div className="flex justify-center">
          <span className="nw-eyebrow !text-red-700">
            500 · Unexpected Error
          </span>
        </div>

        <h1 className="text-3xl font-extrabold tracking-[-0.03em] text-forest">
          Something went wrong.
        </h1>

        <p className="text-sm leading-relaxed text-ink-muted">
          An unexpected error interrupted this screen. You can try reloading the
          view or return safely to the NexWaste home page.
        </p>

        {error.digest && (
          <p className="font-mono text-[11px] text-ink-subtle bg-eco-mist rounded-xs px-3 py-1.5 inline-block">
            Error Ref: {error.digest}
          </p>
        )}

        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => reset()}
            className="nw-btn-green cursor-pointer"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Try Again</span>
          </button>
          <Link href="/" className="nw-btn-glass">
            <Home className="h-4 w-4" />
            <span>Back to Home</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
