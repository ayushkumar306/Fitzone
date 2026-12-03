import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  createAdminPlan,
  fetchAdminContacts,
  fetchAdminDashboard,
  fetchAdminMemberships,
  fetchAdminPayments,
  fetchAdminPlans,
  fetchAdminUsers,
  toggleAdminUserStatus,
  updateAdminContactStatus,
  updateAdminMembershipStatus,
  updateAdminPlan,
} from '../api/adminApi';
import { fetchPaymentConfigStatus } from '../api/memberApi';
import PlanFormModal from '../components/admin/PlanFormModal';
import Badge from '../components/ui/Badge';
import BrandLogo from '../components/ui/BrandLogo';
import Button from '../components/ui/Button';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { formatCurrencyINR, formatDateDDMMMYYYY } from '../utils/formatters';

const TITLE_MAP = {
  overview: 'ADMIN OVERVIEW',
  users: 'MEMBER DIRECTORY',
  memberships: 'MEMBERSHIP MANAGEMENT',
  plans: 'PLANS MANAGEMENT',
  payments: 'PAYMENT RECORDS',
  messages: 'CONTACT MESSAGES',
  settings: 'CLUB SETTINGS',
};

const STATUS_BADGE = {
  active: 'success',
  paid: 'success',
  resolved: 'success',
  scheduled: 'primary',
  new: 'primary',
  read: 'neutral',
  pending: 'warning',
  created: 'warning',
  suspended: 'warning',
  expired: 'error',
  failed: 'error',
  cancelled: 'neutral',
};

/**
 * Admin Dashboard backed by live /api/admin/* endpoints and MongoDB Atlas.
 */
