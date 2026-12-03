import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import BrandLogo from '../ui/BrandLogo';
import Button from '../ui/Button';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

const NAV_ITEMS = [
  { label: 'Home', to: '/' },
  { label: 'About', to: '/about' },
  { label: 'Programs', to: '/programs' },
  { label: 'Trainers', to: '/trainers' },
  { label: 'Facilities', to: '/facilities' },
  { label: 'Membership', to: '/membership' },
  { label: 'Contact', to: '/contact' },
];

/**
 * Sticky dark top navigation bar with responsive mobile drawer.
 */
export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, logout } = useAuth();
  const { showToast } = useToast();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    setMobileOpen(false);
    logout();
    showToast('You have been logged out.', 'info');
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-40 bg-surface/95 backdrop-blur border-b border-outline-variant">
      <div className="max-w-[1280px] mx-auto px-6 h-20 flex items-center justify-between gap-6">
        <BrandLogo to="/" />

        <nav aria-label="Primary" className="hidden lg:flex items-center gap-6">
          {NAV_ITEMS.map((item) => {
            const isActive = location.pathname === item.to;
            return (
              <Link
                key={item.label}
                to={item.to}
                className={`font-body text-body-md transition-colors duration-state-change ${
                  isActive ? 'text-primary font-semibold' : 'text-on-surface-variant hover:text-primary'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden lg:flex items-center gap-3 shrink-0">
          {user ? (
            <>
              <Button to={user.role === 'admin' ? '/admin' : '/dashboard'} variant="secondary">
                {user.role === 'admin' ? 'Admin' : 'Dashboard'}
              </Button>
              <Button type="button" variant="primary" onClick={handleLogout}>
                Logout
              </Button>
            </>
          ) : (
            <>
              <Button to="/login" variant="secondary">
                Login
              </Button>
              <Button to="/register" variant="primary">
                Join Now
              </Button>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={mobileOpen}
          className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-md bg-surface-container border border-outline-variant text-on-surface hover:border-primary"
        >
          <span className="material-symbols-outlined text-[22px]">
            {mobileOpen ? 'close' : 'menu'}
          </span>
        </button>
      </div>

      {mobileOpen && (
        <div className="lg:hidden border-t border-outline-variant bg-surface-container px-6 py-5">
          <nav aria-label="Mobile" className="flex flex-col gap-4 mb-5">
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.label}
                to={item.to}
                onClick={() => setMobileOpen(false)}
                className="font-body text-body-md text-on-surface-variant hover:text-primary"
              >
                {item.label}
              </Link>
            ))}
          </nav>
          <div className="grid grid-cols-2 gap-3">
            {user ? (
              <>
                <Button
                  to={user.role === 'admin' ? '/admin' : '/dashboard'}
                  variant="secondary"
                  size="sm"
                  onClick={() => setMobileOpen(false)}
                >
                  {user.role === 'admin' ? 'Admin' : 'Dashboard'}
                </Button>
                <Button type="button" variant="primary" size="sm" onClick={handleLogout}>
                  Logout
                </Button>
              </>
            ) : (
              <>
                <Button to="/login" variant="secondary" size="sm" onClick={() => setMobileOpen(false)}>
                  Login
                </Button>
                <Button to="/register" variant="primary" size="sm" onClick={() => setMobileOpen(false)}>
                  Join Now
                </Button>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
