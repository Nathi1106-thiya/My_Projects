import { memo, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';

const THUMB_STYLES = {
  iris: 'bg-gradient-to-br from-[#4c5fd5] to-[#6374e4] shadow-[0_6px_18px_-5px_rgba(76,95,213,0.48),inset_0_1px_0_rgba(255,255,255,0.35)]',
  blue: 'bg-gradient-to-br from-[#4c5fd5] to-[#6374e4] shadow-[0_6px_18px_-5px_rgba(76,95,213,0.48),inset_0_1px_0_rgba(255,255,255,0.35)]',
  sage: 'bg-gradient-to-br from-[#1f8a82] to-[#2ba098] shadow-[0_6px_18px_-5px_rgba(31,138,130,0.45),inset_0_1px_0_rgba(255,255,255,0.35)]',
  teal: 'bg-gradient-to-br from-[#1f8a82] to-[#2ba098] shadow-[0_6px_18px_-5px_rgba(31,138,130,0.45),inset_0_1px_0_rgba(255,255,255,0.35)]',
  sand: 'bg-gradient-to-br from-[#b87c2b] to-[#cc8f3c] shadow-[0_6px_18px_-5px_rgba(184,124,43,0.45),inset_0_1px_0_rgba(255,255,255,0.35)]',
  amber: 'bg-gradient-to-br from-[#b87c2b] to-[#cc8f3c] shadow-[0_6px_18px_-5px_rgba(184,124,43,0.45),inset_0_1px_0_rgba(255,255,255,0.35)]',
  ink: 'bg-gradient-to-br from-[#1a2234] to-[#2c3852] shadow-[0_6px_18px_-5px_rgba(26,34,52,0.42),inset_0_1px_0_rgba(255,255,255,0.2)]',
  navy: 'bg-gradient-to-br from-[#1a2234] to-[#2c3852] shadow-[0_6px_18px_-5px_rgba(26,34,52,0.42),inset_0_1px_0_rgba(255,255,255,0.2)]',
  glass: 'border border-white/95 bg-white/92 shadow-[0_6px_16px_-6px_rgba(26,34,52,0.16),inset_0_1px_0_rgba(255,255,255,1)]',
  white: 'border border-white/95 bg-white/92 shadow-[0_6px_16px_-6px_rgba(26,34,52,0.16),inset_0_1px_0_rgba(255,255,255,1)]',
};

/**
 * Light minimal frosted-glass segmented switch with spring-physics gliding pill animation.
 * Measures exact offsetLeft/offsetTop/offsetWidth/offsetHeight so button-to-button switches
 * smoothly glide in both horizontal and vertical layouts.
 */
function SlidingSwitch({
  options,
  value,
  onChange,
  variant = 'iris', // 'iris' | 'sage' | 'sand' | 'ink' | 'glass' (+ legacy aliases)
  orientation = 'horizontal', // 'horizontal' | 'vertical'
  fullWidth = false,
  size = 'md', // 'xs' | 'sm' | 'md' | 'lg'
  className = '',
}) {
  const containerRef = useRef(null);
  const btnRefs = useRef([]);
  const [thumb, setThumb] = useState({ left: 0, top: 0, width: 0, height: 0, ready: false });
  const [moving, setMoving] = useState(false);

  const activeIndex = options.findIndex((o) => o.value === value);

  const measure = useCallback(() => {
    const btn = btnRefs.current[activeIndex];
    if (!btn) return;
    setThumb({
      left: btn.offsetLeft,
      top: btn.offsetTop,
      width: btn.offsetWidth,
      height: btn.offsetHeight,
      ready: true,
    });
  }, [activeIndex]);

  useLayoutEffect(() => {
    measure();
  }, [measure, options.length, orientation]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || typeof ResizeObserver === 'undefined') return undefined;
    const ro = new ResizeObserver(() => measure());
    ro.observe(container);
    return () => ro.disconnect();
  }, [measure]);

  const handleSelect = (val) => {
    if (val === value) return;
    setMoving(true);
    onChange(val);
    window.setTimeout(() => setMoving(false), 260);
  };

  const isLightThumb = variant === 'glass' || variant === 'white';
  const thumbCls = THUMB_STYLES[variant] || THUMB_STYLES.iris;
  const activeText = isLightThumb ? 'text-[#1a2234]' : 'text-white';
  const inactiveText = 'text-slate-600 hover:text-[#1a2234]';
  const isVertical = orientation === 'vertical';

  const padClass =
    size === 'xs'
      ? 'px-2.5 py-1 text-[11px] rounded-lg'
      : size === 'sm'
      ? 'px-3.5 py-1.5 text-xs rounded-xl'
      : size === 'lg'
      ? 'px-4 py-3 text-sm sm:text-base rounded-xl'
      : 'px-4 py-2 text-xs sm:text-sm rounded-xl';

  return (
    <div
      ref={containerRef}
      role="tablist"
      className={`glass-track no-scrollbar relative max-w-full p-1 ${
        isVertical
          ? 'flex flex-col gap-1 rounded-2xl'
          : `inline-flex items-center gap-0.5 overflow-x-auto rounded-2xl ${fullWidth ? 'flex w-full' : ''}`
      } ${className}`}
    >
      {/* Spring-gliding frosted pill indicator */}
      {thumb.ready && (
        <span
          aria-hidden="true"
          className={`switch-thumb pointer-events-none absolute left-0 top-0 rounded-xl ${thumbCls} ${
            moving ? 'brightness-105' : ''
          }`}
          style={{
            width: `${thumb.width}px`,
            height: `${thumb.height}px`,
            transform: `translate3d(${thumb.left}px, ${thumb.top}px, 0)`,
          }}
        />
      )}

      {options.map((opt, idx) => {
        const isActive = opt.value === value;
        const Icon = opt.icon;
        return (
          <button
            key={String(opt.value)}
            ref={(el) => {
              btnRefs.current[idx] = el;
            }}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => handleSelect(opt.value)}
            className={`relative z-10 inline-flex items-center gap-1.5 whitespace-nowrap font-bold transition-[color,transform] duration-150 active:scale-[0.96] ${
              isVertical ? 'w-full justify-start px-3.5 py-2.5 text-sm' : 'justify-center'
            } ${fullWidth && !isVertical ? 'flex-1' : ''} ${padClass} ${
              isActive ? activeText : inactiveText
            }`}
          >
            {Icon && (
              <Icon
                className={`h-4 w-4 shrink-0 transition-transform duration-200 ${
                  isActive ? 'scale-105' : ''
                }`}
              />
            )}
            <span>{opt.label}</span>
          </button>
        );
      })}
    </div>
  );
}

export default memo(SlidingSwitch);
