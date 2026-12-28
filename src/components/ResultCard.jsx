import { memo } from 'react';
import { Clock, Star, ArrowRight } from 'lucide-react';

function ResultCard({
  badge,
  badgeClass = 'border border-indigo-200/70 bg-indigo-50/75 text-[#4c5fd5]',
  title,
  subtitle,
  departure,
  arrival,
  duration,
  from,
  to,
  rating,
  amenities = [],
  priceLabel,
  price,
  availabilityText,
  availabilityClass = 'text-emerald-700 bg-emerald-50/80 border border-emerald-200/60',
  actionLabel = 'Select',
  onAction,
  disabled = false,
  footerContent,
}) {
  return (
    <div className="glass-panel overflow-hidden rounded-[2rem] transition-all duration-200 hover:border-white hover:bg-white/75 hover:shadow-[0_18px_42px_-16px_rgba(26,34,52,0.14)]">
      <div className="flex flex-col gap-5 p-5 sm:p-6 lg:flex-row lg:items-center lg:justify-between">
        {/* Left: Operator / Title */}
        <div className="min-w-0 lg:w-1/3">
          <div className="flex flex-wrap items-center gap-2">
            {badge && (
              <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${badgeClass}`}>
                {badge}
              </span>
            )}
            {rating && (
              <span className="inline-flex items-center gap-1 rounded-full border border-amber-200/60 bg-amber-50/80 px-2 py-0.5 text-[11px] font-bold text-[#b87c2b]">
                <Star className="h-3 w-3 fill-amber-500 text-amber-500" />
                {rating}
              </span>
            )}
          </div>
          <h3 className="mt-2 text-lg font-extrabold text-[#1a2234]">{title}</h3>
          <p className="text-sm text-slate-500">{subtitle}</p>
          {amenities.length > 0 && (
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {amenities.map((item) => (
                <span
                  key={item}
                  className="rounded-lg border border-white/75 bg-white/55 px-2 py-0.5 text-[11px] font-semibold text-slate-600"
                >
                  {item}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Center: Schedule */}
        <div className="flex flex-1 items-center justify-between gap-4 border-y border-slate-200/60 py-4 lg:border-x lg:border-y-0 lg:px-6 lg:py-0">
          <div className="min-w-0">
            <div className="text-2xl font-extrabold text-[#1a2234]">{departure}</div>
            <div className="max-w-[130px] truncate text-xs font-semibold text-slate-500">{from}</div>
          </div>

          <div className="flex flex-1 flex-col items-center">
            <div className="flex items-center gap-1 text-xs font-semibold text-slate-500">
              <Clock className="h-3.5 w-3.5" />
              <span>{duration}</span>
            </div>
            <div className="mt-1.5 flex w-full max-w-[130px] items-center">
              <span className="h-2 w-2 rounded-full bg-slate-300/90" />
              <span className="h-px flex-1 bg-slate-300/80" />
              <ArrowRight className="h-4 w-4 text-slate-400" />
            </div>
          </div>

          <div className="min-w-0 text-right">
            <div className="text-2xl font-extrabold text-[#1a2234]">{arrival}</div>
            <div className="max-w-[130px] truncate text-xs font-semibold text-slate-500">{to}</div>
          </div>
        </div>

        {/* Right: Fare & CTA */}
        {price !== undefined && (
          <div className="flex items-center justify-between gap-4 lg:w-48 lg:flex-col lg:items-end lg:justify-center">
            <div className="lg:text-right">
              {priceLabel && (
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  {priceLabel}
                </div>
              )}
              <div className="text-2xl font-extrabold text-[#1a2234]">₹{price}</div>
              {availabilityText && (
                <span
                  className={`mt-1 inline-block rounded-full px-2.5 py-0.5 text-[11px] font-bold ${availabilityClass}`}
                >
                  {availabilityText}
                </span>
              )}
            </div>

            {onAction && (
              <button
                type="button"
                disabled={disabled}
                onClick={onAction}
                className="kiosk-press rounded-2xl bg-gradient-to-r from-[#4c5fd5] to-[#6374e4] px-5 py-2.5 text-sm font-bold text-white shadow-[0_8px_20px_-8px_rgba(76,95,213,0.55)] hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-40"
              >
                {actionLabel}
              </button>
            )}
          </div>
        )}
      </div>

      {footerContent && (
        <div className="border-t border-white/75 bg-white/40 px-5 py-4 backdrop-blur-sm sm:px-6">
          {footerContent}
        </div>
      )}
    </div>
  );
}

export default memo(ResultCard);
