import PublicLayout from '../components/layout/PublicLayout';
import { ContactSection } from '../components/home/MembershipAndContact';

/**
 * Dedicated Contact page for FITZONE club inquiries and tour requests.
 */
export default function ContactPage() {
  return (
    <PublicLayout>
      <section className="py-12 md:py-16 border-b border-outline-variant bg-surface-container-low">
        <div className="max-w-[1280px] mx-auto px-6 flex flex-col gap-3">
          <span className="font-label text-label-md text-primary uppercase tracking-wider">
            Front Desk &amp; Support
          </span>
          <h1 className="font-headline text-display-lg-mobile md:text-display-lg text-on-surface uppercase">
            CONTACT <span className="text-primary">FITZONE</span>
          </h1>
          <p className="font-body text-body-lg text-on-surface-variant max-w-2xl">
            Visit our Jaipur flagship club or send an inquiry to our membership and coaching desk.
          </p>
        </div>
      </section>

      <ContactSection />
    </PublicLayout>
  );
}
