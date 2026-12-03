import { Link } from 'react-router-dom';

const VARIANT_CLASSES = {
  primary:
    'bg-primary text-on-primary hover:bg-on-primary-container border border-transparent',
  secondary:
    'bg-surface-container border border-outline text-on-surface hover:border-primary hover:text-primary',
  surfaceHigh:
    'bg-surface-container-high border border-outline text-on-surface hover:border-primary hover:text-primary',
  danger:
    'bg-error-container text-on-error-container border border-error/40 hover:bg-error hover:text-on-error',
  ghost:
    'bg-transparent text-on-surface-variant hover:text-primary border border-transparent',
};

const SIZE_CLASSES = {
  sm: 'px-4 py-2 text-label-md',
  md: 'px-6 py-3 text-label-lg',
  lg: 'px-6 py-3.5 text-label-lg',
};

/**
 * Reusable action button or router link adhering to FITZONE button tokens.
 */
export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  to,
  href,
  type = 'button',
  loading = false,
  disabled = false,
  className = '',
  ...props
}) {
  const baseClasses =
    'inline-flex items-center justify-center gap-2 rounded-md font-label uppercase tracking-wider transition-colors duration-state-change ease-state-change focus:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:opacity-50 disabled:cursor-not-allowed';

  const classes = `${baseClasses} ${VARIANT_CLASSES[variant] || VARIANT_CLASSES.primary} ${SIZE_CLASSES[size] || SIZE_CLASSES.md} ${className}`;

  if (to) {
    return (
      <Link to={to} className={classes} {...props}>
        {children}
      </Link>
    );
  }

  if (href) {
    return (
      <a href={href} className={classes} {...props}>
        {children}
      </a>
    );
  }

  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={classes}
      {...props}
    >
      {loading && (
        <span
          className="w-4 h-4 rounded-full border-2 border-current border-t-transparent animate-spin"
          aria-hidden="true"
        />
      )}
      {children}
    </button>
  );
}
