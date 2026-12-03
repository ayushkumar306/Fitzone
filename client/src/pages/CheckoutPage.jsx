import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  createPaymentOrder,
  fetchPaymentConfigStatus,
  markRazorpayPaymentFailed,
  verifyRazorpayPayment,
} from '../api/memberApi';
import BrandLogo from '../components/ui/BrandLogo';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { formatCurrencyINR } from '../utils/formatters';
import loadRazorpay from '../utils/loadRazorpay';

/**
 * Membership checkout page integrated with the official Razorpay Checkout SDK.
 */
export default function CheckoutPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user, plans, plansLoading } = useAuth();
  const { showToast } = useToast();

  const activePlans = plans.filter((p) => p.isActive !== false);
  const planSlug = searchParams.get('plan') || 'half-yearly';
  const selectedPlan =
    activePlans.find((p) => p.slug === planSlug) || activePlans[1] || activePlans[0] || null;

  const [gatewayConfigured, setGatewayConfigured] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [statusNotice, setStatusNotice] = useState('');

  useEffect(() => {
    let active = true;
    fetchPaymentConfigStatus()
      .then((res) => {
        if (active) setGatewayConfigured(Boolean(res?.configured));
      })
      .catch(() => {
        if (active) setGatewayConfigured(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleSelectPlan = (plan) => {
    setStatusNotice('');
    setSearchParams({ plan: plan.slug }, { replace: true });
  };

  const handlePayWithRazorpay = async () => {
    if (!user) {
      showToast('Please sign in to purchase a membership.', 'info');
      navigate('/login', { state: { from: `/checkout?plan=${selectedPlan.slug}` } });
      return;
    }
    if (!selectedPlan) return;

    setStatusNotice('');
    setProcessing(true);

    try {
      const sdkLoaded = await loadRazorpay();
      if (!sdkLoaded || !window.Razorpay) {
        throw new Error('Unable to load Razorpay Checkout SDK. Check your internet connection.');
      }

      const orderRes = await createPaymentOrder(selectedPlan.id);
      const { order, plan } = orderRes;

      const options = {
        key: order.keyId,
        amount: order.amount,
        currency: order.currency,
        name: 'FITZONE',
        description: `${plan.name} Membership (${plan.durationMonths} ${plan.durationMonths === 1 ? 'Month' : 'Months'})`,
        order_id: order.orderId,
        prefill: {
          name: user.name,
          email: user.email,
          contact: user.phone,
        },
        theme: {
          color: '#B9FF66',
        },
        handler: async (response) => {
          try {
            setVerifying(true);
            const verified = await verifyRazorpayPayment({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            });
            showToast('Payment verified! Membership updated.', 'success');
            navigate('/payment/success', {
              state: {
                paymentId: response.razorpay_payment_id,
                orderId: response.razorpay_order_id,
                plan,
                amount: order.amountInr,
                validUntil: verified.membership?.endDate,
                isScheduled: verified.membership?.status === 'scheduled',
                memberName: user.name,
              },
            });
          } catch (verifyErr) {
            showToast(
              verifyErr.friendlyMessage || 'Payment signature verification failed.',
              'error',
            );
            navigate('/payment/failure', {
              state: {
                orderId: response.razorpay_order_id,
                reason: verifyErr.friendlyMessage || 'SIGNATURE_VERIFICATION_FAILED',
                planSlug: selectedPlan.slug,
              },
            });
          } finally {
            setVerifying(false);
          }
        },
        modal: {
          ondismiss: () => {
            setProcessing(false);
            setStatusNotice(
              'Checkout was cancelled. No amount was deducted and your membership was not changed.',
            );
            showToast('Payment checkout cancelled.', 'warning');
          },
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.on('payment.failed', async (failResp) => {
        const reason =
          failResp?.error?.description ||
          failResp?.error?.reason ||
          failResp?.error?.code ||
          'PAYMENT_FAILED';
        try {
          await markRazorpayPaymentFailed({
            razorpay_order_id: order.orderId,
            razorpay_payment_id: failResp?.error?.metadata?.payment_id,
            reason,
          });
        } catch {
          // Non-blocking audit record
        }
        setProcessing(false);
        showToast('Payment failed. No membership was activated.', 'error');
        navigate('/payment/failure', {
          state: {
            orderId: order.orderId,
            reason,
            planSlug: selectedPlan.slug,
          },
        });
      });

      rzp.open();
      setProcessing(false);
    } catch (err) {
      setProcessing(false);
      const msg = err.friendlyMessage || err.message || 'Unable to start Razorpay checkout.';
      setStatusNotice(msg);
      showToast(msg, 'error');
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface">
      <header className="border-b border-outline-variant bg-surface">
        <div className="max-w-[1120px] mx-auto px-6 h-20 flex items-center justify-between gap-4">
          <Link
            to="/membership"
            className="inline-flex items-center gap-2 font-body text-body-md text-on-surface-variant hover:text-primary transition-colors"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              arrow_back
            </span>
            <span>Back to Plans</span>
          </Link>

          <BrandLogo to="/" />

          <div className="flex items-center gap-1.5 text-primary">
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              verified_user
            </span>
            <span className="font-label text-label-md uppercase hidden sm:inline">
              Razorpay Test Mode
            </span>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-[1120px] w-full mx-auto px-6 py-10 flex flex-col gap-6">
        {!gatewayConfigured && (
          <div
            role="alert"
            className="rounded-xl bg-warning/10 border border-warning/40 px-5 py-4 flex flex-wrap items-center justify-between gap-4"
          >
            <div className="flex items-start gap-3">
              <span className="material-symbols-outlined text-warning text-[22px] mt-0.5" aria-hidden="true">
                warning
              </span>
              <div>
                <p className="font-title text-title-md text-on-surface">
                  Razorpay Test Mode keys pending configuration
                </p>
                <p className="font-body text-body-sm text-on-surface-variant mt-0.5">
                  Configure RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET, and RAZORPAY_WEBHOOK_SECRET in server/.env to complete live Test Mode transactions.
                </p>
              </div>
            </div>
          </div>
        )}

        {statusNotice && (
          <div
            role="alert"
            className="rounded-xl bg-error-container border border-error/40 px-5 py-4 flex items-center gap-3 text-on-error-container"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              info
            </span>
            <span className="font-body text-body-sm">{statusNotice}</span>
          </div>
        )}

        {verifying && (
          <div
            role="status"
            className="rounded-xl bg-primary-container border border-primary/40 px-5 py-4 flex items-center gap-3 text-on-primary-container"
          >
            <span
              className="w-4 h-4 rounded-full border-2 border-current border-t-transparent animate-spin"
              aria-hidden="true"
            />
            <span className="font-body text-body-sm">
              Verifying payment signature with server...
            </span>
          </div>
        )}

        {plansLoading ? (
          <div className="h-96 rounded-xl bg-surface-container border border-outline-variant animate-pulse" />
        ) : !selectedPlan ? (
          <div className="bg-surface-container border border-outline-variant rounded-xl p-8 text-center">
            <p className="font-body text-body-md text-on-surface-variant">
              No active plans available for checkout right now.
            </p>
          </div>
        ) : (
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-7 flex flex-col gap-6">
              <div>
                <h1 className="font-headline text-display-md-mobile md:text-display-md text-on-surface uppercase">
                  COMPLETE YOUR MEMBERSHIP
                </h1>
                <p className="font-body text-body-md text-on-surface-variant mt-1">
                  Select your plan and pay securely via Razorpay Checkout.
                </p>
              </div>

              <div className="bg-surface-container border border-outline-variant rounded-xl p-6 flex flex-col gap-4">
                <h2 className="font-headline text-headline-md text-on-surface uppercase">
                  1. SELECTED PLAN
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {activePlans.map((plan) => {
                    const isActive = selectedPlan.slug === plan.slug;
                    return (
                      <button
                        key={plan.id}
                        type="button"
                        onClick={() => handleSelectPlan(plan)}
                        className={`text-left p-4 rounded-lg transition-colors duration-state-change ${
                          isActive
                            ? 'border-2 border-primary bg-surface-container-high'
                            : 'border border-outline-variant bg-surface-container-low hover:border-primary'
                        }`}
                      >
                        <p
                          className={`font-label text-label-md uppercase ${
                            isActive ? 'text-primary' : 'text-on-surface-variant'
                          }`}
                        >
                          {plan.name}
                        </p>
                        <p className="font-headline text-headline-md text-on-surface tabular-nums mt-1">
                          {formatCurrencyINR(plan.price)}
                        </p>
                        <p className="font-body text-body-sm text-on-surface-variant">
                          {plan.durationLabel}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="bg-surface-container border border-outline-variant rounded-xl p-6 flex flex-col gap-5">
                <h2 className="font-headline text-headline-md text-on-surface uppercase">
                  2. MEMBER DETAILS
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Input
                    id="checkout-name"
                    label="Full name"
                    value={user?.name || ''}
                    placeholder="Sign in to prefill"
                    readOnly
                  />
                  <Input
                    id="checkout-phone"
                    label="Phone number"
                    type="tel"
                    value={user?.phone || ''}
                    placeholder="Sign in to prefill"
                    readOnly
                  />
                </div>
                <Input
                  id="checkout-email"
                  label="Email for receipt"
                  type="email"
                  value={user?.email || ''}
                  placeholder="Sign in to prefill"
                  readOnly
                />
                {!user && (
                  <p className="font-body text-body-sm text-on-surface-variant">
                    Please{' '}
                    <Link
                      to="/login"
                      state={{ from: `/checkout?plan=${selectedPlan.slug}` }}
                      className="text-primary font-semibold hover:underline"
                    >
                      sign in
                    </Link>{' '}
                    before completing your membership payment.
                  </p>
                )}
              </div>
            </div>

            <aside className="lg:col-span-5 bg-surface-container border border-outline-variant rounded-xl p-6 flex flex-col gap-6">
              <div className="flex items-center justify-between border-b border-outline-variant pb-4">
                <h2 className="font-headline text-headline-md text-on-surface uppercase">
                  ORDER SUMMARY
                </h2>
                <span className="px-3 py-1 rounded-full bg-primary-container text-on-primary-container font-label text-label-md uppercase">
                  {selectedPlan.durationLabel}
                </span>
              </div>

              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-title text-title-lg text-on-surface">
                    {selectedPlan.name} Membership
                  </span>
                  <span className="font-mono text-mono-md text-on-surface tabular-nums">
                    {formatCurrencyINR(selectedPlan.price)}
                  </span>
                </div>
                <p className="font-body text-body-sm text-on-surface-variant">
                  {selectedPlan.checkoutValidity}
                </p>
              </div>

              <ul className="flex flex-col gap-2.5 py-4 border-y border-outline-variant">
                {selectedPlan.benefits.map((benefit) => (
                  <li
                    key={benefit}
                    className="flex items-center gap-2 font-body text-body-sm text-on-surface"
                  >
                    <span className="material-symbols-outlined text-primary text-[18px]" aria-hidden="true">
                      check_circle
                    </span>
                    <span>{benefit}</span>
                  </li>
                ))}
              </ul>

              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between text-body-sm text-on-surface-variant">
                  <span>Subtotal (incl. GST)</span>
                  <span className="font-mono tabular-nums">
                    {formatCurrencyINR(selectedPlan.price)}
                  </span>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-outline-variant">
                  <span className="font-title text-title-lg text-on-surface">Total Amount</span>
                  <span className="font-headline text-headline-lg text-primary tabular-nums">
                    {formatCurrencyINR(selectedPlan.price)}
                  </span>
                </div>
              </div>

              <Button
                type="button"
                size="lg"
                loading={processing || verifying}
                disabled={processing || verifying}
                onClick={handlePayWithRazorpay}
                className="w-full py-4"
              >
                {!processing && !verifying && (
                  <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                    bolt
                  </span>
                )}
                <span>
                  {verifying
                    ? 'Verifying Payment...'
                    : processing
                      ? 'Opening Checkout...'
                      : 'PAY WITH RAZORPAY'}
                </span>
              </Button>

              <div className="flex items-center justify-center gap-2 text-on-surface-variant">
                <span className="material-symbols-outlined text-[18px] text-primary" aria-hidden="true">
                  lock
                </span>
                <span className="font-body text-body-sm">
                  Secured by Razorpay • UPI, Cards, NetBanking
                </span>
              </div>
            </aside>
          </section>
        )}
      </main>
    </div>
  );
}
