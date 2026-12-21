import { PublicShell } from '@/components/layout/public-shell';

export default function TermsPage() {
  return (
    <PublicShell>
      <section className="nw-container py-16 lg:py-20 max-w-4xl">
        <span className="nw-eyebrow">Legal &amp; Governance</span>
        <h1 className="mt-3 font-display text-5xl text-ink">
          Terms and Conditions
        </h1>
        <p className="mt-2 text-xs text-ink-muted">
          Effective Date: January 1, 2026 · NexWaste Platform
        </p>

        <div className="mt-8 nw-card p-8 space-y-6 text-xs leading-[1.9] text-ink-body">
          <div>
            <h2 className="font-display text-2xl text-ink mb-2">
              1. Service Eligibility &amp; Preparation
            </h2>
            <p>
              Collection requests may be placed within active Admin-managed
              service areas for accepted waste categories. Customers agree to
              keep recyclable streams clean, dry, and free of hazardous medical
              or chemical materials.
            </p>
          </div>

          <div>
            <h2 className="font-display text-2xl text-ink mb-2">
              2. Pricing Snapshots &amp; Final Fee Calculation
            </h2>
            <p>
              Estimated weights entered during booking provide an initial fee
              estimate using the unit price locked at submission time. The final
              payable amount is computed on the backend from actual collected
              kilograms multiplied by your locked unit-price snapshot.
            </p>
          </div>

          <div>
            <h2 className="font-display text-2xl text-ink mb-2">
              3. Cancellations &amp; Payments
            </h2>
            <p>
              Customers may cancel a collection request without penalty while its
              status is REQUESTED, APPROVED, or SCHEDULED. Once waste collection
              has been recorded, the calculated collection fee becomes payable via
              Stripe Checkout.
            </p>
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
