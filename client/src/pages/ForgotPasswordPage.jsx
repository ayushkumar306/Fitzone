import { useState } from 'react';
import { Link } from 'react-router-dom';
import { requestPasswordReset } from '../api/authApi';
import BrandLogo from '../components/ui/BrandLogo';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import MediaImage from '../components/ui/MediaImage';
import { useToast } from '../context/ToastContext';
import { STITCH_IMAGES } from '../data/mockData';

/**
 * Forgot Password page wired to POST /api/auth/forgot-password.
 */
export default function ForgotPasswordPage() {
  const { showToast } = useToast();
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [sentMessage, setSentMessage] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSentMessage('');
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Enter a valid email address.');
      return;
    }
    try {
      setError('');
      setLoading(true);
      const data = await requestPasswordReset({ email: email.trim().toLowerCase() });
      setSentMessage(
        data.message ||
          'If an account exists with that email, password reset instructions have been sent.',
      );
      showToast('Password reset request processed.', 'success');
    } catch (err) {
      setError(err.friendlyMessage || 'Unable to process reset request.');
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
              RESET PASSWORD
            </h1>
            <p className="font-body text-body-md text-on-surface-variant">
              Enter your registered email to receive password reset instructions.
            </p>
          </div>

          {sentMessage && (
            <div
              role="status"
              className="rounded-md bg-primary-container border border-primary/40 px-4 py-3 flex items-center gap-2.5 text-on-primary-container"
            >
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                check_circle
              </span>
              <span className="font-body text-body-sm">{sentMessage}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
            <Input
              id="forgot-email"
              label="Email address"
              type="email"
              icon="mail"
              inputMode="email"
              placeholder="ayush@fitzone.in"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (error) setError('');
              }}
              error={error}
            />

            <Button type="submit" loading={loading} className="w-full">
              {loading ? 'Sending Link...' : 'Send Reset Link'}
            </Button>
          </form>

          <p className="text-center font-body text-body-sm text-on-surface-variant">
            Remembered your password?{' '}
            <Link to="/login" className="text-primary font-semibold hover:underline">
              Back to Login
            </Link>
          </p>
        </main>
      </div>
    </div>
  );
}
