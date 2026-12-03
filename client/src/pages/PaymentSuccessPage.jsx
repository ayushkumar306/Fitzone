import { useLocation } from 'react-router-dom';
import BrandLogo from '../components/ui/BrandLogo';
import Button from '../components/ui/Button';
import { formatCurrencyINR, formatDateDDMMMYYYY } from '../utils/formatters';

/**
 * Dedicated Payment Success confirmation page matching Stitch view-success design.
 */
export default function PaymentSuccessPage() {
  const { state } = useLocation();

  const paymentId = state?.paymentId || 'pay_RZP948102';
  const amount = state?.amount || 4999;
  const planName = state?.plan?.name || 'Half-Yearly';
  const validUntil = state?.validUntil || '2027-06-01T00:00:00.000Z';
  const memberName = state?.memberName || 'Ayush Kumar';
  const isScheduled = Boolean(state?.isScheduled);

  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface">
      <header className="border-b border-outline-variant bg-surface">
        <div className="max-w-[1120px] mx-auto px-6 h-20 flex items-center justify-between">
          <BrandLogo to="/" />
          <div className="flex items-center gap-1.5 text-primary">
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              verified_user
            </span>
            <span className="font-label text-label-md uppercase">Payment Verified</span>
          </div>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center px-6 py-12">
        <section className="w-full max-w-lg bg-surface-container border border-primary rounded-xl p-8 text-center flex flex-col items-center gap-5">
          <div className="w-16 h-16 rounded-full bg-primary-container text-primary flex items-center justify-center">
            <span className="material-symbols-outlined text-[36px]" aria-hidden="true">
              check_circle
            </span>
          </div>

          <h1 className="font-headline text-headline-lg text-on-surface uppercase">
            PAYMENT SUCCESSFUL
          </h1>

          <p className="font-body text-body-md text-on-surface-variant">
            {isScheduled
              ? `Your FITZONE ${planName} renewal is scheduled and will activate automatically after your current cycle, ${memberName}!`
              : `Your FITZONE ${planName} Membership is now active. Welcome to the club, ${memberName}!`}
          </p>

          <div className="w-full bg-surface-container-low border border-outline-variant rounded-lg p-4 flex flex-col gap-2.5 text-left">
            <div className="flex justify-between gap-2 font-body text-body-sm">
              <span className="text-on-surface-variant">Razorpay Payment ID</span>
              <span className="font-mono text-on-surface tabular-nums">{paymentId}</span>
            </div>
            <div className="flex justify-between gap-2 font-body text-body-sm">
              <span className="text-on-surface-variant">Plan</span>
              <span className="font-body text-on-surface font-semibold">{planName}</span>
            </div>
            <div className="flex justify-between gap-2 font-body text-body-sm">
              <span className="text-on-surface-variant">Amount Paid</span>
              <span className="font-mono text-primary tabular-nums">
                {formatCurrencyINR(amount)}
              </span>
            </div>
            <div className="flex justify-between gap-2 font-body text-body-sm">
              <span className="text-on-surface-variant">Valid Until</span>
              <span className="font-mono text-on-surface tabular-nums">
                {formatDateDDMMMYYYY(validUntil)}
              </span>
            </div>
          </div>

          <div className="w-full flex flex-col sm:flex-row gap-3">
            <Button to="/dashboard" className="w-full">
              Go to Member Dashboard
            </Button>
            <Button to="/" variant="surfaceHigh" className="w-full">
              Back to Home
            </Button>
          </div>
        </section>
      </main>
    </div>
  );
}
