const BADGE_STYLES = {
  success: {
    wrapper: 'bg-primary-container text-on-primary-container border border-primary/30',
    dot: 'bg-primary',
  },
  error: {
    wrapper: 'bg-error-container text-on-error-container border border-error/30',
    dot: 'bg-error',
  },
  warning: {
    wrapper: 'bg-warning/15 text-warning border border-warning/30',
    dot: 'bg-warning',
  },
  neutral: {
    wrapper: 'bg-surface-container-high text-on-surface-variant border border-outline-variant',
    dot: 'bg-on-surface-variant',
  },
  primary: {
    wrapper: 'bg-primary text-on-primary border border-transparent',
    dot: 'bg-on-primary',
  },
};

/**
 * Status pill badge matching FITZONE semantic status tokens.
 */
export default function Badge({ children, variant = 'success', showDot = false, className = '' }) {
  const styles = BADGE_STYLES[variant] || BADGE_STYLES.neutral;
  return (
    <span
      role="status"
      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full whitespace-nowrap font-label text-label-md uppercase ${styles.wrapper} ${className}`}
    >
      {showDot && <span className={`w-1.5 h-1.5 rounded-full ${styles.dot}`} aria-hidden="true" />}
      <span>{children}</span>
    </span>
  );
}
