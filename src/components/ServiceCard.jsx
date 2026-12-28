import { memo } from 'react';
import { ArrowRight } from 'lucide-react';

const ACCENT_STYLES = {
  blue: {
    hoverBorder: 'hover:border-indigo-200/90',
    glow: 'bg-indigo-200/40',
    iconBg:
      'border border-indigo-200/70 bg-indigo-50/80 text-[#4c5fd5] group-hover:border-transparent group-hover:bg-gradient-to-br group-hover:from-[#4c5fd5] group-hover:to-[#6374e4] group-hover:text-white group-hover:shadow-[0_10px_22px_-8px_rgba(76,95,213,0.55)]',
    badge: 'border border-indigo-200/60 bg-indigo-50/75 text-[#4c5fd5]',
    cta: 'text-[#4c5fd5]',
  },
  teal: {
    hoverBorder: 'hover:border-teal-200/90',
    glow: 'bg-teal-200/40',
    iconBg:
      'border border-teal-200/70 bg-teal-50/80 text-[#1f8a82] group-hover:border-transparent group-hover:bg-gradient-to-br group-hover:from-[#1f8a82] group-hover:to-[#2ba098] group-hover:text-white group-hover:shadow-[0_10px_22px_-8px_rgba(31,138,130,0.5)]',
    badge: 'border border-teal-200/60 bg-teal-50/75 text-[#1f8a82]',
    cta: 'text-[#1f8a82]',
  },
  amber: {
    hoverBorder: 'hover:border-amber-200/90',
    glow: 'bg-amber-200/40',
    iconBg:
      'border border-amber-200/70 bg-amber-50/80 text-[#b87c2b] group-hover:border-transparent group-hover:bg-gradient-to-br group-hover:from-[#b87c2b] group-hover:to-[#cc8f3c] group-hover:text-white group-hover:shadow-[0_10px_22px_-8px_rgba(184,124,43,0.5)]',
    badge: 'border border-amber-200/60 bg-amber-50/75 text-[#b87c2b]',
    cta: 'text-[#b87c2b]',
  },
};

function ServiceCard({
  icon: Icon,
  title,
  description,
  stat,
  accent = 'blue',
  ctaLabel = 'Tap to Start',
  onClick,
}) {
  const styles = ACCENT_STYLES[accent] || ACCENT_STYLES.blue;

  return (
    <button
      type="button"
      onClick={onClick}
      className={`group glass-panel kiosk-press relative flex h-full w-full flex-col overflow-hidden rounded-[2rem] p-6 text-left hover:-translate-y-1 hover:bg-white/80 hover:shadow-[0_20px_48px_-18px_rgba(26,34,52,0.16),inset_0_1px_0_rgba(255,255,255,1)] sm:p-7 ${styles.hoverBorder}`}
    >
      {/* Soft top-right ambient tint inside glass card */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute -right-12 -top-12 h-36 w-36 rounded-full opacity-55 blur-3xl transition-opacity duration-300 group-hover:opacity-90 ${styles.glow}`}
      />

      <div className="relative z-10 mb-6 flex items-start justify-between gap-4">
        <div
          className={`flex h-14 w-14 items-center justify-center rounded-2xl transition-all duration-200 ${styles.iconBg}`}
        >
          <Icon className="h-7 w-7" strokeWidth={2} />
        </div>
        {stat && (
          <span className={`rounded-full px-3 py-1 text-[11px] font-bold backdrop-blur-sm ${styles.badge}`}>
            {stat}
          </span>
        )}
      </div>

      <h3 className="relative z-10 text-xl font-extrabold tracking-tight text-[#1a2234] sm:text-2xl">
        {title}
      </h3>
      <p className="relative z-10 mt-2 flex-1 text-sm leading-relaxed text-slate-600 sm:text-[15px]">
        {description}
      </p>

      <div className={`relative z-10 mt-6 inline-flex items-center gap-2 text-sm font-bold ${styles.cta}`}>
        <span>{ctaLabel}</span>
        <span className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-white/80 bg-white/70 shadow-xs transition-transform duration-200 group-hover:translate-x-1">
          <ArrowRight className="h-3.5 w-3.5" />
        </span>
      </div>
    </button>
  );
}

export default memo(ServiceCard);
