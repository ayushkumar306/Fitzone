import { Link } from 'react-router-dom';
import BrandLogo from '../ui/BrandLogo';

/**
 * FITZONE dark footer matching Stitch design and working React Router links.
 */
export default function Footer() {
  return (
    <footer className="bg-surface-container-low border-t border-outline-variant py-12">
      <div className="max-w-[1280px] mx-auto px-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
        <div className="flex flex-col gap-2">
          <BrandLogo to="/" />
          <p className="font-body text-body-sm text-on-surface-variant">
            BUILD YOUR STRONGER SELF. © 2026 FITZONE Fitness Pvt. Ltd.
          </p>
        </div>

        <nav aria-label="Footer" className="flex flex-wrap items-center gap-6">
          <Link
            to="/about"
            className="font-body text-body-sm text-on-surface-variant hover:text-primary transition-colors"
          >
            About
          </Link>
          <Link
            to="/programs"
            className="font-body text-body-sm text-on-surface-variant hover:text-primary transition-colors"
          >
            Programs
          </Link>
          <Link
            to="/trainers"
            className="font-body text-body-sm text-on-surface-variant hover:text-primary transition-colors"
          >
            Trainers
          </Link>
          <Link
            to="/facilities"
            className="font-body text-body-sm text-on-surface-variant hover:text-primary transition-colors"
          >
            Facilities
          </Link>
          <Link
            to="/membership"
            className="font-body text-body-sm text-on-surface-variant hover:text-primary transition-colors"
          >
            Membership
          </Link>
          <Link
            to="/dashboard"
            className="font-body text-body-sm text-on-surface-variant hover:text-primary transition-colors"
          >
            Member Portal
          </Link>
          <Link
            to="/admin"
            className="font-body text-body-sm text-on-surface-variant hover:text-primary transition-colors"
          >
            Admin
          </Link>
          <Link
            to="/contact"
            className="font-body text-body-sm text-on-surface-variant hover:text-primary transition-colors"
          >
            Contact
          </Link>
        </nav>

        <div className="flex items-center gap-3">
          <Link
            to="/contact"
            aria-label="Instagram"
            className="w-9 h-9 rounded-md bg-surface-container border border-outline-variant flex items-center justify-center text-on-surface-variant hover:text-primary hover:border-primary transition-colors"
          >
            <span className="material-symbols-outlined text-[18px]">photo_camera</span>
          </Link>
          <Link
            to="/contact"
            aria-label="YouTube"
            className="w-9 h-9 rounded-md bg-surface-container border border-outline-variant flex items-center justify-center text-on-surface-variant hover:text-primary hover:border-primary transition-colors"
          >
            <span className="material-symbols-outlined text-[18px]">play_circle</span>
          </Link>
          <Link
            to="/contact"
            aria-label="Email"
            className="w-9 h-9 rounded-md bg-surface-container border border-outline-variant flex items-center justify-center text-on-surface-variant hover:text-primary hover:border-primary transition-colors"
          >
            <span className="material-symbols-outlined text-[18px]">mail</span>
          </Link>
        </div>
      </div>
    </footer>
  );
}
