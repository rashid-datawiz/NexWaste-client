import Link from 'next/link';
import { ArrowRight, KeyRound } from 'lucide-react';
import { PublicShell } from '@/components/layout/public-shell';

export default function UnauthorizedPage() {
  return (
    <PublicShell>
      <section className="nw-container py-20 flex items-center justify-center">
        <div className="max-w-lg w-full rounded-xl border border-line-card bg-canvas-card p-10 text-center space-y-5">
          <span className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-full border border-[#2b4d78] bg-[#0b2140] text-brand-green">
            <KeyRound className="h-5 w-5" />
          </span>
          <span className="nw-eyebrow justify-center">401 · Authentication Required</span>
          <h1 className="font-display text-4xl text-ink">
            Please sign in to continue.
          </h1>
          <p className="text-xs leading-relaxed text-ink-muted">
            Your session has expired or you are attempting to access a protected
            NexWaste workspace without active credentials.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Link href="/login" className="nw-btn-green">
              <span>Sign In</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <Link href="/" className="nw-btn-glass">
              Back to Home
            </Link>
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
