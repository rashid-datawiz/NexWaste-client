import { FileCheck2 } from 'lucide-react';
import { PublicShell } from '@/components/layout/public-shell';

export default function TermsPage() {
  return (
    <PublicShell>
      <section className="bg-eco-mist border-b border-[#e2ece5] py-16 lg:py-20">
        <div className="nw-container max-w-4xl">
          <span className="nw-eyebrow">Legal &amp; Governance</span>
          <h1 className="mt-3 text-[38px] sm:text-[48px] font-extrabold leading-[1.08] tracking-[-0.03em] text-forest">
            Terms and Conditions
          </h1>
          <p className="mt-3 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-ink-muted">
            <FileCheck2 className="h-4 w-4 text-forest-mid" />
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
              Service Eligibility &amp; Preparation
            </h2>
            <p>
              Collection requests may be placed within active Admin-managed
              service areas for accepted waste categories. Customers agree to
              keep recyclable streams clean, dry, and free of hazardous medical
              or chemical materials.
            </p>
          </div>

          <div className="border-b border-[#e7efe9] pb-7">
            <span className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-forest-mid">
              Section 02
            </span>
            <h2 className="mt-1 text-2xl font-extrabold tracking-[-0.02em] text-forest mb-2.5">
              Pricing Snapshots &amp; Final Fee Calculation
            </h2>
            <p>
              Estimated weights entered during booking provide an initial fee
              estimate using the unit price locked at submission time. The final
              payable amount is computed on the backend from actual collected
              kilograms multiplied by your locked unit-price snapshot.
            </p>
          </div>

          <div>
            <span className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-forest-mid">
              Section 03
            </span>
            <h2 className="mt-1 text-2xl font-extrabold tracking-[-0.02em] text-forest mb-2.5">
              Cancellations &amp; Payments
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
