import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { submitPasswordReset } from '../api/authApi';
import BrandLogo from '../components/ui/BrandLogo';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import MediaImage from '../components/ui/MediaImage';
import { useToast } from '../context/ToastContext';
import { STITCH_IMAGES } from '../data/mockData';

/**
 * Reset Password page wired to POST /api/auth/reset-password.
 */
export default function ResetPasswordPage() {
  const { token } = useParams();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [manualToken, setManualToken] = useState(token || '');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [bannerError, setBannerError] = useState('');
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const next = {};
    if (!manualToken.trim() || manualToken.trim().length < 10) {
      next.token = 'A valid reset token is required.';
    }
    if (
      !password ||
      password.length < 8 ||
      !/[A-Z]/.test(password) ||
      !/[a-z]/.test(password) ||
      !/[0-9]/.test(password)
    ) {
      next.password = 'Password must be 8+ chars with uppercase, lowercase, and a number.';
    }
    if (confirmPassword !== password) {
      next.confirmPassword = 'Passwords do not match.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setBannerError('');
    if (!validate()) return;

    try {
      setLoading(true);
      await submitPasswordReset({
        token: manualToken.trim(),
        password,
        confirmPassword,
      });
      showToast('Password updated successfully. Please sign in.', 'success');
      navigate('/login');
    } catch (err) {
      setBannerError(err.friendlyMessage || 'Reset token is invalid or has expired.');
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
              SET NEW PASSWORD
            </h1>
            <p className="font-body text-body-md text-on-surface-variant">
              Create a new password for your FITZONE account.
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
            {!token && (
              <Input
                id="reset-token"
                label="Reset token"
                placeholder="Paste reset token"
                value={manualToken}
                onChange={(e) => {
                  setManualToken(e.target.value);
                  if (errors.token) setErrors((prev) => ({ ...prev, token: undefined }));
                }}
                error={errors.token}
              />
            )}

            <Input
              id="reset-password"
              label="New password"
              type="password"
              icon="lock"
              placeholder="Enter new password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (errors.password) setErrors((prev) => ({ ...prev, password: undefined }));
              }}
              error={errors.password}
            />

            <Input
              id="reset-confirm"
              label="Confirm new password"
              type="password"
              icon="lock"
              placeholder="Re-enter new password"
              value={confirmPassword}
              onChange={(e) => {
                setConfirmPassword(e.target.value);
                if (errors.confirmPassword) {
                  setErrors((prev) => ({ ...prev, confirmPassword: undefined }));
                }
              }}
              error={errors.confirmPassword}
            />

            <Button type="submit" loading={loading} className="w-full">
              {loading ? 'Updating Password...' : 'Update Password'}
            </Button>
          </form>

          <p className="text-center font-body text-body-sm text-on-surface-variant">
            <Link to="/login" className="text-primary font-semibold hover:underline">
              Back to Login
            </Link>
          </p>
        </main>
      </div>
    </div>
  );
}
