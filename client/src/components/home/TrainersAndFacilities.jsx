import { FACILITIES, TRAINERS } from '../../data/mockData';
import MediaImage from '../ui/MediaImage';

/**
 * Certified coaches section followed by world-class facilities strip.
 */
export function TrainersSection() {
  return (
    <section id="trainers" className="py-16 md:py-24 border-b border-outline-variant">
      <div className="max-w-[1280px] mx-auto px-6">
        <div className="mb-12">
          <h2 className="font-headline text-display-md-mobile md:text-display-md text-on-surface uppercase">
            MEET THE COACHES
          </h2>
          <p className="font-body text-body-md text-on-surface-variant mt-2">
            Certified specialists dedicated to proper biomechanics and measurable results.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
          {TRAINERS.map((trainer) => (
            <article
              key={trainer.id}
              className="bg-surface-container border border-outline-variant rounded-lg overflow-hidden flex flex-col"
            >
              <MediaImage
                src={trainer.image}
                alt={trainer.name}
                loading="lazy"
                fallbackIcon="person"
                fallbackLabel={trainer.name}
                className="w-full h-80 object-cover object-top"
              />
              <div className="p-6 flex flex-col gap-1.5 flex-1">
                <h3 className="font-title text-title-lg text-on-surface">{trainer.name}</h3>
                <p className="font-label text-label-md text-primary uppercase">
                  {trainer.specialty}
                </p>
                <p className="font-body text-body-sm text-on-surface-variant">
                  {trainer.experience}
                </p>
                <p className="font-body text-body-sm text-on-surface-variant pt-1">
                  {trainer.description}
                </p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

/**
 * Five facility zone cards matching Stitch fitzone_home.
 */
export function FacilitiesSection() {
  return (
    <section id="facilities" className="py-16 md:py-24 bg-surface-container-low border-b border-outline-variant">
      <div className="max-w-[1280px] mx-auto px-6">
        <div className="mb-12">
          <h2 className="font-headline text-display-md-mobile md:text-display-md text-on-surface uppercase">
            WORLD-CLASS FACILITIES
          </h2>
          <p className="font-body text-body-md text-on-surface-variant mt-2">
            Every zone is maintained for peak hygiene, safety, and training flow.
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
          {FACILITIES.map((facility) => (
            <div
              key={facility.title}
              className="bg-surface-container border border-outline-variant rounded-lg p-6 flex flex-col gap-3"
            >
              <span className="material-symbols-outlined text-primary text-[28px]" aria-hidden="true">
                {facility.icon}
              </span>
              <h3 className="font-title text-title-md text-on-surface">{facility.title}</h3>
              <p className="font-body text-body-sm text-on-surface-variant text-pretty">
                {facility.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
