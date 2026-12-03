import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import BrandLogo from '../components/ui/BrandLogo';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import MediaImage from '../components/ui/MediaImage';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { STITCH_IMAGES } from '../data/mockData';

function evaluateStrength(password) {
  if (!password) {
    return { level: 0, label: 'Enter password', textClass: 'text-on-surface-variant' };
  }
  if (password.length < 6) {
    return { level: 1, label: 'Weak', textClass: 'text-error' };
  }
  if (password.length < 10) {
    return { level: 2, label: 'Fair', textClass: 'text-warning' };
  }
  return { level: 3, label: 'Strong', textClass: 'text-primary' };
}

/**
 * Member registration page matching Stitch fitzone_register design.
 */
export default function RegisterPage() {
  const { register } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    terms: false,
  });
  const [errors, setErrors] = useState({});
  const [bannerError, setBannerError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const strength = useMemo(() => evaluateStrength(form.password), [form.password]);

  const handleChange = (field) => (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const validate = () => {
    const next = {};
    if (!form.name.trim() || form.name.trim().length < 2) {
      next.name = 'Full name must be at least 2 characters.';
    }
    if (!form.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      next.email = 'Enter a valid email address.';
    }
    if (!form.phone.trim() || form.phone.trim().length < 7) {
      next.phone = 'Enter a valid phone number.';
    }
    if (
      !form.password ||
      form.password.length < 8 ||
      !/[A-Z]/.test(form.password) ||
      !/[a-z]/.test(form.password) ||
      !/[0-9]/.test(form.password)
    ) {
      next.password =
        'Password must be 8+ chars with uppercase, lowercase, and a number.';
    }
    if (form.confirmPassword !== form.password) {
      next.confirmPassword = 'Passwords do not match.';
    }
    if (!form.terms) {
      next.terms = 'Please accept the Terms & Conditions to continue.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setBannerError('');
    setSuccessMsg('');

    if (!validate()) {
      setBannerError('Please fix the highlighted fields before continuing.');
      return;
    }

    try {
      setLoading(true);
      await register(form);
      setSuccessMsg('Account created! Redirecting to your dashboard...');
      showToast('Welcome to FITZONE! Account created.', 'success');
      setTimeout(() => {
        navigate('/dashboard', { replace: true });
      }, 650);
    } catch (err) {
      setBannerError(err.friendlyMessage || 'Unable to create account right now.');
    } finally {
      setLoading(false);
    }
  };

  const barColor = (index) => {
    if (strength.level === 0 || index > strength.level) return 'bg-outline-variant';
    if (strength.level === 1) return 'bg-error';
    if (strength.level === 2) return 'bg-warning';
    return 'bg-primary';
  };

  return (
    <div className="min-h-screen relative flex items-center justify-center p-6 py-12 bg-surface">
      <div className="absolute inset-0">
        <MediaImage
          src={STITCH_IMAGES.authBg}
          alt="FITZONE dark gym floor"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-surface/85" />
      </div>

      <div className="relative w-full max-w-lg flex flex-col gap-6">
        <div className="flex justify-center">
          <BrandLogo to="/" size="lg" />
        </div>

        <main className="bg-surface-container border border-outline-variant rounded-xl p-8 flex flex-col gap-6">
          <div className="flex flex-col gap-1">
            <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface uppercase">
              JOIN FITZONE
            </h1>
            <p className="font-body text-body-md text-on-surface-variant">
              Create your member profile to activate a gym plan.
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

          {successMsg && (
            <div
              role="status"
              className="rounded-md bg-primary-container border border-primary/40 px-4 py-3 flex items-center gap-2.5 text-on-primary-container"
            >
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                check_circle
              </span>
              <span className="font-body text-body-sm">{successMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
            <Input
              id="reg-name"
              label="Full name"
              placeholder="Ayush Kumar"
              value={form.name}
              onChange={handleChange('name')}
              error={errors.name}
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                id="reg-email"
                label="Email address"
                type="email"
                inputMode="email"
                placeholder="ayush@fitzone.in"
                value={form.email}
                onChange={handleChange('email')}
                error={errors.email}
              />
              <Input
                id="reg-phone"
                label="Phone number"
                type="tel"
                inputMode="tel"
                placeholder="+91 98450 11223"
                value={form.phone}
                onChange={handleChange('phone')}
                error={errors.phone}
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <Input
                id="reg-password"
                label="Password"
                type="password"
                placeholder="Create a strong password"
                value={form.password}
                onChange={handleChange('password')}
                error={errors.password}
              />
              <div className="flex items-center gap-2 pt-1">
                <div className="flex-1 h-1.5 rounded-full bg-surface-container-highest overflow-hidden grid grid-cols-3 gap-1">
                  <div className={`h-full rounded-full transition-colors ${barColor(1)}`} />
                  <div className={`h-full rounded-full transition-colors ${barColor(2)}`} />
                  <div className={`h-full rounded-full transition-colors ${barColor(3)}`} />
                </div>
                <span className={`font-label text-label-sm uppercase ${strength.textClass}`}>
                  {strength.label}
                </span>
              </div>
            </div>

            <Input
              id="reg-confirm"
              label="Confirm password"
              type="password"
              placeholder="Re-enter password"
              value={form.confirmPassword}
              onChange={handleChange('confirmPassword')}
              error={errors.confirmPassword}
            />

            <div className="flex flex-col gap-1 pt-1">
              <label className="inline-flex items-start gap-2.5 cursor-pointer">
                <input
                  id="reg-terms"
                  type="checkbox"
                  checked={form.terms}
                  onChange={handleChange('terms')}
                  className="mt-0.5 rounded bg-surface-container-low border-outline text-primary focus:ring-primary"
                />
                <span className="font-body text-body-sm text-on-surface-variant">
                  I agree to FITZONE&apos;s{' '}
                  <Link to="/membership" className="text-primary hover:underline">
                    Terms &amp; Conditions
                  </Link>{' '}
                  and club safety policy.
                </span>
              </label>
              {errors.terms && (
                <span className="font-body text-body-sm text-error">{errors.terms}</span>
              )}
            </div>

            <Button type="submit" loading={loading} className="w-full mt-2">
              {loading ? 'Creating Account...' : 'Create Account'}
            </Button>
          </form>

          <p className="text-center font-body text-body-sm text-on-surface-variant">
            Already have an account?{' '}
            <Link to="/login" className="text-primary font-semibold hover:underline">
              Login
            </Link>
          </p>
        </main>
      </div>
    </div>
  );
}
