import PublicLayout from '../components/layout/PublicLayout';
import AboutSection from '../components/home/AboutSection';
import Button from '../components/ui/Button';

const PHILOSOPHY_PILLARS = [
  {
    icon: 'architecture',
    title: 'Evidence-Based Coaching',
    description:
      'Every training block follows structured progressive overload, biomechanics screening, and measurable performance benchmarks.',
  },
  {
    icon: 'workspace_premium',
    title: 'Competition-Grade Floor',
    description:
      'Calibrated racks, urethane plates, and dedicated conditioning turf maintained daily for safety and focus.',
  },
  {
    icon: 'groups',
    title: 'Disciplined Community',
    description:
      'An environment built for consistency—zero distractions, zero ego, and coaches invested in your long-term progress.',
  },
];

/**
 * Dedicated About page presenting FITZONE mission, vision, and fitness philosophy.
 */
export default function AboutPage() {
  return (
    <PublicLayout>
      <section className="py-12 md:py-16 border-b border-outline-variant bg-surface-container-low">
        <div className="max-w-[1280px] mx-auto px-6 flex flex-col gap-3">
          <span className="font-label text-label-md text-primary uppercase tracking-wider">
            Our Mission &amp; Vision
          </span>
          <h1 className="font-headline text-display-lg-mobile md:text-display-lg text-on-surface uppercase">
            ABOUT <span className="text-primary">FITZONE</span>
          </h1>
          <p className="font-body text-body-lg text-on-surface-variant max-w-2xl">
            Built in Jaipur for lifters, runners, and everyday athletes committed to measurable physical and mental strength.
          </p>
        </div>
      </section>

      <AboutSection />

      <section className="py-16 md:py-24 bg-surface-container-low">
        <div className="max-w-[1280px] mx-auto px-6 flex flex-col gap-10">
          <div>
            <h2 className="font-headline text-display-md-mobile md:text-display-md text-on-surface uppercase">
              FITNESS PHILOSOPHY
            </h2>
            <p className="font-body text-body-md text-on-surface-variant mt-2 max-w-xl">
              Three principles that govern every square foot of our facility.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {PHILOSOPHY_PILLARS.map((pillar) => (
              <article
                key={pillar.title}
                className="bg-surface-container border border-outline-variant rounded-lg p-6 flex flex-col gap-3"
              >
                <span className="material-symbols-outlined text-primary text-[28px]" aria-hidden="true">
                  {pillar.icon}
                </span>
                <h3 className="font-title text-title-lg text-on-surface">{pillar.title}</h3>
                <p className="font-body text-body-md text-on-surface-variant">
                  {pillar.description}
                </p>
              </article>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-4 pt-2">
            <Button to="/membership">Explore Membership Plans</Button>
            <Button to="/contact" variant="secondary">
              Schedule a Club Tour
            </Button>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
