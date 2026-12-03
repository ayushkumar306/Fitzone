import PublicLayout from '../components/layout/PublicLayout';
import PlanCard from '../components/ui/PlanCard';
import Button from '../components/ui/Button';
import { useAuth } from '../context/AuthContext';

const PLAN_RULES = [
  {
    icon: 'calendar_month',
    title: 'Calendar Month Validity',
    description: '1, 6, and 12 full calendar months—never short-changed by 30-day estimates.',
  },
  {
    icon: 'verified_user',
    title: 'Verified Activation',
    description: 'Memberships activate immediately upon verified payment confirmation.',
  },
  {
    icon: 'autorenew',
    title: 'Seamless Renewals',
    description: 'Renew anytime—upcoming plans start automatically after your current cycle.',
  },
  {
    icon: 'receipt_long',
    title: 'Transparent INR Pricing',
    description: 'Clear plan tiers with full payment and membership history in your portal.',
  },
];

/**
 * Dedicated Membership Plans page presenting all tiers and membership rules.
 */
export default function MembershipPlansPage() {
  const { plans } = useAuth();
  const activePlans = plans.filter((p) => p.isActive !== false);

  return (
    <PublicLayout>
      <section className="py-16 md:py-24 border-b border-outline-variant bg-surface-container-low">
        <div className="max-w-[1280px] mx-auto px-6">
          <div className="text-center max-w-2xl mx-auto mb-14 flex flex-col gap-3">
            <span className="font-label text-label-md text-primary uppercase tracking-wider">
              Flexible Club Access
            </span>
            <h1 className="font-headline text-display-lg-mobile md:text-display-lg text-on-surface uppercase">
              MEMBERSHIP <span className="text-primary">PLANS</span>
            </h1>
            <p className="font-body text-body-lg text-on-surface-variant">
              Choose 1-month, 6-month, or 1-year training access with instant online checkout.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
            {activePlans.map((plan) => (
              <PlanCard key={plan.id} plan={plan} />
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 md:py-20">
        <div className="max-w-[1280px] mx-auto px-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-12">
            {PLAN_RULES.map((rule) => (
              <div
                key={rule.title}
                className="bg-surface-container border border-outline-variant rounded-lg p-6 flex flex-col gap-3"
              >
                <span className="material-symbols-outlined text-primary text-[26px]" aria-hidden="true">
                  {rule.icon}
                </span>
                <h2 className="font-title text-title-md text-on-surface">{rule.title}</h2>
                <p className="font-body text-body-sm text-on-surface-variant">{rule.description}</p>
              </div>
            ))}
          </div>

          <div className="bg-surface-container border border-outline-variant rounded-xl p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div>
              <h2 className="font-headline text-headline-md text-on-surface uppercase">
                NEED CORPORATE OR TEAM PASSES?
              </h2>
              <p className="font-body text-body-md text-on-surface-variant mt-1">
                Reach out to our front desk for guided club tours or custom inquiries.
              </p>
            </div>
            <Button to="/contact" variant="secondary">
              Contact Front Desk
            </Button>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
