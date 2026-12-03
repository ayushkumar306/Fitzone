import { useState } from 'react';

/**
 * Form input field with optional leading icon, password toggle, and inline validation feedback.
 */
export default function Input({
  id,
  label,
  type = 'text',
  icon,
  error,
  helperText,
  className = '',
  as = 'input',
  rows = 4,
  ...props
}) {
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = type === 'password';
  const resolvedType = isPassword ? (showPassword ? 'text' : 'password') : type;

  const baseInputClasses = `w-full rounded bg-surface-container-low border ${
    error ? 'border-error focus:border-error focus:ring-error' : 'border-outline focus:border-primary focus:ring-primary'
  } ${icon ? 'pl-11' : 'pl-4'} ${isPassword ? 'pr-11' : 'pr-4'} py-2.5 text-body-md text-on-surface placeholder:text-on-surface-variant focus:ring-1 focus:outline-none transition-colors duration-state-change ${className}`;

  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label htmlFor={id} className="font-label text-label-md text-on-surface">
          {label}
        </label>
      )}
      <div className="relative flex items-center">
        {icon && (
          <span
            className="material-symbols-outlined text-[20px] text-on-surface-variant absolute left-3.5 pointer-events-none"
            aria-hidden="true"
          >
            {icon}
          </span>
        )}
        {as === 'textarea' ? (
          <textarea
            id={id}
            rows={rows}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? `${id}-error` : undefined}
            className={baseInputClasses}
            {...props}
          />
        ) : (
          <input
            id={id}
            type={resolvedType}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? `${id}-error` : undefined}
            className={baseInputClasses}
            {...props}
          />
        )}
        {isPassword && (
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? 'Hide password' : 'Show password'}
            className="absolute right-3 text-on-surface-variant hover:text-on-surface focus:outline-none focus-visible:text-primary"
          >
            <span className="material-symbols-outlined text-[20px]">
              {showPassword ? 'visibility_off' : 'visibility'}
            </span>
          </button>
        )}
      </div>
      {error && (
        <span id={`${id}-error`} className="font-body text-body-sm text-error">
          {error}
        </span>
      )}
      {!error && helperText && (
        <span className="font-body text-body-sm text-on-surface-variant">{helperText}</span>
      )}
    </div>
  );
}
