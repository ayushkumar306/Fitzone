import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import PublicLayout from '../components/layout/PublicLayout';
import HeroSection from '../components/home/HeroSection';
import AboutSection from '../components/home/AboutSection';
import ProgramsSection from '../components/home/ProgramsSection';
import {
  FacilitiesSection,
  TrainersSection,
} from '../components/home/TrainersAndFacilities';
import {
  ContactSection,
  MembershipSection,
  TestimonialsSection,
} from '../components/home/MembershipAndContact';

/**
 * FITZONE landing page assembling all public sections with hash scroll support.
 */
export default function HomePage() {
  const { hash } = useLocation();

  useEffect(() => {
    if (hash) {
      const target = document.querySelector(hash);
      if (target) {
        setTimeout(() => target.scrollIntoView({ behavior: 'smooth' }), 60);
      }
    }
  }, [hash]);

  return (
    <PublicLayout>
      <HeroSection />
      <AboutSection />
      <ProgramsSection />
      <TrainersSection />
      <FacilitiesSection />
      <MembershipSection />
      <TestimonialsSection />
      <ContactSection />
    </PublicLayout>
  );
}
