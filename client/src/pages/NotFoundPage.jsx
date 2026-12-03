import PublicLayout from '../components/layout/PublicLayout';
import Button from '../components/ui/Button';

/**
 * 404 Not Found fallback page matching FITZONE Athletic Dark theme.
 */
export default function NotFoundPage() {
  return (
    <PublicLayout>
      <section className="py-24 md:py-36 px-6">
        <div className="max-w-xl mx-auto bg-surface-container border border-outline-variant rounded-xl p-10 text-center flex flex-col items-center gap-5">
          <span className="px-3 py-1 rounded-full bg-primary-container text-on-primary-container font-label text-label-md uppercase">
            Page Not Found
          </span>
          <h1 className="font-headline text-display-lg text-primary tabular-nums leading-none">
            404
          </h1>
          <p className="font-body text-body-md text-on-surface-variant">
            The page you&apos;re looking for doesn&apos;t exist or has been moved. Return to the FITZONE floor or browse our plans.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Button to="/">Back to Home</Button>
            <Button to="/membership" variant="secondary">
              Explore Plans
            </Button>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
