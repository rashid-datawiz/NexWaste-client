import Link from 'next/link';
import { ArrowRight, KeyRound } from 'lucide-react';
import { PublicShell } from '@/components/layout/public-shell';

export default function UnauthorizedPage() {
  return (
    <PublicShell>
      <div className="bg-eco-mist py-20 lg:py-24 border-b border-[#e2ece5]">
        <section className="nw-container flex items-center justify-center">
          <div className="max-w-lg w-full nw-card p-10 sm:p-12 text-center space-y-5">
            <span className="mx-auto inline-flex h-13 w-13 items-center justify-center rounded-full border border-[#cde2d3] bg-eco-mist text-forest-mid">
              <KeyRound className="h-5 w-5" />
            </span>
            <div className="flex justify-center">
              <span className="nw-eyebrow">401 · Authentication Required</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-[-0.03em] text-forest">
              Please sign in to continue.
            </h1>
            <p className="text-sm leading-relaxed text-ink-muted">
              Your session has expired or you are attempting to access a
              protected NexWaste workspace without active credentials.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <Link href="/login" className="nw-btn-green">
                <span>Sign In</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link href="/" className="nw-btn-glass">
                Back to Home
              </Link>
            </div>
          </div>
        </section>
      </div>
    </PublicShell>
  );
}
