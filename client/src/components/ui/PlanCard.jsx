import Button from './Button';
import { formatCurrencyINR } from '../../utils/formatters';

/**
 * Membership pricing card matching Stitch's dark surface / lime accent tier layout.
 */
export default function PlanCard({ plan, onSelect, selected = false, ctaLabel = 'Select Plan' }) {
  const isHighlighted = plan.isPopular || selected;

  return (
    <article
      className={`bg-surface-container rounded-xl p-8 flex flex-col justify-between gap-8 relative transition-colors duration-state-change ${
        isHighlighted
          ? 'border-2 border-primary'
          : 'border border-outline-variant hover:border-outline'
      }`}
    >
      <div className="flex flex-col gap-5">
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-headline text-headline-md text-on-surface uppercase">
            {plan.name}
          </h3>
          {plan.isPopular ? (
            <span className="px-3 py-1 rounded-full bg-primary text-on-primary font-label text-label-md uppercase">
              MOST POPULAR
            </span>
          ) : (
            <span className="font-label text-label-md text-on-surface-variant uppercase">
              {plan.durationLabel}
            </span>
          )}
        </div>

        <div>
          <p
            className={`font-headline text-display-md tabular-nums ${
              plan.isPopular ? 'text-primary' : 'text-on-surface'
            }`}
          >
            {formatCurrencyINR(plan.price)}
          </p>
          <p className="font-body text-body-sm text-on-surface-variant mt-1">
            {plan.validityText}
          </p>
        </div>

        <ul className="flex flex-col gap-3 pt-4 border-t border-outline-variant">
          {plan.benefits.map((benefit) => (
            <li key={benefit} className="flex items-center gap-2.5 font-body text-body-md text-on-surface">
              <span className="material-symbols-outlined text-primary text-[20px]" aria-hidden="true">
                check_circle
              </span>
              <span>{benefit}</span>
            </li>
          ))}
        </ul>
      </div>

      {onSelect ? (
        <Button
          type="button"
          variant={plan.isPopular ? 'primary' : 'surfaceHigh'}
          size={plan.isPopular ? 'lg' : 'md'}
          onClick={() => onSelect(plan)}
          className="w-full"
        >
          {ctaLabel}
        </Button>
      ) : (
        <Button
          to={`/checkout?plan=${plan.slug}`}
          variant={plan.isPopular ? 'primary' : 'surfaceHigh'}
          size={plan.isPopular ? 'lg' : 'md'}
          className="w-full"
        >
          {ctaLabel}
        </Button>
      )}
    </article>
  );
}
