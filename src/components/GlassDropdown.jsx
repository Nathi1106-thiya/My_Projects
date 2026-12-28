import { memo, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, ChevronDown, Search, X } from 'lucide-react';

const ACCENT_MAP = {
  iris: {
    ring: 'border-indigo-300/90 ring-4 ring-indigo-500/12',
    activeItem:
      'bg-gradient-to-r from-[#4c5fd5] to-[#6374e4] text-white shadow-[0_6px_16px_-6px_rgba(76,95,213,0.45)]',
    hoverItem: 'hover:bg-indigo-50/75 hover:text-indigo-800',
    icon: 'text-[#4c5fd5]',
  },
  sage: {
    ring: 'border-teal-300/90 ring-4 ring-teal-500/12',
    activeItem:
      'bg-gradient-to-r from-[#1f8a82] to-[#2ba098] text-white shadow-[0_6px_16px_-6px_rgba(31,138,130,0.45)]',
    hoverItem: 'hover:bg-teal-50/75 hover:text-teal-800',
    icon: 'text-[#1f8a82]',
  },
  sand: {
    ring: 'border-amber-300/90 ring-4 ring-amber-500/14',
    activeItem:
      'bg-gradient-to-r from-[#b87c2b] to-[#cc8f3c] text-white shadow-[0_6px_16px_-6px_rgba(184,124,43,0.42)]',
    hoverItem: 'hover:bg-amber-50/80 hover:text-amber-800',
    icon: 'text-[#b87c2b]',
  },
  ink: {
    ring: 'border-slate-300/90 ring-4 ring-slate-500/10',
    activeItem:
      'bg-gradient-to-r from-[#1a2234] to-[#2e3a54] text-white shadow-[0_6px_16px_-6px_rgba(26,34,52,0.4)]',
    hoverItem: 'hover:bg-slate-100/80 hover:text-[#1a2234]',
    icon: 'text-[#1a2234]',
  },
};

/**
 * Light minimal frosted-glass custom dropdown rendered in a portal so it NEVER
 * clips behind backdrop-blur stacking contexts, overflow containers, or sibling cards.
 */
