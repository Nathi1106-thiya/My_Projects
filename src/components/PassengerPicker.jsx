import { memo, useState } from 'react';
import { User, Users, UsersRound, Minus, Plus } from 'lucide-react';
import SlidingSwitch from './SlidingSwitch';

const MODE_OPTIONS = [
  { value: 'solo', label: 'Solo (1)', icon: User },
  { value: 'group', label: 'Group (2–6)', icon: Users },
  { value: 'family', label: 'Family (50)', icon: UsersRound },
];

const GROUP_COUNTS = [2, 3, 4, 5, 6].map((n) => ({ value: n, label: String(n) }));
const FAMILY_PRESETS = [10, 15, 20, 30, 50];

function PassengerPicker({ value = 1, onChange, accent = 'teal' }) {
  const initialMode = value <= 1 ? 'solo' : value <= 6 ? 'group' : 'family';
  const [mode, setMode] = useState(initialMode);

  const isIris = accent === 'blue' || accent === 'iris';
  const switchVariant = isIris ? 'iris' : 'sage';

  const handleModeChange = (nextMode) => {
    setMode(nextMode);
    if (nextMode === 'solo') {
      onChange(1);
    } else if (nextMode === 'group') {
      onChange(value >= 2 && value <= 6 ? value : 2);
    } else {
      onChange(value >= 7 && value <= 50 ? value : 10);
    }
  };

  const clampFamily = (raw) => {
    const num = Number(raw);
    if (!Number.isFinite(num)) return 1;
    return Math.min(50, Math.max(1, Math.round(num)));
  };

  const activeChip = isIris
    ? 'border-transparent bg-gradient-to-br from-[#4c5fd5] to-[#6374e4] text-white shadow-xs'
    : 'border-transparent bg-gradient-to-br from-[#1f8a82] to-[#2ba098] text-white shadow-xs';
  const inputFocus = isIris
    ? 'focus:border-indigo-300 focus:ring-indigo-500/12'
    : 'focus:border-teal-300 focus:ring-teal-500/12';

  return (
    <div className="space-y-2.5">
      <SlidingSwitch
        options={MODE_OPTIONS}
        value={mode}
        onChange={handleModeChange}
        variant={switchVariant}
        fullWidth
        size="sm"
      />

      {mode === 'solo' && (
        <div
          key="solo"
          className="switch-reveal glass-subtle flex items-center justify-between rounded-2xl px-4 py-2.5 text-sm"
        >
          <span className="font-medium text-slate-600">Selected passengers</span>
          <span className="rounded-xl border border-white/80 bg-white/80 px-3 py-1 text-xs font-extrabold text-[#1a2234] shadow-xs">
            1 Passenger
          </span>
        </div>
      )}

      {mode === 'group' && (
        <div key="group" className="switch-reveal">
          <SlidingSwitch
            options={GROUP_COUNTS}
            value={Math.min(6, Math.max(2, Number(value) || 2))}
            onChange={(n) => onChange(n)}
            variant={switchVariant}
            fullWidth
            size="md"
          />
        </div>
      )}

      {mode === 'family' && (
        <div key="family" className="switch-reveal glass-subtle space-y-2 rounded-2xl p-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onChange(clampFamily((Number(value) || 10) - 1))}
              aria-label="Decrease passengers"
              className="glass-btn kiosk-press flex h-10 w-10 shrink-0 items-center justify-center rounded-xl font-extrabold text-[#1a2234]"
            >
              <Minus className="h-4 w-4" />
            </button>

            <div className="relative flex-1">
              <input
                type="number"
                min={1}
                max={50}
                value={value}
                onChange={(e) => {
                  const raw = e.target.value;
                  if (raw === '') {
                    onChange('');
                    return;
                  }
                  onChange(clampFamily(raw));
                }}
                onBlur={() => {
                  if (value === '' || Number(value) < 1) onChange(10);
                }}
                placeholder="1–50"
                className={`glass-input w-full rounded-xl px-3 py-2 text-center text-base font-extrabold ${inputFocus}`}
              />
              <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[11px] font-bold text-slate-400">
                / 50
              </span>
            </div>

            <button
              type="button"
              onClick={() => onChange(clampFamily((Number(value) || 10) + 1))}
              aria-label="Increase passengers"
              className="glass-btn kiosk-press flex h-10 w-10 shrink-0 items-center justify-center rounded-xl font-extrabold text-[#1a2234]"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 text-[11px] font-bold text-slate-400">Quick:</span>
            {FAMILY_PRESETS.map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => onChange(preset)}
                className={`kiosk-press rounded-lg border px-2.5 py-1 text-xs font-bold ${
                  Number(value) === preset ? activeChip : 'glass-btn text-slate-600'
                }`}
              >
                {preset}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default memo(PassengerPicker);
