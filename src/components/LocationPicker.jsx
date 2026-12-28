import { memo, useEffect, useMemo, useRef, useState } from 'react';
import { ChevronDown, MapPin, Search, X } from 'lucide-react';

function LocationPicker({
  value,
  onChange,
  options = [],
  groups = null,
  placeholder = 'Select Chennai area…',
  accent = 'blue',
  hasError = false,
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const wrapperRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const handleOutside = (e) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    const handleEsc = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [open]);

  useEffect(() => {
    if (open) {
      requestAnimationFrame(() => inputRef.current?.focus());
    } else {
      setQuery('');
    }
  }, [open]);

  const filteredGroups = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (groups) {
      return groups
        .map((g) => ({
          zone: g.zone,
          areas: q ? g.areas.filter((a) => a.toLowerCase().includes(q)) : g.areas,
        }))
        .filter((g) => g.areas.length > 0);
    }
    const list = q ? options.filter((o) => o.toLowerCase().includes(q)) : options;
    return list.length > 0 ? [{ zone: 'All Chennai Locations', areas: list }] : [];
  }, [groups, options, query]);

  const totalMatches = useMemo(
    () => filteredGroups.reduce((sum, g) => sum + g.areas.length, 0),
    [filteredGroups]
  );

  const isSage = accent === 'teal' || accent === 'sage';
  const ringClass = isSage
    ? 'border-teal-300 ring-4 ring-teal-500/12'
    : 'border-indigo-300 ring-4 ring-indigo-500/12';
  const activeItem = isSage
    ? 'bg-gradient-to-r from-[#1f8a82] to-[#2ba098] text-white shadow-xs'
    : 'bg-gradient-to-r from-[#4c5fd5] to-[#6374e4] text-white shadow-xs';
  const hoverItem = isSage
    ? 'hover:bg-teal-50/75 hover:text-teal-800'
    : 'hover:bg-indigo-50/75 hover:text-indigo-800';

  const handleSelect = (area) => {
    onChange(area);
    setOpen(false);
  };

  return (
    <div ref={wrapperRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className={`glass-btn kiosk-press flex w-full items-center justify-between gap-2 rounded-2xl px-4 py-3.5 text-left text-sm font-semibold sm:text-[15px] ${
          open
            ? `bg-white/92 ${ringClass}`
            : hasError
            ? 'border-rose-300 bg-rose-50/55'
            : ''
        }`}
      >
        <span className="flex min-w-0 items-center gap-2 truncate">
          <MapPin className={`h-4 w-4 shrink-0 ${isSage ? 'text-[#1f8a82]' : 'text-[#4c5fd5]'}`} />
          <span className={`truncate ${value ? 'text-[#1a2234]' : 'text-slate-400'}`}>
            {value || placeholder}
          </span>
        </span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-slate-400 transition-transform duration-200 ${
            open ? 'rotate-180 text-[#1a2234]' : ''
          }`}
        />
      </button>

      {open && (
        <div className="dropdown-in glass-panel-strong absolute left-0 right-0 z-50 mt-2 overflow-hidden rounded-2xl">
          <div className="border-b border-slate-200/60 bg-white/50 p-2.5">
            <div className="relative flex items-center">
              <Search className="pointer-events-none absolute left-3 h-4 w-4 text-slate-400" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Type any Chennai area (e.g. T. Nagar, OMR, Tambaram)…"
                className={`glass-input w-full rounded-xl py-2 pl-9 pr-8 text-sm font-semibold ${
                  isSage
                    ? 'focus:border-teal-300 focus:ring-teal-500/12'
                    : 'focus:border-indigo-300 focus:ring-indigo-500/12'
                }`}
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  className="absolute right-2 rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
            <div className="mt-1.5 flex items-center justify-between px-1 text-[11px] font-semibold text-slate-500">
              <span>{totalMatches} location(s)</span>
              <span>ESC to close</span>
            </div>
          </div>

          <div className="no-scrollbar max-h-[55vh] overflow-y-auto overscroll-contain p-1.5 sm:max-h-72">
            {filteredGroups.length === 0 ? (
              <div className="px-4 py-8 text-center text-sm text-slate-500">
                No location matches &ldquo;{query}&rdquo;
              </div>
            ) : (
              filteredGroups.map((group) => (
                <div key={group.zone} className="mb-1.5 last:mb-0">
                  <div className="sticky top-0 z-10 rounded-lg bg-slate-100/80 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-slate-500 backdrop-blur-md">
                    {group.zone} ({group.areas.length})
                  </div>
                  <div className="mt-1 grid grid-cols-1 gap-0.5 sm:grid-cols-2">
                    {group.areas.map((area) => {
                      const isSelected = area === value;
                      return (
                        <button
                          key={area}
                          type="button"
                          onClick={() => handleSelect(area)}
                          className={`rounded-xl px-3 py-2 text-left text-xs font-bold transition-all duration-100 ${
                            isSelected ? activeItem : `text-slate-700 ${hoverItem}`
                          }`}
                        >
                          {area}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default memo(LocationPicker);
