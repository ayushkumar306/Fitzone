import { CLUB_STATS, STITCH_IMAGES } from '../../data/mockData';
import MediaImage from '../ui/MediaImage';

/**
 * About section presenting FITZONE mission, vision, and club statistics.
 */
export default function AboutSection() {
  return (
    <section id="about" className="py-16 md:py-24 border-b border-outline-variant">
      <div className="max-w-[1280px] mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        <div className="lg:col-span-6 flex flex-col gap-6">
          <h2 className="font-headline text-display-md-mobile md:text-display-md text-on-surface uppercase">
            ENGINEERED FOR REAL PROGRESS
          </h2>
          <p className="font-body text-body-lg text-on-surface-variant text-pretty">
            FITZONE is a performance-driven training club built for lifters, runners, and everyday athletes. Our mission is to deliver competition-grade equipment, evidence-based coaching, and a focused environment free of distractions.
          </p>
          <p className="font-body text-body-md text-on-surface-variant text-pretty">
            Our vision is simple: make structured strength and conditioning accessible to every member—whether you are stepping onto the turf for day one or chasing a new personal record.
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4">
            {CLUB_STATS.map((stat) => (
              <div
                key={stat.label}
                className="bg-surface-container border border-outline-variant rounded-lg p-4"
              >
                <p
                  className={`font-headline text-headline-lg tabular-nums ${
                    stat.highlight ? 'text-primary' : 'text-on-surface'
                  }`}
                >
                  {stat.value}
                </p>
                <p className="font-body text-body-sm text-on-surface-variant">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
        <div className="lg:col-span-6">
          <div className="rounded-xl overflow-hidden border border-outline-variant bg-surface-container">
            <MediaImage
              src={STITCH_IMAGES.about}
              alt="Athlete training with battle ropes at FITZONE"
              loading="lazy"
              className="w-full h-[420px] object-cover"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