function GlassDropdown({
  value,
  onChange,
  options = [],
  placeholder = 'Select option…',
  accent = 'iris',
  icon: LeadIcon = null,
  searchable = false,
  size = 'md', // 'sm' | 'md'
  align = 'left', // 'left' | 'right'
  fullWidth = true,
  className = '',
  buttonClassName = '',
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [menuStyle, setMenuStyle] = useState(null);
  const wrapperRef = useRef(null);
  const triggerRef = useRef(null);
  const menuRef = useRef(null);
  const searchRef = useRef(null);

  const normalizedOptions = useMemo(
    () =>
      options.map((opt) =>
        typeof opt === 'object' && opt !== null ? opt : { value: opt, label: String(opt) }
      ),
    [options]
  );

  const selectedOption = normalizedOptions.find((o) => o.value === value);

  const filteredOptions = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return normalizedOptions;
    return normalizedOptions.filter(
      (o) =>
        o.label.toLowerCase().includes(q) ||
        (o.sublabel && o.sublabel.toLowerCase().includes(q))
    );
  }, [normalizedOptions, query]);

  const updatePosition = useCallback(() => {
    const trigger = triggerRef.current;
    if (!trigger) return;
    const rect = trigger.getBoundingClientRect();
    const minWidth = Math.max(rect.width, align === 'right' ? 210 : rect.width);
    const spaceBelow = window.innerHeight - rect.bottom - 12;
    const spaceAbove = rect.top - 12;
    const estimatedHeight = Math.min(280, Math.max(120, filteredOptions.length * 38 + (searchable ? 52 : 16)));
    const openUpward = spaceBelow < estimatedHeight && spaceAbove > spaceBelow;

    let left = align === 'right' ? rect.right - minWidth : rect.left;
    left = Math.max(8, Math.min(left, window.innerWidth - minWidth - 8));

    setMenuStyle({
      position: 'fixed',
      left: `${left}px`,
      width: `${minWidth}px`,
      ...(openUpward
        ? { bottom: `${window.innerHeight - rect.top + 8}px`, maxHeight: `${Math.max(140, Math.min(280, spaceAbove - 8))}px` }
        : { top: `${rect.bottom + 8}px`, maxHeight: `${Math.max(140, Math.min(280, spaceBelow - 8))}px` }),
    });
  }, [align, filteredOptions.length, searchable]);

  useLayoutEffect(() => {
    if (!open) return;
    updatePosition();
  }, [open, updatePosition]);

  useEffect(() => {
    if (!open) return undefined;
    const handleOutside = (e) => {
      if (
        wrapperRef.current &&
        !wrapperRef.current.contains(e.target) &&
        menuRef.current &&
        !menuRef.current.contains(e.target)
      ) {
        setOpen(false);
      }
    };
    const handleEsc = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    const handleReposition = () => updatePosition();

    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    window.addEventListener('resize', handleReposition);
    window.addEventListener('scroll', handleReposition, true);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
      window.removeEventListener('resize', handleReposition);
      window.removeEventListener('scroll', handleReposition, true);
    };
  }, [open, updatePosition]);

  useEffect(() => {
    if (open && searchable) {
      requestAnimationFrame(() => searchRef.current?.focus());
    } else if (!open) {
      setQuery('');
    }
  }, [open, searchable]);

  const styles = ACCENT_MAP[accent] || ACCENT_MAP.iris;
  const padClass =
    size === 'sm' ? 'px-3 py-2 text-xs rounded-xl' : 'px-3.5 py-2.5 text-sm rounded-2xl';

  return (
    <div
      ref={wrapperRef}
      className={`relative ${fullWidth ? 'w-full' : 'inline-block'} ${className}`}
    >
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className={`glass-btn kiosk-press flex w-full items-center justify-between gap-2.5 text-left font-semibold ${padClass} ${
          open ? `bg-white/92 ${styles.ring}` : ''
        } ${buttonClassName}`}
      >
        <span className="flex min-w-0 items-center gap-2 truncate">
          {LeadIcon && <LeadIcon className={`h-4 w-4 shrink-0 ${styles.icon}`} />}
          <span className={`truncate ${selectedOption ? 'text-[#1a2234]' : 'text-slate-400'}`}>
            {selectedOption ? selectedOption.label : placeholder}
          </span>
        </span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-slate-400 transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            open ? 'rotate-180 text-[#1a2234]' : ''
          }`}
        />
      </button>

      {open &&
        menuStyle &&
        createPortal(
          <div
            ref={menuRef}
            role="listbox"
            style={menuStyle}
            className="dropdown-in glass-panel-strong z-[9999] flex flex-col overflow-hidden rounded-2xl p-1.5"
          >
            {searchable && (
              <div className="mb-1.5 shrink-0 px-0.5 pt-0.5">
                <div className="relative flex items-center">
                  <Search className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-slate-400" />
                  <input
                    ref={searchRef}
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Filter…"
                    className="glass-input w-full rounded-xl py-1.5 pl-8 pr-7 text-xs font-semibold focus:border-indigo-300 focus:ring-indigo-500/10"
                  />
                  {query && (
                    <button
                      type="button"
                      onClick={() => setQuery('')}
                      className="absolute right-1.5 rounded-lg p-0.5 text-slate-400 hover:bg-slate-200/60 hover:text-slate-600"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  )}
                </div>
              </div>
            )}

            <div className="no-scrollbar min-h-0 flex-1 space-y-0.5 overflow-y-auto overscroll-contain">
              {filteredOptions.length === 0 ? (
                <div className="px-3 py-5 text-center text-xs font-medium text-slate-400">
                  No matching options
                </div>
              ) : (
                filteredOptions.map((opt) => {
                  const isSelected = opt.value === value;
                  const OptIcon = opt.icon;
                  return (
                    <button
                      key={String(opt.value)}
                      type="button"
                      role="option"
                      aria-selected={isSelected}
                      onClick={() => {
                        onChange(opt.value);
                        setOpen(false);
                      }}
                      className={`flex w-full items-center justify-between gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-semibold transition-all duration-150 ${
                        isSelected ? styles.activeItem : `text-slate-700 ${styles.hoverItem}`
                      }`}
                    >
                      <span className="flex min-w-0 items-center gap-2">
                        {OptIcon && <OptIcon className="h-3.5 w-3.5 shrink-0" />}
                        <span className="min-w-0">
                          <span className="block truncate">{opt.label}</span>
                          {opt.sublabel && (
                            <span
                              className={`block truncate text-[10px] font-medium ${
                                isSelected ? 'text-white/80' : 'text-slate-400'
                              }`}
                            >
                              {opt.sublabel}
                            </span>
                          )}
                        </span>
                      </span>
                      {isSelected && <Check className="h-3.5 w-3.5 shrink-0" strokeWidth={2.75} />}
                    </button>
                  );
                })
              )}
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}

export default memo(GlassDropdown);
