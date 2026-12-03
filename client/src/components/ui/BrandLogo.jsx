import { Link } from 'react-router-dom';

/**
 * FITZONE brand emblem and uppercase condensed wordmark.
 */
export default function BrandLogo({ to = '/', size = 'md', subtitle = '' }) {
  const boxSize = size === 'lg' ? 'w-10 h-10' : 'w-9 h-9';
  const iconSize = size === 'lg' ? 'text-[24px]' : 'text-[22px]';
  const titleClass = size === 'lg' ? 'text-headline-lg tracking-wider' : 'text-headline-md tracking-wider';

  return (
    <Link to={to} className="inline-flex items-center gap-2.5 shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded">
      <span className={`${boxSize} rounded bg-primary text-on-primary flex items-center justify-center`}>
        <span className={`material-symbols-outlined ${iconSize}`} aria-hidden="true">
          bolt
        </span>
      </span>
      <span className="flex flex-col">
        <span className={`font-headline ${titleClass} text-on-surface uppercase leading-none`}>
          FITZONE
        </span>
        {subtitle && (
          <span className="font-label text-label-sm text-primary uppercase mt-0.5">
            {subtitle}
          </span>
        )}
      </span>
    </Link>
  );
}
