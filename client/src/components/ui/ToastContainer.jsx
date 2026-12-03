import { useToast } from '../../context/ToastContext';

const TOAST_STYLES = {
  success: {
    container: 'bg-primary-container border-primary/40 text-on-primary-container',
    icon: 'check_circle',
  },
  error: {
    container: 'bg-error-container border-error/40 text-on-error-container',
    icon: 'error',
  },
  warning: {
    container: 'bg-surface-container-high border-warning/50 text-warning',
    icon: 'warning',
  },
  info: {
    container: 'bg-surface-container-high border-outline text-on-surface',
    icon: 'info',
  },
};

/**
 * Accessible toast notification stack rendered at bottom-right.
 */
export default function ToastContainer() {
  const { toasts, removeToast } = useToast();

  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed bottom-5 right-5 z-50 flex flex-col gap-3 max-w-sm w-[calc(100%-2.5rem)]"
    >
      {toasts.map((toast) => {
        const style = TOAST_STYLES[toast.type] || TOAST_STYLES.info;
        return (
          <div
            key={toast.id}
            role={toast.type === 'error' ? 'alert' : 'status'}
            className={`rounded-md border px-4 py-3 flex items-center justify-between gap-3 shadow-lg ${style.container}`}
          >
            <div className="flex items-center gap-2.5">
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                {style.icon}
              </span>
              <span className="font-body text-body-sm">{toast.message}</span>
            </div>
            <button
              type="button"
              onClick={() => removeToast(toast.id)}
              aria-label="Dismiss notification"
              className="opacity-80 hover:opacity-100 focus:outline-none"
            >
              <span className="material-symbols-outlined text-[18px]">close</span>
            </button>
          </div>
        );
      })}
    </div>
  );
}
