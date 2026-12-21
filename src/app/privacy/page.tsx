import { ShieldCheck } from 'lucide-react';
import { PublicShell } from '@/components/layout/public-shell';

export default function PrivacyPolicyPage() {
  return (
    <PublicShell>
      <section className="bg-eco-mist border-b border-[#e2ece5] py-16 lg:py-20">
        <div className="nw-container max-w-4xl">
          <span className="nw-eyebrow">Legal &amp; Governance</span>
          <h1 className="mt-3 text-[38px] sm:text-[48px] font-extrabold leading-[1.08] tracking-[-0.03em] text-forest">
            Privacy Policy
          </h1>
          <p className="mt-3 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-ink-muted">
            <ShieldCheck className="h-4 w-4 text-forest-mid" />
            <span>Effective Date: January 1, 2026 · NexWaste Platform</span>
          </p>
        </div>
      </section>

      <section className="nw-container py-14 lg:py-18 max-w-4xl">
        <div className="nw-card p-8 sm:p-11 space-y-8 text-[14.5px] leading-[1.85] text-ink-body">
          <div className="border-b border-[#e7efe9] pb-7">
            <span className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-forest-mid">
              Section 01
            </span>
            <h2 className="mt-1 text-2xl font-extrabold tracking-[-0.02em] text-forest mb-2.5">
              Information We Collect
            </h2>
            <p>
              NexWaste collects account details required to coordinate waste
              pickups (full name, email address, phone number, pickup address,
              and optional waste or proof photographs uploaded securely via
              Cloudinary).
            </p>
          </div>

          <div className="border-b border-[#e7efe9] pb-7">
            <span className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-forest-mid">
              Section 02
            </span>
            <h2 className="mt-1 text-2xl font-extrabold tracking-[-0.02em] text-forest mb-2.5">
              Authentication &amp; Payment Security
            </h2>
            <p>
              Passwords are encrypted via Better Auth and never stored in plain
              text. Card payments are processed directly by Stripe Checkout;
              NexWaste stores only session identifiers, transaction references,
              and cryptographically verified webhook payment amounts.
            </p>
          </div>

          <div>
            <span className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-forest-mid">
              Section 03
            </span>
            <h2 className="mt-1 text-2xl font-extrabold tracking-[-0.02em] text-forest mb-2.5">
              Role-Isolated Data Access
            </h2>
            <p>
              Customers can view only their own collection requests and payment
              records. Field Operators can view only requests explicitly assigned
              to them by a Platform Administrator.
            </p>
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