export default function AdminDashboardPage() {
  const { refreshPlans, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(true);

  const [stats, setStats] = useState({
    totalMembers: 0,
    activeMemberships: 0,
    expiredMemberships: 0,
    revenueCollected: 0,
    pendingPayments: 0,
    newRegistrations: 0,
    newContactsCount: 0,
  });
  const [recentRegistrations, setRecentRegistrations] = useState([]);
  const [recentPayments, setRecentPayments] = useState([]);

  const [users, setUsers] = useState([]);
  const [userSearch, setUserSearch] = useState('');
  const [userFilter, setUserFilter] = useState('all');
  const [selectedUser, setSelectedUser] = useState(null);

  const [memberships, setMemberships] = useState([]);
  const [membershipFilter, setMembershipFilter] = useState('all');

  const [adminPlans, setAdminPlans] = useState([]);
  const [planModalState, setPlanModalState] = useState({ open: false, plan: null });

  const [payments, setPayments] = useState([]);
  const [paymentFilter, setPaymentFilter] = useState('all');

  const [contacts, setContacts] = useState([]);
  const [contactFilter, setContactFilter] = useState('all');
  const [selectedContact, setSelectedContact] = useState(null);
  const [razorpayConfigured, setRazorpayConfigured] = useState(false);

  const loadAllAdminData = useCallback(async () => {
    try {
      setLoading(true);
      const [dash, usersRes, memRes, plansList, payRes, contactRes, rzpStatus] = await Promise.all([
        fetchAdminDashboard(),
        fetchAdminUsers({ limit: 50 }),
        fetchAdminMemberships({ limit: 50 }),
        fetchAdminPlans(),
        fetchAdminPayments({ limit: 50 }),
        fetchAdminContacts({ limit: 50 }),
        fetchPaymentConfigStatus().catch(() => ({ configured: false })),
      ]);
      setStats(dash.stats || {});
      setRecentRegistrations(dash.recentRegistrations || []);
      setRecentPayments(dash.recentPayments || []);
      setUsers(usersRes.users || []);
      setMemberships(memRes.memberships || []);
      setAdminPlans(plansList);
      setPayments(payRes.payments || []);
      setContacts(contactRes.contacts || []);
      setRazorpayConfigured(Boolean(rzpStatus?.configured));
    } catch (err) {
      showToast(err.friendlyMessage || 'Failed to load admin console data.', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadAllAdminData();
  }, [loadAllAdminData]);

  const newContactsCount = useMemo(
    () => contacts.filter((c) => c.status === 'new').length,
    [contacts],
  );

  const filteredUsers = useMemo(() => {
    const q = userSearch.trim().toLowerCase();
    return users.filter((u) => {
      const matchSearch =
        !q || u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q);
      const matchActive =
        userFilter === 'all' ||
        (userFilter === 'active' && u.isActive) ||
        (userFilter === 'inactive' && !u.isActive);
      return matchSearch && matchActive;
    });
  }, [users, userSearch, userFilter]);

  const filteredMemberships = useMemo(() => {
    if (membershipFilter === 'all') return memberships;
    return memberships.filter((m) => m.status === membershipFilter);
  }, [memberships, membershipFilter]);

  const filteredPayments = useMemo(() => {
    if (paymentFilter === 'all') return payments;
    return payments.filter((p) => p.status === paymentFilter);
  }, [payments, paymentFilter]);

  const filteredContacts = useMemo(() => {
    if (contactFilter === 'all') return contacts;
    return contacts.filter((c) => c.status === contactFilter);
  }, [contacts, contactFilter]);

  const handleToggleUserActive = async (targetUser) => {
    const nextActive = !targetUser.isActive;
    try {
      const res = await toggleAdminUserStatus(targetUser._id, nextActive);
      setUsers((prev) =>
        prev.map((u) => (u._id === targetUser._id ? res.user : u)),
      );
      showToast(
        `${targetUser.name} has been ${nextActive ? 'activated' : 'deactivated'}.`,
        nextActive ? 'success' : 'warning',
      );
    } catch (err) {
      showToast(err.friendlyMessage || 'Could not update user status.', 'error');
    }
  };

  const handleMembershipStatus = async (membershipId, nextStatus) => {
    try {
      await updateAdminMembershipStatus(membershipId, { status: nextStatus });
      setMemberships((prev) =>
        prev.map((m) => (m._id === membershipId ? { ...m, status: nextStatus } : m)),
      );
      showToast(`Membership status updated to ${nextStatus}.`, 'info');
    } catch (err) {
      showToast(err.friendlyMessage || 'Could not update membership status.', 'error');
    }
  };

  const handleContactStatus = async (contactId, nextStatus) => {
    try {
      const res = await updateAdminContactStatus(contactId, nextStatus);
      setContacts((prev) =>
        prev.map((c) => (c._id === contactId ? res.contact : c)),
      );
      if (selectedContact?._id === contactId) {
        setSelectedContact(res.contact);
      }
      showToast(`Message marked as ${nextStatus}.`, 'success');
    } catch (err) {
      showToast(err.friendlyMessage || 'Could not update message status.', 'error');
    }
  };

  const handleSavePlan = async (payload) => {
    try {
      if (planModalState.plan) {
        const res = await updateAdminPlan(planModalState.plan._id, payload);
        setAdminPlans((prev) =>
          prev.map((p) => (p._id === planModalState.plan._id ? res.plan : p)),
        );
        showToast(`${payload.name} plan updated.`, 'success');
      } else {
        const res = await createAdminPlan(payload);
        setAdminPlans((prev) => [...prev, res.plan]);
        showToast(`${payload.name} plan created.`, 'success');
      }
      await refreshPlans();
      setPlanModalState({ open: false, plan: null });
    } catch (err) {
      showToast(err.friendlyMessage || 'Could not save plan.', 'error');
    }
  };

  const handleLogout = async () => {
    await logout();
    showToast('Signed out of Admin Console.', 'info');
    navigate('/login');
  };

  const navItems = [
    { id: 'overview', label: 'Overview', icon: 'analytics' },
    { id: 'users', label: 'Users', icon: 'group' },
    { id: 'memberships', label: 'Memberships', icon: 'card_membership' },
    { id: 'plans', label: 'Plans', icon: 'sell' },
    { id: 'payments', label: 'Payments', icon: 'payments' },
    { id: 'messages', label: 'Contact Messages', icon: 'mail', badge: newContactsCount },
    { id: 'settings', label: 'Settings', icon: 'settings' },
  ];

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-surface text-on-surface">
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-surface/80 lg:hidden"
          aria-hidden="true"
        />
      )}

      {/* Admin Sidebar */}
      <aside
        className={`${
          sidebarOpen ? 'flex fixed inset-y-0 left-0 z-50' : 'hidden'
        } lg:flex lg:static w-[260px] shrink-0 flex-col justify-between bg-surface-container-low border-r border-outline-variant p-6`}
      >
        <div className="flex flex-col gap-8">
          <div className="flex items-center justify-between">
            <BrandLogo to="/" subtitle="Admin Console" />
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              aria-label="Close admin sidebar"
              className="lg:hidden text-on-surface-variant hover:text-on-surface"
            >
              <span className="material-symbols-outlined text-[22px]">close</span>
            </button>
          </div>

          <nav aria-label="Admin navigation" className="flex flex-col gap-1.5">
            {navItems.map((item) => {
              const isAct = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(item.id);
                    setSidebarOpen(false);
                  }}
                  className={`flex items-center justify-between gap-3 px-4 py-3 rounded-md text-left transition-colors ${
                    isAct
                      ? 'bg-primary text-on-primary font-label text-label-lg'
                      : 'text-on-surface-variant hover:bg-surface-container hover:text-on-surface font-body text-body-md'
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                      {item.icon}
                    </span>
                    <span>{item.label}</span>
                  </span>
                  {item.badge > 0 && (
                    <span
                      className={`px-2 py-0.5 rounded-full font-label text-label-sm tabular-nums ${
                        isAct ? 'bg-on-primary text-primary' : 'bg-primary text-on-primary'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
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

      {/* Main Admin Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="border-b border-outline-variant bg-surface px-6 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Toggle admin menu"
              className="lg:hidden w-10 h-10 rounded-md bg-surface-container border border-outline-variant flex items-center justify-center text-on-surface"
            >
              <span className="material-symbols-outlined text-[22px]">menu</span>
            </button>
            <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface uppercase">
              {TITLE_MAP[activeTab]}
            </h1>
          </div>
          <div className="flex items-center gap-3">
            <Button size="sm" variant="secondary" onClick={loadAllAdminData}>
              Refresh
            </Button>
            <div className="w-9 h-9 rounded-full bg-primary text-on-primary flex items-center justify-center font-label text-label-md">
              AD
            </div>
          </div>
        </header>

        <main className="flex-1 p-6 md:p-8 max-w-[1280px] w-full mx-auto">
          {loading ? (
            <div className="h-72 rounded-xl bg-surface-container border border-outline-variant animate-pulse" />
          ) : (
            <>
              {/* TAB 1: Overview */}
              {activeTab === 'overview' && (
                <section className="flex flex-col gap-8">
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                    <div className="bg-surface-container border border-outline-variant rounded-xl p-5 flex flex-col gap-1.5">
                      <span className="font-label text-label-md text-on-surface-variant uppercase">
                        Total Members
                      </span>
                      <span className="font-headline text-display-md text-on-surface tabular-nums">
                        {stats.totalMembers}
                      </span>
                      <span className="font-body text-body-sm text-primary">Registered accounts</span>
                    </div>
                    <div className="bg-surface-container border border-outline-variant rounded-xl p-5 flex flex-col gap-1.5">
                      <span className="font-label text-label-md text-on-surface-variant uppercase">
                        Active Memberships
                      </span>
                      <span className="font-headline text-display-md text-primary tabular-nums">
                        {stats.activeMemberships}
                      </span>
                      <span className="font-body text-body-sm text-on-surface-variant">Currently valid</span>
                    </div>
                    <div className="bg-surface-container border border-outline-variant rounded-xl p-5 flex flex-col gap-1.5">
                      <span className="font-label text-label-md text-on-surface-variant uppercase">
                        Expired Memberships
                      </span>
                      <span className="font-headline text-display-md text-error tabular-nums">
                        {stats.expiredMemberships}
                      </span>
                      <span className="font-body text-body-sm text-on-surface-variant">Due for renewal</span>
                    </div>
                    <div className="bg-surface-container border border-outline-variant rounded-xl p-5 flex flex-col gap-1.5">
                      <span className="font-label text-label-md text-on-surface-variant uppercase">
                        Revenue Collected
                      </span>
                      <span className="font-headline text-display-md text-on-surface tabular-nums">
                        {formatCurrencyINR(stats.revenueCollected)}
                      </span>
                      <span className="font-body text-body-sm text-primary">Verified payments</span>
                    </div>
                    <div className="bg-surface-container border border-outline-variant rounded-xl p-5 flex flex-col gap-1.5">
                      <span className="font-label text-label-md text-on-surface-variant uppercase">
                        Pending Payments
                      </span>
                      <span className="font-headline text-display-md text-warning tabular-nums">
                        {stats.pendingPayments}
                      </span>
                      <span className="font-body text-body-sm text-on-surface-variant">Awaiting verification</span>
                    </div>
                    <div className="bg-surface-container border border-outline-variant rounded-xl p-5 flex flex-col gap-1.5">
                      <span className="font-label text-label-md text-on-surface-variant uppercase">
                        New Registrations
                      </span>
                      <span className="font-headline text-display-md text-on-surface tabular-nums">
                        {stats.newRegistrations}
                      </span>
                      <span className="font-body text-body-sm text-primary">Last 30 days</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div className="bg-surface-container border border-outline-variant rounded-xl p-6 flex flex-col gap-4">
                      <h2 className="font-headline text-headline-md text-on-surface uppercase">
                        RECENT REGISTRATIONS
                      </h2>
                      {recentRegistrations.length === 0 ? (
                        <p className="font-body text-body-sm text-on-surface-variant">
                          No registered members yet.
                        </p>
                      ) : (
                        <div className="divide-y divide-outline-variant">
                          {recentRegistrations.map((u) => (
                            <div key={u._id} className="py-3 flex items-center justify-between gap-2">
                              <div>
                                <p className="font-title text-title-md text-on-surface">{u.name}</p>
                                <p className="font-body text-body-sm text-on-surface-variant">{u.email}</p>
                              </div>
                              <span className="font-mono text-body-sm text-on-surface-variant tabular-nums">
                                {formatDateDDMMMYYYY(u.createdAt)}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="bg-surface-container border border-outline-variant rounded-xl p-6 flex flex-col gap-4">
                      <h2 className="font-headline text-headline-md text-on-surface uppercase">
                        RECENT PAYMENTS
                      </h2>
                      {recentPayments.length === 0 ? (
                        <p className="font-body text-body-sm text-on-surface-variant">
                          No payments recorded yet (Razorpay disabled).
                        </p>
                      ) : (
                        <div className="divide-y divide-outline-variant">
                          {recentPayments.map((p) => (
                            <div key={p._id} className="py-3 flex items-center justify-between gap-2">
                              <div>
                                <p className="font-title text-title-md text-on-surface">
                                  {p.userId?.name || 'Member'}
                                </p>
                                <p className="font-mono text-body-sm text-on-surface-variant">
                                  {p.razorpayPaymentId || p.razorpayOrderId || p._id}
                                </p>
                              </div>
                              <span className="font-mono text-title-md text-primary tabular-nums">
                                {formatCurrencyINR(p.amount)}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </section>
              )}

              {/* TAB 2: Users */}
              {activeTab === 'users' && (
                <section className="flex flex-col gap-6">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <input
                      type="search"
                      aria-label="Search members by name or email"
                      placeholder="Search members by name or email..."
                      value={userSearch}
                      onChange={(e) => setUserSearch(e.target.value)}
                      className="w-full sm:w-80 rounded bg-surface-container border border-outline px-4 py-2.5 text-body-md text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                    />
                    <select
                      aria-label="Filter users by account status"
                      value={userFilter}
                      onChange={(e) => setUserFilter(e.target.value)}
                      className="rounded bg-surface-container border border-outline px-4 py-2.5 text-body-md text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                    >
                      <option value="all">All Accounts</option>
                      <option value="active">Active</option>
                      <option value="inactive">Inactive</option>
                    </select>
                  </div>

                  <div className="w-full overflow-x-auto rounded-lg border border-outline-variant bg-surface-container">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-outline-variant bg-surface-container-low">
                          <th className="px-5 py-3.5 font-label text-label-md text-on-surface-variant uppercase">User</th>
                          <th className="px-5 py-3.5 font-label text-label-md text-on-surface-variant uppercase">Phone</th>
                          <th className="px-5 py-3.5 font-label text-label-md text-on-surface-variant uppercase">Role</th>
                          <th className="px-5 py-3.5 font-label text-label-md text-on-surface-variant uppercase">Account</th>
                          <th className="px-5 py-3.5 font-label text-label-md text-on-surface-variant uppercase">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-outline-variant">
                        {filteredUsers.length === 0 ? (
                          <tr>
                            <td colSpan={5} className="px-5 py-8 text-center font-body text-body-md text-on-surface-variant">
                              No matching users found.
                            </td>
                          </tr>
                        ) : (
                          filteredUsers.map((u) => (
                            <tr key={u._id} className="hover:bg-surface-container-high transition-colors">
                              <td className="px-5 py-4">
                                <p className="font-title text-title-md text-on-surface">{u.name}</p>
                                <p className="font-body text-body-sm text-on-surface-variant">{u.email}</p>
                              </td>
                              <td className="px-5 py-4 font-body text-body-md text-on-surface">{u.phone}</td>
                              <td className="px-5 py-4 font-label text-label-md uppercase text-on-surface-variant">
                                {u.role}
                              </td>
                              <td className="px-5 py-4">
                                <Badge variant={u.isActive ? 'success' : 'error'}>
                                  {u.isActive ? 'Active' : 'Inactive'}
                                </Badge>
                              </td>
                              <td className="px-5 py-4">
                                <div className="flex items-center gap-3">
                                  <button
                                    type="button"
                                    onClick={() => setSelectedUser(u)}
                                    className="text-primary font-label text-label-md uppercase hover:underline"
                                  >
                                    View Details
                                  </button>
                                  {u.role !== 'admin' && (
                                    <button
                                      type="button"
                                      onClick={() => handleToggleUserActive(u)}
                                      className="px-2.5 py-1 rounded bg-surface-container-high border border-outline text-on-surface font-label text-label-sm uppercase hover:border-primary"
                                    >
                                      {u.isActive ? 'Deactivate' : 'Activate'}
                                    </button>
                                  )}
                                </div>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </section>
              )}

              {/* TAB 3: Memberships */}
              {activeTab === 'memberships' && (
                <section className="flex flex-col gap-6">
                  <div className="flex justify-end">
                    <select
                      aria-label="Filter memberships by status"
                      value={membershipFilter}
                      onChange={(e) => setMembershipFilter(e.target.value)}
                      className="rounded bg-surface-container border border-outline px-4 py-2.5 text-body-md text-on-surface focus:border-primary focus:outline-none"
                    >
                      <option value="all">All Statuses</option>
                      <option value="active">Active</option>
                      <option value="scheduled">Scheduled</option>
                      <option value="pending">Pending</option>
                      <option value="expired">Expired</option>
                      <option value="suspended">Suspended</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                  </div>

                  <div className="w-full overflow-x-auto rounded-lg border border-outline-variant bg-surface-container">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-outline-variant bg-surface-container-low">
                          <th className="px-5 py-3.5 font-label text-label-md text-on-surface-variant uppercase">Member</th>
                          <th className="px-5 py-3.5 font-label text-label-md text-on-surface-variant uppercase">Plan</th>
                          <th className="px-5 py-3.5 font-label text-label-md text-on-surface-variant uppercase">Start Date</th>
                          <th className="px-5 py-3.5 font-label text-label-md text-on-surface-variant uppercase">Expiry Date</th>
                          <th className="px-5 py-3.5 font-label text-label-md text-on-surface-variant uppercase">Status</th>
                          <th className="px-5 py-3.5 font-label text-label-md text-on-surface-variant uppercase">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-outline-variant">
                        {filteredMemberships.length === 0 ? (
                          <tr>
                            <td colSpan={6} className="px-5 py-8 text-center font-body text-body-md text-on-surface-variant">
                              No memberships found.
                            </td>
                          </tr>
                        ) : (
                          filteredMemberships.map((m) => (
                            <tr key={m._id} className="hover:bg-surface-container-high transition-colors">
                              <td className="px-5 py-4">
                                <p className="font-title text-title-md text-on-surface">{m.userId?.name || 'Member'}</p>
                                <p className="font-body text-body-sm text-on-surface-variant">{m.userId?.email}</p>
                              </td>
                              <td className="px-5 py-4 font-body text-body-md text-on-surface">{m.planId?.name || 'Plan'}</td>
                              <td className="px-5 py-4 font-mono text-mono-md text-on-surface-variant tabular-nums">
                                {formatDateDDMMMYYYY(m.startDate)}
                              </td>
                              <td className="px-5 py-4 font-mono text-mono-md text-on-surface-variant tabular-nums">
                                {formatDateDDMMMYYYY(m.endDate)}
                              </td>
                              <td className="px-5 py-4">
                                <Badge variant={STATUS_BADGE[m.status] || 'neutral'}>{m.status}</Badge>
                              </td>
                              <td className="px-5 py-4">
                                <div className="flex flex-wrap items-center gap-2">
                                  {m.status !== 'active' && (
                                    <button
                                      type="button"
                                      onClick={() => handleMembershipStatus(m._id, 'active')}
                                      className="px-2.5 py-1 rounded bg-primary-container text-on-primary-container font-label text-label-sm uppercase"
                                    >
                                      Activate
                                    </button>
                                  )}
                                  {m.status === 'active' && (
                                    <button
                                      type="button"
                                      onClick={() => handleMembershipStatus(m._id, 'suspended')}
                                      className="px-2.5 py-1 rounded bg-surface-container-high border border-outline text-on-surface font-label text-label-sm uppercase"
                                    >
                                      Suspend
                                    </button>
                                  )}
                                  {m.status !== 'cancelled' && (
                                    <button
                                      type="button"
                                      onClick={() => handleMembershipStatus(m._id, 'cancelled')}
                                      className="px-2.5 py-1 rounded bg-error-container text-on-error-container font-label text-label-sm uppercase"
                                    >
                                      Cancel
                                    </button>
                                  )}
                                </div>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </section>
              )}

              {/* TAB 4: Plans Management */}
              {activeTab === 'plans' && (
                <section className="flex flex-col gap-6">
                  <div className="flex items-center justify-between gap-4">
                    <p className="font-body text-body-md text-on-surface-variant">
                      Manage membership plans, pricing, and availability in MongoDB Atlas.
                    </p>
                    <Button size="sm" onClick={() => setPlanModalState({ open: true, plan: null })}>
                      Create Plan
                    </Button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {adminPlans.map((plan) => (
                      <div
                        key={plan._id}
                        className={`bg-surface-container rounded-xl p-6 flex flex-col gap-4 ${
                          plan.isPopular ? 'border-2 border-primary' : 'border border-outline-variant'
                        }`}
                      >
                        <div className="flex justify-between items-center gap-2">
                          <h3 className="font-headline text-headline-md uppercase">{plan.name}</h3>
                          <span className="font-mono text-headline-md text-primary tabular-nums">
                            {formatCurrencyINR(plan.price)}
                          </span>
                        </div>
                        <p className="font-body text-body-sm text-on-surface-variant">
                          Duration: {plan.durationMonths}{' '}
                          {plan.durationMonths === 1 ? 'Month' : 'Months'}
                          {plan.isPopular ? ' • Most Popular' : ''}
                          {plan.isActive === false ? ' • Disabled' : ''}
                        </p>
                        <ul className="flex flex-col gap-1.5 text-body-sm text-on-surface-variant border-t border-outline-variant pt-3">
                          {(plan.benefits || []).map((b) => (
                            <li key={b}>• {b}</li>
                          ))}
                        </ul>
                        <Button
                          variant={plan.isPopular ? 'primary' : 'surfaceHigh'}
                          size="sm"
                          onClick={() => setPlanModalState({ open: true, plan })}
                          className="mt-auto w-full"
                        >
                          Edit Price &amp; Benefits
                        </Button>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {/* TAB 5: Payments */}
              {activeTab === 'payments' && (
                <section className="flex flex-col gap-6">
                  <div className="flex justify-end">
                    <select
                      aria-label="Filter payments by status"
                      value={paymentFilter}
                      onChange={(e) => setPaymentFilter(e.target.value)}
                      className="rounded bg-surface-container border border-outline px-4 py-2.5 text-body-md text-on-surface focus:border-primary focus:outline-none"
                    >
                      <option value="all">All Statuses</option>
                      <option value="paid">Paid</option>
                      <option value="pending">Pending</option>
                      <option value="failed">Failed</option>
                    </select>
                  </div>

                  <div className="w-full overflow-x-auto rounded-lg border border-outline-variant bg-surface-container">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-outline-variant bg-surface-container-low">
                          <th className="px-5 py-3.5 font-label text-label-md text-on-surface-variant uppercase">Payment ID</th>
                          <th className="px-5 py-3.5 font-label text-label-md text-on-surface-variant uppercase">User</th>
                          <th className="px-5 py-3.5 font-label text-label-md text-on-surface-variant uppercase">Plan</th>
                          <th className="px-5 py-3.5 font-label text-label-md text-on-surface-variant uppercase">Amount</th>
                          <th className="px-5 py-3.5 font-label text-label-md text-on-surface-variant uppercase">Status</th>
                          <th className="px-5 py-3.5 font-label text-label-md text-on-surface-variant uppercase">Date</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-outline-variant">
                        {filteredPayments.length === 0 ? (
                          <tr>
                            <td colSpan={6} className="px-5 py-8 text-center font-body text-body-md text-on-surface-variant">
                              No payment records yet (Razorpay is currently disabled).
                            </td>
                          </tr>
                        ) : (
                          filteredPayments.map((tx) => (
                            <tr key={tx._id} className="hover:bg-surface-container-high transition-colors">
                              <td className="px-5 py-4 font-mono text-mono-md text-on-surface tabular-nums">
                                {tx.razorpayPaymentId || tx.razorpayOrderId || tx._id}
                              </td>
                              <td className="px-5 py-4 font-body text-body-md text-on-surface">
                                {tx.userId?.name || 'Member'}
                              </td>
                              <td className="px-5 py-4 font-body text-body-md text-on-surface-variant">
                                {tx.planId?.name || 'Plan'}
                              </td>
                              <td className="px-5 py-4 font-mono text-mono-md text-on-surface tabular-nums">
                                {formatCurrencyINR(tx.amount)}
                              </td>
                              <td className="px-5 py-4">
                                <Badge variant={STATUS_BADGE[tx.status] || 'neutral'}>{tx.status}</Badge>
                              </td>
                              <td className="px-5 py-4 font-mono text-mono-md text-on-surface-variant tabular-nums">
                                {formatDateDDMMMYYYY(tx.createdAt)}
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </section>
              )}

              {/* TAB 6: Contact Messages */}
              {activeTab === 'messages' && (
                <section className="flex flex-col gap-6">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <h2 className="font-headline text-headline-md uppercase">
                      INCOMING CONTACT MESSAGES ({contacts.length})
                    </h2>
                    <select
                      aria-label="Filter messages by status"
                      value={contactFilter}
                      onChange={(e) => setContactFilter(e.target.value)}
                      className="rounded bg-surface-container border border-outline px-4 py-2.5 text-body-md text-on-surface focus:border-primary focus:outline-none"
                    >
                      <option value="all">All Messages</option>
                      <option value="new">New</option>
                      <option value="read">Read</option>
                      <option value="resolved">Resolved</option>
                    </select>
                  </div>

                  {filteredContacts.length === 0 ? (
                    <div className="bg-surface-container border border-outline-variant rounded-xl p-8 text-center">
                      <p className="font-body text-body-md text-on-surface-variant">
                        No contact messages found.
                      </p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 gap-4">
                      {filteredContacts.map((msg) => (
                        <article
                          key={msg._id}
                          className="bg-surface-container border border-outline-variant rounded-xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4"
                        >
                          <div className="flex flex-col gap-1.5">
                            <div className="flex flex-wrap items-center gap-3">
                              <h3 className="font-title text-title-md text-on-surface">{msg.subject}</h3>
                              <Badge variant={STATUS_BADGE[msg.status] || 'neutral'}>{msg.status}</Badge>
                            </div>
                            <p className="font-body text-body-sm text-on-surface-variant">
                              From <strong>{msg.name}</strong> ({msg.email} • {msg.phone}) —{' '}
                              {formatDateDDMMMYYYY(msg.createdAt)}
                            </p>
                            <p className="font-body text-body-md text-on-surface mt-1">{msg.message}</p>
                          </div>

                          <div className="flex flex-wrap items-center gap-2 shrink-0">
                            <Button
                              size="sm"
                              variant="surfaceHigh"
                              onClick={() => setSelectedContact(msg)}
                            >
                              View
                            </Button>
                            {msg.status === 'new' && (
                              <Button
                                size="sm"
                                variant="secondary"
                                onClick={() => handleContactStatus(msg._id, 'read')}
                              >
                                Mark Read
                              </Button>
                            )}
                            {msg.status !== 'resolved' && (
                              <Button
                                size="sm"
                                onClick={() => handleContactStatus(msg._id, 'resolved')}
                              >
                                Resolve
                              </Button>
                            )}
                          </div>
                        </article>
                      ))}
                    </div>
                  )}
                </section>
              )}

              {/* TAB 7: Settings */}
              {activeTab === 'settings' && (
                <section className="bg-surface-container border border-outline-variant rounded-xl p-6 md:p-8 flex flex-col gap-6 max-w-2xl">
                  <div>
                    <h2 className="font-headline text-headline-md uppercase">CLUB &amp; PAYMENT SETTINGS</h2>
                    <p className="font-body text-body-md text-on-surface-variant mt-1">
                      MongoDB Atlas and authentication are active. Razorpay online payments are currently disabled.
                    </p>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="bg-surface-container-low border border-outline-variant rounded-lg p-4">
                      <p className="font-label text-label-md text-on-surface-variant uppercase">Database</p>
                      <p className="font-body text-body-md text-primary mt-1">MongoDB Atlas Connected</p>
                    </div>
                    <div className="bg-surface-container-low border border-outline-variant rounded-lg p-4">
                      <p className="font-label text-label-md text-on-surface-variant uppercase">Payment Gateway</p>
                      <p
                        className={`font-mono text-mono-md mt-1 ${
                          razorpayConfigured ? 'text-primary' : 'text-warning'
                        }`}
                      >
                        {razorpayConfigured
                          ? 'Razorpay Test Mode Active'
                          : 'Razorpay Keys Pending'}
                      </p>
                    </div>
                    <div className="bg-surface-container-low border border-outline-variant rounded-lg p-4">
                      <p className="font-label text-label-md text-on-surface-variant uppercase">Currency</p>
                      <p className="font-mono text-mono-md text-on-surface mt-1">INR (₹)</p>
                    </div>
                    <div className="bg-surface-container-low border border-outline-variant rounded-lg p-4">
                      <p className="font-label text-label-md text-on-surface-variant uppercase">Expiry Policy</p>
                      <p className="font-body text-body-md text-on-surface mt-1">Calendar Month Calculation</p>
                    </div>
                  </div>
                </section>
              )}
            </>
          )}
        </main>
      </div>

      {selectedUser && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="user-detail-title"
          className="fixed inset-0 z-50 bg-surface/80 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div className="w-full max-w-md bg-surface-container border border-outline rounded-xl p-6 flex flex-col gap-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-outline-variant pb-3">
              <h2 id="user-detail-title" className="font-headline text-headline-md uppercase">
                USER DETAILS
              </h2>
              <button
                type="button"
                onClick={() => setSelectedUser(null)}
                aria-label="Close user details"
                className="text-on-surface-variant hover:text-on-surface"
              >
                <span className="material-symbols-outlined text-[22px]">close</span>
              </button>
            </div>
            <div className="flex flex-col gap-2 font-body text-body-md">
              <p><span className="text-on-surface-variant">Name:</span> {selectedUser.name}</p>
              <p><span className="text-on-surface-variant">Email:</span> {selectedUser.email}</p>
              <p><span className="text-on-surface-variant">Phone:</span> {selectedUser.phone}</p>
              <p><span className="text-on-surface-variant">Role:</span> {selectedUser.role}</p>
              <p><span className="text-on-surface-variant">Joined:</span> {formatDateDDMMMYYYY(selectedUser.createdAt)}</p>
            </div>
            <div className="flex justify-end pt-2">
              <Button size="sm" onClick={() => setSelectedUser(null)}>
                Close
              </Button>
            </div>
          </div>
        </div>
      )}

      {selectedContact && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="contact-detail-title"
          className="fixed inset-0 z-50 bg-surface/80 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div className="w-full max-w-md bg-surface-container border border-outline rounded-xl p-6 flex flex-col gap-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-outline-variant pb-3">
              <h2 id="contact-detail-title" className="font-headline text-headline-md uppercase">
                {selectedContact.subject}
              </h2>
              <button
                type="button"
                onClick={() => setSelectedContact(null)}
                aria-label="Close contact message"
                className="text-on-surface-variant hover:text-on-surface"
              >
                <span className="material-symbols-outlined text-[22px]">close</span>
              </button>
            </div>
            <div className="flex flex-col gap-2 font-body text-body-sm text-on-surface-variant">
              <p>From: <strong className="text-on-surface">{selectedContact.name}</strong></p>
              <p>Email: {selectedContact.email} • Phone: {selectedContact.phone}</p>
              <p className="text-body-md text-on-surface bg-surface-container-low border border-outline-variant rounded-lg p-4 mt-2">
                {selectedContact.message}
              </p>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              {selectedContact.status !== 'resolved' && (
                <Button
                  size="sm"
                  onClick={() => handleContactStatus(selectedContact._id, 'resolved')}
                >
                  Mark Resolved
                </Button>
              )}
              <Button size="sm" variant="secondary" onClick={() => setSelectedContact(null)}>
                Close
              </Button>
            </div>
          </div>
        </div>
      )}

      {planModalState.open && (
        <PlanFormModal
          initialPlan={planModalState.plan}
          onClose={() => setPlanModalState({ open: false, plan: null })}
          onSave={handleSavePlan}
        />
      )}
    </div>
  );
}
