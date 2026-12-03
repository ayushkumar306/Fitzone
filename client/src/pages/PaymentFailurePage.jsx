import { useLocation } from 'react-router-dom';
import BrandLogo from '../components/ui/BrandLogo';
import Button from '../components/ui/Button';

/**
 * Dedicated Payment Failure page matching Stitch view-failure design.
 */
export default function PaymentFailurePage() {
  const { state } = useLocation();

  const orderId = state?.orderId || 'order_RZP441098';
  const reason = state?.reason || 'BANK_GATEWAY_TIMEOUT';
  const planSlug = state?.planSlug || 'half-yearly';

  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface">
      <header className="border-b border-outline-variant bg-surface">
        <div className="max-w-[1120px] mx-auto px-6 h-20 flex items-center justify-between">
          <BrandLogo to="/" />
          <div className="flex items-center gap-1.5 text-error">
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              error
            </span>
            <span className="font-label text-label-md uppercase">Transaction Declined</span>
          </div>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center px-6 py-12">
        <section className="w-full max-w-lg bg-surface-container border border-error rounded-xl p-8 text-center flex flex-col items-center gap-5">
          <div className="w-16 h-16 rounded-full bg-error-container text-error flex items-center justify-center">
            <span className="material-symbols-outlined text-[36px]" aria-hidden="true">
              cancel
            </span>
          </div>

          <h1 className="font-headline text-headline-lg text-on-surface uppercase">
            PAYMENT FAILED
          </h1>

          <p className="font-body text-body-md text-on-surface-variant">
            Your bank declined the transaction or the checkout session timed out. No membership was activated.
          </p>

          <div className="w-full bg-surface-container-low border border-outline-variant rounded-lg p-4 flex flex-col gap-2.5 text-left">
            <div className="flex justify-between gap-2 font-body text-body-sm">
              <span className="text-on-surface-variant">Reference ID</span>
              <span className="font-mono text-on-surface tabular-nums">{orderId}</span>
            </div>
            <div className="flex justify-between gap-2 font-body text-body-sm">
              <span className="text-on-surface-variant">Reason</span>
              <span className="font-body text-error">{reason}</span>
            </div>
          </div>

          <div className="w-full grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Button to={`/checkout?plan=${planSlug}`} className="w-full">
              Retry Payment
            </Button>
            <Button to="/contact" variant="surfaceHigh" className="w-full">
              Contact Support
            </Button>
          </div>
        </section>
      </main>
    </div>
  );
}
