import { Link } from 'react-router-dom';
import { PROGRAMS } from '../../data/mockData';
import MediaImage from '../ui/MediaImage';

/**
 * Six training program cards matching Stitch fitzone_home.
 */
export default function ProgramsSection() {
  return (
    <section id="programs" className="py-16 md:py-24 bg-surface-container-low border-b border-outline-variant">
      <div className="max-w-[1280px] mx-auto px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
          <div>
            <h2 className="font-headline text-display-md-mobile md:text-display-md text-on-surface uppercase">
              TRAINING PROGRAMS
            </h2>
            <p className="font-body text-body-md text-on-surface-variant mt-2 max-w-xl">
              Six structured disciplines coached on the floor every day.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
          {PROGRAMS.map((program) => (
            <article
              key={program.id}
              className="bg-surface-container border border-outline-variant rounded-lg overflow-hidden flex flex-col justify-between hover:border-primary transition-colors duration-state-change"
            >
              <div>
                <MediaImage
                  src={program.image}
                  alt={program.title}
                  loading="lazy"
                  fallbackLabel={program.title}
                  className="w-full h-48 object-cover"
                />
                <div className="p-6 flex flex-col gap-2">
                  <h3 className="font-headline text-headline-md text-on-surface uppercase">
                    {program.title}
                  </h3>
                  <p className="font-body text-body-md text-on-surface-variant">
                    {program.description}
                  </p>
                </div>
              </div>
              <footer className="px-6 pb-6">
                <Link
                  to="/membership"
                  className="inline-flex items-center gap-2 font-label text-label-lg text-primary uppercase hover:underline"
                >
                  <span>Explore</span>
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    arrow_forward
                  </span>
                </Link>
              </footer>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
