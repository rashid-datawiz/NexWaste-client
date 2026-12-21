import { PublicShell } from '@/components/layout/public-shell';

export default function PrivacyPolicyPage() {
  return (
    <PublicShell>
      <section className="nw-container py-16 lg:py-20 max-w-4xl">
        <span className="nw-eyebrow">Legal &amp; Governance</span>
        <h1 className="mt-3 font-display text-5xl text-ink">Privacy Policy</h1>
        <p className="mt-2 text-xs text-ink-muted">
          Effective Date: January 1, 2026 · NexWaste Platform
        </p>

        <div className="mt-8 nw-card p-8 space-y-6 text-xs leading-[1.9] text-ink-body">
          <div>
            <h2 className="font-display text-2xl text-ink mb-2">
              1. Information We Collect
            </h2>
            <p>
              NexWaste collects account details required to coordinate waste
              pickups (full name, email address, phone number, pickup address,
              and optional waste or proof photographs uploaded via Cloudinary).
            </p>
          </div>

          <div>
            <h2 className="font-display text-2xl text-ink mb-2">
              2. Authentication &amp; Payment Security
            </h2>
            <p>
              Passwords are encrypted via Better Auth and never stored in plain
              text. Card payments are processed directly by Stripe Checkout;
              NexWaste stores only session identifiers, transaction references,
              and verified payment amounts.
            </p>
          </div>

          <div>
            <h2 className="font-display text-2xl text-ink mb-2">
              3. Role-Isolated Data Access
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
