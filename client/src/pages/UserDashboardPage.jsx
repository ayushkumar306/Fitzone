import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  fetchMembershipHistory,
  fetchMyMemberships,
  fetchMyPayments,
} from '../api/memberApi';
import Badge from '../components/ui/Badge';
import BrandLogo from '../components/ui/BrandLogo';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import MediaImage from '../components/ui/MediaImage';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { formatCurrencyINR, formatDateDDMMMYYYY } from '../utils/formatters';

const SIDEBAR_TABS = [
  { id: 'dashboard', label: 'Dashboard', icon: 'dashboard' },
  { id: 'membership', label: 'My Membership', icon: 'card_membership' },
  { id: 'payments', label: 'Payment History', icon: 'receipt_long' },
  { id: 'profile', label: 'Profile', icon: 'person' },
];

const PAYMENT_STATUS_BADGE = {
  paid: 'success',
  failed: 'error',
  pending: 'warning',
  created: 'warning',
  refunded: 'neutral',
};

const MEMBERSHIP_STATUS_BADGE = {
  active: 'success',
  scheduled: 'primary',
  expired: 'error',
  suspended: 'warning',
  cancelled: 'neutral',
  pending: 'warning',
};

/**
 * Member Dashboard backed by live /memberships and /payments APIs.
 */
