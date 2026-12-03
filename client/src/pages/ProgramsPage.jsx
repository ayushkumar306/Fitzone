import PublicLayout from '../components/layout/PublicLayout';
import ProgramsSection from '../components/home/ProgramsSection';
import Button from '../components/ui/Button';

/**
 * Dedicated Programs page showcasing all six FITZONE training disciplines.
 */
export default function ProgramsPage() {
  return (
    <PublicLayout>
      <section className="py-12 md:py-16 border-b border-outline-variant bg-surface">
        <div className="max-w-[1280px] mx-auto px-6 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="flex flex-col gap-3">
            <span className="font-label text-label-md text-primary uppercase tracking-wider">
              Six Structured Disciplines
            </span>
            <h1 className="font-headline text-display-lg-mobile md:text-display-lg text-on-surface uppercase">
              TRAINING <span className="text-primary">PROGRAMS</span>
            </h1>
            <p className="font-body text-body-lg text-on-surface-variant max-w-2xl">
              From raw barbell strength and hypertrophy to metabolic conditioning and 1-on-1 coaching.
            </p>
          </div>
          <Button to="/membership">View Memberships</Button>
        </div>
      </section>

      <ProgramsSection />
    </PublicLayout>
  );
}
