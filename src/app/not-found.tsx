import Link from 'next/link';
import { ArrowRight, Compass } from 'lucide-react';
import { PublicShell } from '@/components/layout/public-shell';

export default function NotFoundPage() {
  return (
    <PublicShell>
      <div className="bg-eco-mist py-20 lg:py-28 border-b border-[#e2ece5]">
        <section className="nw-container flex items-center justify-center">
          <div className="max-w-lg w-full nw-card p-10 sm:p-12 text-center space-y-5">
            <span className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-full border border-[#cde2d3] bg-eco-mist text-forest-mid">
              <Compass className="h-6 w-6" />
            </span>
            <div className="flex justify-center">
              <span className="nw-eyebrow">404 · Page Not Found</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-[-0.03em] text-forest">
              This route wasn&apos;t found.
            </h1>
            <p className="text-sm leading-relaxed text-ink-muted">
              The page you&apos;re looking for may have moved, been removed, or
              the link might be mistyped. Head back to explore active waste
              categories and services.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <Link href="/" className="nw-btn-green">
                <span>Back to Home</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link href="/waste-categories" className="nw-btn-glass">
                Browse Categories
              </Link>
            </div>
          </div>
        </section>
      </div>
    </PublicShell>
  );
}