export default function UserDashboardPage() {
  const { user, plans, updateProfile, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const activePlans = plans.filter((p) => p.isActive !== false);

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [loadingData, setLoadingData] = useState(true);
  const [loadError, setLoadError] = useState('');

  const [activeMembership, setActiveMembership] = useState(null);
  const [scheduledMemberships, setScheduledMemberships] = useState([]);
  const [progress, setProgress] = useState(null);
  const [membershipHistory, setMembershipHistory] = useState([]);
  const [payments, setPayments] = useState([]);

  const [renewModalOpen, setRenewModalOpen] = useState(false);
  const [selectedRenewSlug, setSelectedRenewSlug] = useState('half-yearly');

  const [profileForm, setProfileForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
  });
  const [profileErrors, setProfileErrors] = useState({});
  const [savingProfile, setSavingProfile] = useState(false);

  const loadDashboard = useCallback(async () => {
    try {
      setLoadingData(true);
      setLoadError('');
      const [myData, historyList, paymentList] = await Promise.all([
        fetchMyMemberships(),
        fetchMembershipHistory(),
        fetchMyPayments(),
      ]);
      setActiveMembership(myData.activeMembership || null);
      setScheduledMemberships(myData.scheduledMemberships || []);
      setProgress(myData.progress || null);
      setMembershipHistory(historyList);
      setPayments(paymentList);
      if (myData.activeMembership?.planId?.slug) {
        setSelectedRenewSlug(myData.activeMembership.planId.slug);
      }
    } catch (err) {
      setLoadError(err.friendlyMessage || 'Failed to load dashboard data.');
    } finally {
      setLoadingData(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  useEffect(() => {
    if (user) {
      setProfileForm({ name: user.name || '', phone: user.phone || '' });
    }
  }, [user]);

  const handleLogout = async () => {
    await logout();
    showToast('Signed out of FITZONE.', 'info');
    navigate('/login');
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    const next = {};
    if (!profileForm.name.trim() || profileForm.name.trim().length < 2) {
      next.name = 'Full name must be at least 2 characters.';
    }
    if (!profileForm.phone.trim() || profileForm.phone.trim().length < 7) {
      next.phone = 'Enter a valid phone number.';
    }
    setProfileErrors(next);
    if (Object.keys(next).length > 0) return;

    try {
      setSavingProfile(true);
      await updateProfile(profileForm);
      showToast('Profile details updated.', 'success');
    } catch (err) {
      showToast(err.friendlyMessage || 'Failed to update profile.', 'error');
    } finally {
      setSavingProfile(false);
    }
  };

  const latestExpired = !activeMembership
    ? membershipHistory.find((m) => m.status === 'expired')
    : null;

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-surface text-on-surface">
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-surface/80 lg:hidden"
          aria-hidden="true"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`${
          sidebarOpen ? 'flex fixed inset-y-0 left-0 z-50' : 'hidden'
        } lg:flex lg:static w-[260px] shrink-0 flex-col justify-between bg-surface-container-low border-r border-outline-variant p-6`}
      >
        <div className="flex flex-col gap-8">
          <div className="flex items-center justify-between">
            <BrandLogo to="/" />
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              aria-label="Close sidebar"
              className="lg:hidden text-on-surface-variant hover:text-on-surface"
            >
              <span className="material-symbols-outlined text-[22px]">close</span>
            </button>
          </div>

          <nav aria-label="Member navigation" className="flex flex-col gap-1.5">
            {SIDEBAR_TABS.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(tab.id);
                    setSidebarOpen(false);
                  }}
                  className={`flex items-center gap-3 px-4 py-3 rounded-md text-left transition-colors duration-state-change ${
                    isActive
                      ? 'bg-primary text-on-primary font-label text-label-lg'
                      : 'text-on-surface-variant hover:bg-surface-container hover:text-on-surface font-body text-body-md'
                  }`}
                >
                  <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                    {tab.icon}
                  </span>
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="flex items-center gap-3 px-4 py-3 rounded-md text-error hover:bg-error-container/30 font-body text-body-md transition-colors text-left"
        >
          <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
            logout
          </span>
          <span>Logout</span>
        </button>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="border-b border-outline-variant bg-surface px-6 py-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Toggle menu"
              className="lg:hidden w-10 h-10 rounded-md bg-surface-container border border-outline-variant flex items-center justify-center text-on-surface"
            >
              <span className="material-symbols-outlined text-[22px]">menu</span>
            </button>
            <div className="flex items-center gap-3">
              <MediaImage
                src={user?.avatar}
                alt={user?.name || 'Member'}
                fallbackIcon="person"
                className="w-11 h-11 rounded-full object-cover object-top border border-primary"
              />
              <div>
                <h1 className="font-headline text-headline-md text-on-surface uppercase">
                  WELCOME BACK, {(user?.name || 'Member').toUpperCase()}
                </h1>
                <p className="font-body text-body-sm text-on-surface-variant">
                  Member ID: {user?.memberCode}
                </p>
              </div>
            </div>
          </div>

          {user?.role === 'admin' && (
            <Button to="/admin" variant="secondary" size="sm">
              Open Admin Console
            </Button>
          )}
        </header>

        <main className="flex-1 p-6 md:p-8 max-w-[1200px] w-full mx-auto flex flex-col gap-8">
          {loadError && (
            <div
              role="alert"
              className="rounded-md bg-error-container border border-error/40 px-4 py-3 flex items-center justify-between gap-3 text-on-error-container"
            >
              <span className="font-body text-body-sm">{loadError}</span>
              <Button size="sm" variant="secondary" onClick={loadDashboard}>
                Retry
              </Button>
            </div>
          )}

          {loadingData ? (
            <div className="h-64 rounded-xl bg-surface-container border border-outline-variant animate-pulse" />
          ) : (
            <>
              {(activeTab === 'dashboard' || activeTab === 'membership') && (
                <>
                  {activeMembership ? (
                    <section className="bg-surface-container border border-primary/40 rounded-xl p-6 md:p-8 flex flex-col gap-6">
                      <div className="flex flex-wrap items-start justify-between gap-4">
                        <div className="flex flex-col gap-2">
                          <div className="flex items-center gap-3">
                            <Badge variant="success" showDot>
                              Active
                            </Badge>
                            <span className="font-mono text-mono-md text-on-surface-variant">
                              {activeMembership.planId?.name || 'Membership'} Plan
                            </span>
                          </div>
                          <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface uppercase">
                            {(activeMembership.planId?.name || 'FITZONE').toUpperCase()} —{' '}
                            {activeMembership.planId?.durationMonths || 1} MONTHS ACCESS
                          </h2>
                        </div>

                        <Button
                          type="button"
                          size="sm"
                          onClick={() => setRenewModalOpen(true)}
                        >
                          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                            autorenew
                          </span>
                          <span>Renew Membership</span>
                        </Button>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div className="bg-surface-container-low border border-outline-variant rounded-lg p-4">
                          <p className="font-label text-label-md text-on-surface-variant uppercase">
                            Start Date
                          </p>
                          <p className="font-mono text-title-lg text-on-surface tabular-nums mt-1">
                            {formatDateDDMMMYYYY(activeMembership.startDate)}
                          </p>
                        </div>
                        <div className="bg-surface-container-low border border-outline-variant rounded-lg p-4">
                          <p className="font-label text-label-md text-on-surface-variant uppercase">
                            Expiry Date
                          </p>
                          <p className="font-mono text-title-lg text-on-surface tabular-nums mt-1">
                            {formatDateDDMMMYYYY(activeMembership.endDate)}
                          </p>
                        </div>
                        <div className="bg-surface-container-low border border-outline-variant rounded-lg p-4">
                          <p className="font-label text-label-md text-on-surface-variant uppercase">
                            Remaining Days
                          </p>
                          <p className="font-headline text-headline-lg text-primary tabular-nums mt-0.5">
                            {progress?.remainingDays ?? 0} Days
                          </p>
                        </div>
                      </div>

                      {progress && (
                        <div className="flex flex-col gap-2">
                          <div className="flex justify-between font-body text-body-sm text-on-surface-variant">
                            <span>Membership cycle progress</span>
                            <span className="font-mono tabular-nums text-on-surface">
                              {progress.elapsedDays} / {progress.totalDays} days used ({progress.progressPercent}%)
                            </span>
                          </div>
                          <div className="w-full h-2.5 rounded-full bg-surface-container-highest overflow-hidden">
                            <div
                              className="h-full bg-primary rounded-full transition-all"
                              style={{ width: `${progress.progressPercent}%` }}
                            />
                          </div>
                        </div>
                      )}

                      {scheduledMemberships.map((sched) => (
                        <div
                          key={sched._id}
                          className="rounded-lg bg-primary-container/60 border border-primary/40 px-4 py-3 flex flex-wrap items-center justify-between gap-2"
                        >
                          <div className="flex items-center gap-2.5 text-on-primary-container">
                            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                              event_upcoming
                            </span>
                            <span className="font-body text-body-sm">
                              Scheduled Renewal: <strong>{sched.planId?.name}</strong> starts{' '}
                              <span className="font-mono tabular-nums">
                                {formatDateDDMMMYYYY(sched.startDate)}
                              </span>{' '}
                              until{' '}
                              <span className="font-mono tabular-nums">
                                {formatDateDDMMMYYYY(sched.endDate)}
                              </span>
                              .
                            </span>
                          </div>
                          <Badge variant="primary">Scheduled</Badge>
                        </div>
                      ))}
                    </section>
                  ) : latestExpired ? (
                    <section className="bg-surface-container border border-error rounded-xl p-6 md:p-8 flex flex-col gap-5">
                      <div className="flex flex-wrap items-center justify-between gap-4">
                        <div className="flex flex-col gap-2">
                          <Badge variant="error" showDot>
                            Expired
                          </Badge>
                          <h2 className="font-headline text-headline-lg text-on-surface uppercase">
                            {(latestExpired.planId?.name || 'PREVIOUS').toUpperCase()} PLAN EXPIRED ON{' '}
                            {formatDateDDMMMYYYY(latestExpired.endDate).toUpperCase()}
                          </h2>
                          <p className="font-body text-body-md text-on-surface-variant">
                            Your previous plan has ended. Review available plans or contact the front desk to renew.
                          </p>
                        </div>
                        <Button type="button" onClick={() => setRenewModalOpen(true)}>
                          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                            autorenew
                          </span>
                          <span>Renew Now</span>
                        </Button>
                      </div>
                    </section>
                  ) : (
                    <section className="bg-surface-container border border-outline-variant rounded-xl p-8 text-center flex flex-col items-center gap-4">
                      <div className="w-14 h-14 rounded-full bg-surface-container-high text-on-surface-variant flex items-center justify-center">
                        <span className="material-symbols-outlined text-[28px]" aria-hidden="true">
                          card_membership
                        </span>
                      </div>
                      <h2 className="font-headline text-headline-lg text-on-surface uppercase">
                        NO ACTIVE MEMBERSHIP
                      </h2>
                      <p className="font-body text-body-md text-on-surface-variant max-w-md">
                        You don&apos;t have an active FITZONE plan yet. Browse our Monthly, Half-Yearly, or Yearly plans to get started.
                      </p>
                      <Button to="/membership">Explore Membership Plans</Button>
                    </section>
                  )}

                  {activeTab === 'dashboard' && (
                    <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
                      <Link
                        to="/checkout?plan=yearly"
                        className="bg-surface-container border border-outline-variant rounded-lg p-5 flex items-center justify-between gap-4 hover:border-primary transition-colors"
                      >
                        <div>
                          <h3 className="font-title text-title-md text-on-surface">Upgrade Plan</h3>
                          <p className="font-body text-body-sm text-on-surface-variant">
                            Review Yearly tier &amp; benefits
                          </p>
                        </div>
                        <span className="material-symbols-outlined text-primary text-[24px]" aria-hidden="true">
                          upgrade
                        </span>
                      </Link>
                      <Link
                        to="/membership"
                        className="bg-surface-container border border-outline-variant rounded-lg p-5 flex items-center justify-between gap-4 hover:border-primary transition-colors"
                      >
                        <div>
                          <h3 className="font-title text-title-md text-on-surface">Compare Plans</h3>
                          <p className="font-body text-body-sm text-on-surface-variant">
                            Review Monthly, 6-Month &amp; Yearly tiers
                          </p>
                        </div>
                        <span className="material-symbols-outlined text-primary text-[24px]" aria-hidden="true">
                          fitness_center
                        </span>
                      </Link>
                      <Link
                        to="/contact"
                        className="bg-surface-container border border-outline-variant rounded-lg p-5 flex items-center justify-between gap-4 hover:border-primary transition-colors"
                      >
                        <div>
                          <h3 className="font-title text-title-md text-on-surface">Contact Support</h3>
                          <p className="font-body text-body-sm text-on-surface-variant">
                            Reach our front desk for assistance
                          </p>
                        </div>
                        <span className="material-symbols-outlined text-primary text-[24px]" aria-hidden="true">
                          support_agent
                        </span>
                      </Link>
                    </section>
                  )}

                  {activeTab === 'membership' && (
                    <section className="flex flex-col gap-4">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <h2 className="font-headline text-headline-md text-on-surface uppercase">
                          MEMBERSHIP HISTORY
                        </h2>
                        <Button type="button" size="sm" onClick={() => setRenewModalOpen(true)}>
                          Renewal Information
                        </Button>
                      </div>

                      {membershipHistory.length === 0 ? (
                        <div className="bg-surface-container border border-outline-variant rounded-lg p-8 text-center">
                          <p className="font-body text-body-md text-on-surface-variant">
                            No past or active memberships on record yet.
                          </p>
                        </div>
                      ) : (
                        <div className="w-full overflow-x-auto rounded-lg border border-outline-variant bg-surface-container">
                          <table className="w-full text-left border-collapse">
                            <thead>
                              <tr className="border-b border-outline-variant bg-surface-container-low">
                                <th scope="col" className="px-5 py-3.5 font-label text-label-md text-on-surface-variant uppercase">
                                  Plan
                                </th>
                                <th scope="col" className="px-5 py-3.5 font-label text-label-md text-on-surface-variant uppercase">
                                  Start Date
                                </th>
                                <th scope="col" className="px-5 py-3.5 font-label text-label-md text-on-surface-variant uppercase">
                                  End Date
                                </th>
                                <th scope="col" className="px-5 py-3.5 font-label text-label-md text-on-surface-variant uppercase">
                                  Status
                                </th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-outline-variant">
                              {membershipHistory.map((item) => (
                                <tr key={item._id} className="hover:bg-surface-container-high transition-colors">
                                  <td className="px-5 py-4 font-title text-title-md text-on-surface">
                                    {item.planId?.name || 'Plan'}{' '}
                                    <span className="font-body text-body-sm text-on-surface-variant">
                                      ({item.planId?.durationMonths || 1} mo)
                                    </span>
                                  </td>
                                  <td className="px-5 py-4 font-mono text-mono-md text-on-surface-variant tabular-nums">
                                    {formatDateDDMMMYYYY(item.startDate)}
                                  </td>
                                  <td className="px-5 py-4 font-mono text-mono-md text-on-surface-variant tabular-nums">
                                    {formatDateDDMMMYYYY(item.endDate)}
                                  </td>
                                  <td className="px-5 py-4">
                                    <Badge variant={MEMBERSHIP_STATUS_BADGE[item.status] || 'neutral'}>
                                      {item.status}
                                    </Badge>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </section>
                  )}
                </>
              )}

              {(activeTab === 'dashboard' || activeTab === 'payments') && (
                <section className="flex flex-col gap-4">
                  <div className="flex items-center justify-between">
                    <h2 className="font-headline text-headline-md text-on-surface uppercase">
                      PAYMENT HISTORY &amp; RECENT TRANSACTIONS
                    </h2>
                  </div>

                  {payments.length === 0 ? (
                    <div className="bg-surface-container border border-outline-variant rounded-lg p-8 text-center">
                      <p className="font-body text-body-md text-on-surface-variant">
                        No payment transactions recorded yet.
                      </p>
                    </div>
                  ) : (
                    <div className="w-full overflow-x-auto rounded-lg border border-outline-variant bg-surface-container">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="border-b border-outline-variant bg-surface-container-low">
                            <th scope="col" className="px-5 py-3.5 font-label text-label-md text-on-surface-variant uppercase">
                              Payment ID
                            </th>
                            <th scope="col" className="px-5 py-3.5 font-label text-label-md text-on-surface-variant uppercase">
                              Plan
                            </th>
                            <th scope="col" className="px-5 py-3.5 font-label text-label-md text-on-surface-variant uppercase">
                              Date
                            </th>
                            <th scope="col" className="px-5 py-3.5 font-label text-label-md text-on-surface-variant uppercase">
                              Amount
                            </th>
                            <th scope="col" className="px-5 py-3.5 font-label text-label-md text-on-surface-variant uppercase">
                              Status
                            </th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-outline-variant">
                          {payments.map((tx) => (
                            <tr key={tx._id} className="hover:bg-surface-container-high transition-colors">
                              <td className="px-5 py-4 font-mono text-mono-md text-on-surface tabular-nums">
                                {tx.razorpayPaymentId || tx.razorpayOrderId || tx._id}
                              </td>
                              <td className="px-5 py-4 font-body text-body-md text-on-surface">
                                {tx.planId?.name || 'Membership'}
                              </td>
                              <td className="px-5 py-4 font-mono text-mono-md text-on-surface-variant tabular-nums">
                                {formatDateDDMMMYYYY(tx.createdAt)}
                              </td>
                              <td className="px-5 py-4 font-mono text-mono-md text-on-surface tabular-nums">
                                {formatCurrencyINR(tx.amount)}
                              </td>
                              <td className="px-5 py-4">
                                <Badge variant={PAYMENT_STATUS_BADGE[tx.status] || 'neutral'}>
                                  {tx.status}
                                </Badge>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </section>
              )}

              {activeTab === 'profile' && (
                <section className="bg-surface-container border border-outline-variant rounded-xl p-6 md:p-8 flex flex-col gap-6">
                  <div className="flex items-center gap-4 border-b border-outline-variant pb-6">
                    <MediaImage
                      src={user?.avatar}
                      alt={user?.name || 'Member'}
                      fallbackIcon="person"
                      className="w-16 h-16 rounded-full object-cover object-top border border-primary"
                    />
                    <div>
                      <h2 className="font-headline text-headline-lg text-on-surface uppercase">
                        {user?.name}
                      </h2>
                      <p className="font-mono text-mono-md text-primary">{user?.memberCode}</p>
                    </div>
                  </div>

                  <form onSubmit={handleSaveProfile} noValidate className="flex flex-col gap-5 max-w-xl">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <Input
                        id="profile-name"
                        label="Full name"
                        value={profileForm.name}
                        onChange={(e) => {
                          setProfileForm((prev) => ({ ...prev, name: e.target.value }));
                          if (profileErrors.name) {
                            setProfileErrors((prev) => ({ ...prev, name: undefined }));
                          }
                        }}
                        error={profileErrors.name}
                      />
                      <Input
                        id="profile-phone"
                        label="Phone number"
                        type="tel"
                        inputMode="tel"
                        value={profileForm.phone}
                        onChange={(e) => {
                          setProfileForm((prev) => ({ ...prev, phone: e.target.value }));
                          if (profileErrors.phone) {
                            setProfileErrors((prev) => ({ ...prev, phone: undefined }));
                          }
                        }}
                        error={profileErrors.phone}
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="bg-surface-container-low border border-outline-variant rounded-lg p-4">
                        <p className="font-label text-label-md text-on-surface-variant uppercase">
                          Email Address
                        </p>
                        <p className="font-body text-body-md text-on-surface mt-1">
                          {user?.email}
                        </p>
                      </div>
                      <div className="bg-surface-container-low border border-outline-variant rounded-lg p-4">
                        <p className="font-label text-label-md text-on-surface-variant uppercase">
                          Account Role
                        </p>
                        <p className="font-body text-body-md text-on-surface capitalize mt-1">
                          {user?.role}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <Button type="submit" loading={savingProfile}>
                        {savingProfile ? 'Saving...' : 'Save Profile Changes'}
                      </Button>
                    </div>
                  </form>
                </section>
              )}
            </>
          )}
        </main>
      </div>

      {/* Renewal Information Modal */}
      {renewModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="renew-modal-title"
          className="fixed inset-0 z-50 bg-surface/80 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div className="w-full max-w-lg bg-surface-container border border-outline rounded-xl p-6 flex flex-col gap-5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-outline-variant pb-4">
              <div>
                <h2 id="renew-modal-title" className="font-headline text-headline-md text-on-surface uppercase">
                  RENEWAL INFORMATION
                </h2>
                <p className="font-body text-body-sm text-on-surface-variant">
                  {activeMembership
                    ? `Renewals start automatically after ${formatDateDDMMMYYYY(activeMembership.endDate)}.`
                    : 'Choose a plan to review pricing and availability.'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setRenewModalOpen(false)}
                aria-label="Close renewal dialog"
                className="text-on-surface-variant hover:text-on-surface"
              >
                <span className="material-symbols-outlined text-[22px]">close</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {activePlans.map((plan) => {
                const selected = selectedRenewSlug === plan.slug;
                return (
                  <button
                    key={plan.id}
                    type="button"
                    onClick={() => setSelectedRenewSlug(plan.slug)}
                    className={`text-left p-4 rounded-lg transition-colors ${
                      selected
                        ? 'border-2 border-primary bg-surface-container-high'
                        : 'border border-outline-variant bg-surface-container-low hover:border-primary'
                    }`}
                  >
                    <p className={`font-label text-label-md uppercase ${selected ? 'text-primary' : 'text-on-surface-variant'}`}>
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

            <p className="font-body text-body-sm text-warning bg-warning/10 border border-warning/30 rounded-lg px-4 py-2.5">
              Online Razorpay payments are temporarily unavailable. You can preview the checkout summary or contact our club desk for renewal assistance.
            </p>

            <div className="flex items-center justify-end gap-3 pt-1">
              <Button variant="secondary" size="sm" onClick={() => setRenewModalOpen(false)}>
                Close
              </Button>
              <Button
                size="sm"
                onClick={() => {
                  setRenewModalOpen(false);
                  navigate(`/checkout?plan=${selectedRenewSlug}`);
                }}
              >
                View Checkout Summary
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
