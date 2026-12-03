import { useState } from 'react';
import Button from '../ui/Button';
import Input from '../ui/Input';

/**
 * Modal for creating or editing a membership plan in Admin Console.
 */
export default function PlanFormModal({ initialPlan, onClose, onSave }) {
  const isEditing = Boolean(initialPlan);

  const [form, setForm] = useState({
    name: initialPlan?.name || '',
    durationMonths: String(initialPlan?.durationMonths ?? 3),
    price: String(initialPlan?.price ?? 2499),
    benefitsText: initialPlan?.benefits?.join('\n') || 'Full gym floor & free weights access\nLocker room & shower access',
    isPopular: Boolean(initialPlan?.isPopular),
    isActive: initialPlan?.isActive ?? true,
  });
  const [errors, setErrors] = useState({});

  const validate = () => {
    const next = {};
    if (!form.name.trim()) next.name = 'Plan name is required.';
    const months = Number(form.durationMonths);
    if (!Number.isInteger(months) || months < 1 || months > 36) {
      next.durationMonths = 'Enter a whole number of months (1–36).';
    }
    const price = Number(form.price);
    if (Number.isNaN(price) || price < 100) {
      next.price = 'Enter a valid INR price (at least ₹100).';
    }
    const benefits = form.benefitsText
      .split('\n')
      .map((b) => b.trim())
      .filter(Boolean);
    if (benefits.length === 0) {
      next.benefitsText = 'Enter at least one benefit (one per line).';
    }
    setErrors(next);
    return { valid: Object.keys(next).length === 0, benefits, months, price };
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const { valid, benefits, months, price } = validate();
    if (!valid) return;

    onSave({
      name: form.name.trim(),
      durationMonths: months,
      price,
      benefits,
      isPopular: form.isPopular,
      isActive: form.isActive,
    });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="plan-modal-title"
      className="fixed inset-0 z-50 bg-surface/80 backdrop-blur-sm flex items-center justify-center p-4"
    >
      <div className="w-full max-w-lg bg-surface-container border border-outline rounded-xl p-6 flex flex-col gap-5 shadow-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between border-b border-outline-variant pb-4">
          <h2 id="plan-modal-title" className="font-headline text-headline-md text-on-surface uppercase">
            {isEditing ? `EDIT ${initialPlan.name.toUpperCase()} PLAN` : 'CREATE MEMBERSHIP PLAN'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close plan modal"
            className="text-on-surface-variant hover:text-on-surface"
          >
            <span className="material-symbols-outlined text-[22px]">close</span>
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
          <Input
            id="plan-name"
            label="Plan name"
            placeholder="Quarterly"
            value={form.name}
            onChange={(e) => {
              setForm((prev) => ({ ...prev, name: e.target.value }));
              if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
            }}
            error={errors.name}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              id="plan-duration"
              label="Duration (months)"
              type="number"
              min="1"
              max="36"
              value={form.durationMonths}
              onChange={(e) => {
                setForm((prev) => ({ ...prev, durationMonths: e.target.value }));
                if (errors.durationMonths) setErrors((prev) => ({ ...prev, durationMonths: undefined }));
              }}
              error={errors.durationMonths}
            />
            <Input
              id="plan-price"
              label="Price (INR)"
              type="number"
              min="100"
              value={form.price}
              onChange={(e) => {
                setForm((prev) => ({ ...prev, price: e.target.value }));
                if (errors.price) setErrors((prev) => ({ ...prev, price: undefined }));
              }}
              error={errors.price}
            />
          </div>

          <Input
            id="plan-benefits"
            as="textarea"
            rows={4}
            label="Benefits (one per line)"
            value={form.benefitsText}
            onChange={(e) => {
              setForm((prev) => ({ ...prev, benefitsText: e.target.value }));
              if (errors.benefitsText) setErrors((prev) => ({ ...prev, benefitsText: undefined }));
            }}
            error={errors.benefitsText}
          />

          <div className="flex flex-wrap items-center gap-6 pt-1">
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={form.isPopular}
                onChange={(e) => setForm((prev) => ({ ...prev, isPopular: e.target.checked }))}
                className="rounded bg-surface-container-low border-outline text-primary focus:ring-primary"
              />
              <span className="font-body text-body-sm text-on-surface">Highlight as Most Popular</span>
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={form.isActive}
                onChange={(e) => setForm((prev) => ({ ...prev, isActive: e.target.checked }))}
                className="rounded bg-surface-container-low border-outline text-primary focus:ring-primary"
              />
              <span className="font-body text-body-sm text-on-surface">Active for checkout</span>
            </label>
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <Button variant="secondary" size="sm" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" size="sm">
              {isEditing ? 'Save Changes' : 'Create Plan'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
