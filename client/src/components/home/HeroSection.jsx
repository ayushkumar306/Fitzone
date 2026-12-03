import Button from '../ui/Button';
import MediaImage from '../ui/MediaImage';
import { STITCH_IMAGES } from '../../data/mockData';

/**
 * Full-bleed dark hero banner matching Stitch fitzone_home.
 */
export default function HeroSection() {
  const scrollToMembership = (e) => {
    e.preventDefault();
    document.querySelector('#membership')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section id="home" className="relative overflow-hidden border-b border-outline-variant">
      <div className="absolute inset-0">
        <MediaImage
          src={STITCH_IMAGES.hero}
          alt="FITZONE athletic training floor with Olympic squat racks"
          className="w-full h-full object-cover"
          fallbackIcon="bolt"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-surface via-surface/85 to-surface/40" />
      </div>
      <div className="relative max-w-[1280px] mx-auto px-6 py-24 md:py-36">
        <div className="max-w-2xl flex flex-col gap-6">
          <h1 className="font-headline text-display-lg-mobile md:text-display-lg text-on-surface uppercase text-balance">
            BUILD YOUR <span className="text-primary">STRONGER</span> SELF.
          </h1>
          <p className="font-body text-body-lg text-on-surface-variant max-w-xl text-pretty">
            Transform your body. Elevate your mindset. Train with Fitzone.
          </p>
          <div className="flex flex-wrap items-center gap-4 pt-2">
            <Button to="/register" variant="primary">
              JOIN FITZONE
            </Button>
            <Button
              href="#membership"
              onClick={scrollToMembership}
              variant="secondary"
            >
              EXPLORE MEMBERSHIPS
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
