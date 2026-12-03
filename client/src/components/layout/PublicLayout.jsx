import Navbar from './Navbar';
import Footer from './Footer';

/**
 * Shared public layout wrapping sticky Navbar, main slot, and Footer.
 */
export default function PublicLayout({ children }) {
  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface">
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}
