import { useState } from 'react';
import { submitContactInquiry } from '../../api/memberApi';
import { CLUB_CONTACT_INFO, TESTIMONIALS } from '../../data/mockData';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import Button from '../ui/Button';
import Input from '../ui/Input';
import MediaImage from '../ui/MediaImage';
import PlanCard from '../ui/PlanCard';

/**
 * Membership pricing section displaying active plans from MongoDB.
 */
export function MembershipSection() {
  const { plans, plansLoading } = useAuth();
  const activePlans = plans.filter((p) => p.isActive !== false);

  return (
    <section id="membership" className="py-16 md:py-24 border-b border-outline-variant">
      <div className="max-w-[1280px] mx-auto px-6">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="font-headline text-display-md-mobile md:text-display-md text-on-surface uppercase">
            MEMBERSHIP PLANS
          </h2>
          <p className="font-body text-body-md text-on-surface-variant mt-2">
            Transparent pricing with instant digital access and online checkout.
          </p>
        </div>

        {plansLoading ? (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-96 rounded-xl bg-surface-container border border-outline-variant animate-pulse"
              />
            ))}
          </div>
        ) : activePlans.length === 0 ? (
          <div className="bg-surface-container border border-outline-variant rounded-xl p-8 text-center">
            <p className="font-body text-body-md text-on-surface-variant">
              No active membership plans available right now.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
            {activePlans.map((plan) => (
              <PlanCard key={plan.id} plan={plan} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

/**
 * Member stories testimonials grid.
 */
export function TestimonialsSection() {
  return (
    <section className="py-16 md:py-24 bg-surface-container-low border-b border-outline-variant">
      <div className="max-w-[1280px] mx-auto px-6">
        <div className="mb-12">
          <h2 className="font-headline text-display-md-mobile md:text-display-md text-on-surface uppercase">
            MEMBER STORIES
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {TESTIMONIALS.map((item) => (
            <article
              key={item.id}
              className="bg-surface-container border border-outline-variant rounded-lg p-6 flex flex-col justify-between gap-6"
            >
              <div className="flex flex-col gap-3">
                <div className="flex items-center gap-1 text-primary" aria-label="5 out of 5 stars">
                  {Array.from({ length: 5 }).map((_, idx) => (
                    <span
                      key={idx}
                      className="material-symbols-outlined icon-filled text-[18px]"
                      aria-hidden="true"
                    >
                      star
                    </span>
                  ))}
                </div>
                <p className="font-body text-body-md text-on-surface text-pretty">
                  {item.quote}
                </p>
              </div>
              <div className="flex items-center gap-3 pt-4 border-t border-outline-variant">
                <MediaImage
                  src={item.avatar}
                  alt={item.name}
                  loading="lazy"
                  fallbackIcon="person"
                  className="w-11 h-11 rounded-full object-cover object-top"
                />
                <div>
                  <p className="font-title text-title-md text-on-surface">{item.name}</p>
                  <p className="font-body text-body-sm text-on-surface-variant">{item.tier}</p>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

/**
 * Contact section with client-side validation, loading state, and submission feedback.
 */
export function ContactSection() {
  const { showToast } = useToast();
  const [form, setForm] = useState({
    name: '',
    phone: '',
    email: '',
    subject: '',
    message: '',
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const validate = () => {
    const next = {};
    if (!form.name.trim()) next.name = 'Full name is required.';
    if (!form.phone.trim() || form.phone.trim().length < 7) {
      next.phone = 'Enter a valid phone number.';
    }
    if (!form.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      next.email = 'Enter a valid email address.';
    }
    if (!form.subject.trim()) next.subject = 'Subject is required.';
    if (!form.message.trim() || form.message.trim().length < 10) {
      next.message = 'Please enter at least 10 characters.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitted(false);
    if (!validate()) {
      showToast('Please fix the highlighted contact fields.', 'error');
      return;
    }
    try {
      setSubmitting(true);
      await submitContactInquiry(form);
      setSubmitted(true);
      setForm({ name: '', phone: '', email: '', subject: '', message: '' });
      showToast('Message received! Our team will reach out within 24 hours.', 'success');
    } catch (err) {
      showToast(err.friendlyMessage || 'Failed to send message. Please try again.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="contact" className="py-16 md:py-24">
      <div className="max-w-[1280px] mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-5 flex flex-col gap-6">
          <h2 className="font-headline text-display-md-mobile md:text-display-md text-on-surface uppercase">
            VISIT FITZONE
          </h2>
          <p className="font-body text-body-md text-on-surface-variant">
            Drop in for a guided tour or message our front desk for corporate and personal training inquiries.
          </p>

          <div className="flex flex-col gap-4 pt-2">
            <div className="flex items-start gap-3">
              <span className="material-symbols-outlined text-primary text-[22px] mt-0.5" aria-hidden="true">
                location_on
              </span>
              <div>
                <p className="font-title text-title-md text-on-surface">
                  {CLUB_CONTACT_INFO.clubName}
                </p>
                <p className="font-body text-body-sm text-on-surface-variant">
                  {CLUB_CONTACT_INFO.address}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <span className="material-symbols-outlined text-primary text-[22px] mt-0.5" aria-hidden="true">
                call
              </span>
              <div>
                <p className="font-title text-title-md text-on-surface">{CLUB_CONTACT_INFO.phone}</p>
                <p className="font-body text-body-sm text-on-surface-variant">
                  {CLUB_CONTACT_INFO.hours}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <span className="material-symbols-outlined text-primary text-[22px] mt-0.5" aria-hidden="true">
                mail
              </span>
              <div>
                <p className="font-title text-title-md text-on-surface">{CLUB_CONTACT_INFO.email}</p>
              </div>
            </div>
          </div>

          <div className="rounded-lg border border-outline-variant bg-surface-container h-48 flex flex-col items-center justify-center gap-2 text-center p-6">
            <span className="material-symbols-outlined text-primary text-[32px]" aria-hidden="true">
              map
            </span>
            <p className="font-title text-title-md text-on-surface">
              Google Maps — FITZONE Jaipur
            </p>
            <p className="font-body text-body-sm text-on-surface-variant">
              {CLUB_CONTACT_INFO.coordinates}
            </p>
          </div>
        </div>

        <div className="lg:col-span-7">
          <form
            onSubmit={handleSubmit}
            noValidate
            className="bg-surface-container border border-outline-variant rounded-xl p-8 flex flex-col gap-5"
          >
            <h3 className="font-headline text-headline-md text-on-surface uppercase">
              SEND A MESSAGE
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <Input
                id="contact-name"
                label="Full name"
                placeholder="Ayush Kumar"
                value={form.name}
                onChange={handleChange('name')}
                error={errors.name}
              />
              <Input
                id="contact-phone"
                label="Phone number"
                type="tel"
                inputMode="tel"
                placeholder="+91 98450 11223"
                value={form.phone}
                onChange={handleChange('phone')}
                error={errors.phone}
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <Input
                id="contact-email"
                label="Email address"
                type="email"
                inputMode="email"
                placeholder="ayush@fitzone.in"
                value={form.email}
                onChange={handleChange('email')}
                error={errors.email}
              />
              <Input
                id="contact-subject"
                label="Subject"
                placeholder="Membership & Tour Inquiry"
                value={form.subject}
                onChange={handleChange('subject')}
                error={errors.subject}
              />
            </div>
            <Input
              id="contact-message"
              as="textarea"
              rows={4}
              label="Message"
              placeholder="Tell us about your fitness goals or preferred membership..."
              value={form.message}
              onChange={handleChange('message')}
              error={errors.message}
            />
            <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
              {submitted ? (
                <span role="status" className="font-body text-body-sm text-primary">
                  Message received! Our team will reach out within 24 hours.
                </span>
              ) : (
                <span />
              )}
              <Button type="submit" loading={submitting} className="ml-auto">
                {submitting ? 'Sending...' : 'Send Message'}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}
