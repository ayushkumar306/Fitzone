import PublicLayout from '../components/layout/PublicLayout';
import { FacilitiesSection } from '../components/home/TrainersAndFacilities';
import Button from '../components/ui/Button';

/**
 * Dedicated Facilities page showcasing equipment, free weights, cardio, turf, and locker zones.
 */
export default function FacilitiesPage() {
  return (
    <PublicLayout>
      <section className="py-12 md:py-16 border-b border-outline-variant bg-surface">
        <div className="max-w-[1280px] mx-auto px-6 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="flex flex-col gap-3">
            <span className="font-label text-label-md text-primary uppercase tracking-wider">
              Jaipur Flagship Floor
            </span>
            <h1 className="font-headline text-display-lg-mobile md:text-display-lg text-on-surface uppercase">
              CLUB <span className="text-primary">FACILITIES</span>
            </h1>
            <p className="font-body text-body-lg text-on-surface-variant max-w-2xl">
              Purpose-built training zones engineered for strength lifters, sprint conditioning, and clean recovery.
            </p>
          </div>
          <Button to="/membership">Join FITZONE</Button>
        </div>
      </section>

      <FacilitiesSection />
    </PublicLayout>
  );
}
