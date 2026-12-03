import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import BrandLogo from '../components/ui/BrandLogo';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import MediaImage from '../components/ui/MediaImage';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { STITCH_IMAGES } from '../data/mockData';

/**
 * Member login page matching Stitch fitzone_login design.
 */
export default function LoginPage() {
  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [errors, setErrors] = useState({});
  const [bannerError, setBannerError] = useState('');
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const next = {};
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      next.email = 'Enter a valid email address.';
    }
    if (!password || password.length < 6) {
      next.password = 'Password must be at least 6 characters.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setBannerError('');
    if (!validate()) {
      setBannerError('Please enter a valid email and password.');
      return;
    }

    try {
      setLoading(true);
      const signedIn = await login({ email, password, rememberMe });
      showToast('Welcome back to FITZONE!', 'success');
      const defaultTarget = signedIn.role === 'admin' ? '/admin' : '/dashboard';
      const target = location.state?.from || defaultTarget;
      navigate(target, { replace: true });
    } catch (err) {
      setBannerError(err.friendlyMessage || 'Invalid email or password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen relative flex items-center justify-center p-6 bg-surface">
      <div className="absolute inset-0">
        <MediaImage
          src={STITCH_IMAGES.authBg}
          alt="FITZONE dark gym floor"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-surface/85" />
      </div>

      <div className="relative w-full max-w-md flex flex-col gap-6">
        <div className="flex justify-center">
          <BrandLogo to="/" size="lg" />
        </div>

        <main className="bg-surface-container border border-outline-variant rounded-xl p-8 flex flex-col gap-6">
          <div className="flex flex-col gap-1">
            <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface uppercase">
              WELCOME BACK
            </h1>
            <p className="font-body text-body-md text-on-surface-variant">
              Sign in to manage your FITZONE membership and training progress.
            </p>
          </div>

          {bannerError && (
            <div
              role="alert"
              className="rounded-md bg-error-container border border-error/40 px-4 py-3 flex items-center gap-2.5 text-on-error-container"
            >
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                error
              </span>
              <span className="font-body text-body-sm">{bannerError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
            <Input
              id="login-email"
              label="Email address"
              type="email"
              icon="mail"
              inputMode="email"
              autoComplete="email"
              placeholder="ayush@fitzone.in"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
              }}
              error={errors.email}
            />

            <Input
              id="login-password"
              label="Password"
              type="password"
              icon="lock"
              autoComplete="current-password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (errors.password) setErrors((prev) => ({ ...prev, password: undefined }));
              }}
              error={errors.password}
            />

            <div className="flex items-center justify-between gap-2">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="rounded bg-surface-container-low border-outline text-primary focus:ring-primary"
                />
                <span className="font-body text-body-sm text-on-surface-variant">Remember me</span>
              </label>
              <Link
                to="/forgot-password"
                className="font-body text-body-sm text-primary hover:underline"
              >
                Forgot password?
              </Link>
            </div>

            <Button type="submit" loading={loading} className="w-full">
              {loading ? 'Signing in...' : 'Login'}
            </Button>
          </form>

          <p className="text-center font-body text-body-sm text-on-surface-variant">
            New to FITZONE?{' '}
            <Link to="/register" className="text-primary font-semibold hover:underline">
              Create an account
            </Link>
          </p>
        </main>
      </div>
    </div>
  );
}
