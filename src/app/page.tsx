import { PublicShell } from '@/components/layout/public-shell';

export default function HomePage() {
  return (
    <PublicShell>
      <div className="nw-container py-24 text-center">
        <p className="nw-eyebrow justify-center">NexWaste Platform</p>
        <h1 className="mt-3 font-display text-5xl text-ink">
          Smarter Waste. <em className="text-brand-mint font-normal">Cleaner Communities.</em>
        </h1>
      </div>
    </PublicShell>
  );
}
