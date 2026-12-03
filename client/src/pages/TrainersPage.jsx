import PublicLayout from '../components/layout/PublicLayout';
import { TrainersSection } from '../components/home/TrainersAndFacilities';
import Button from '../components/ui/Button';

/**
 * Dedicated Trainers page showcasing certified FITZONE coaches.
 */
export default function TrainersPage() {
  return (
    <PublicLayout>
      <section className="py-12 md:py-16 border-b border-outline-variant bg-surface-container-low">
        <div className="max-w-[1280px] mx-auto px-6 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="flex flex-col gap-3">
            <span className="font-label text-label-md text-primary uppercase tracking-wider">
              Certified Coaching Team
            </span>
            <h1 className="font-headline text-display-lg-mobile md:text-display-lg text-on-surface uppercase">
              MEET OUR <span className="text-primary">TRAINERS</span>
            </h1>
            <p className="font-body text-body-lg text-on-surface-variant max-w-2xl">
              CSCS, ACE, and NASM specialists guiding movement quality, strength progression, and athletic conditioning.
            </p>
          </div>
          <Button to="/contact" variant="secondary">
            Inquire About Coaching
          </Button>
        </div>
      </section>

      <TrainersSection />
    </PublicLayout>
  );
}
