import { useState } from 'react';

/**
 * Resilient image component with local gradient + icon fallback if an asset fails to load.
 */
export default function MediaImage({
  src,
  alt,
  className = '',
  fallbackIcon = 'fitness_center',
  fallbackLabel = '',
  ...props
}) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`bg-gradient-to-br from-surface-container via-surface-container-low to-primary-container/40 flex flex-col items-center justify-center gap-2 text-on-surface-variant ${className}`}
      >
        <span className="material-symbols-outlined text-primary text-[32px]" aria-hidden="true">
          {fallbackIcon}
        </span>
        {fallbackLabel && (
          <span className="font-label text-label-sm uppercase tracking-wider px-3 text-center">
            {fallbackLabel}
          </span>
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      onError={() => setFailed(true)}
      className={className}
      {...props}
    />
  );
}
