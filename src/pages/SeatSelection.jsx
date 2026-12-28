import { useCallback, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, DoorOpen, Radio } from 'lucide-react';
import { useBooking } from '../context/BookingContext';
import { BUS_SEAT_ROWS, BUS_BACK_ROW } from '../data/buses';

function SteeringWheelIcon({ className = 'h-8 w-8' }) {
  return (
    <svg viewBox="0 0 48 48" fill="none" className={className} aria-label="Driver Steering Wheel">
      <circle cx="24" cy="24" r="19" stroke="currentColor" strokeWidth="4" />
      <circle cx="24" cy="24" r="5" fill="currentColor" />
      <path d="M7 22H19M29 22H41M24 29V42" stroke="currentColor" strokeWidth="3.8" strokeLinecap="round" />
      <path d="M13 13C16 10 20 8.5 24 8.5C28 8.5 32 10 35 13" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" opacity="0.5" />
    </svg>
  );
}

function BusSeat({ seat, isBooked, isSelected, onToggle, onInspect }) {
  const isLadies = seat.ladies && !isBooked && !isSelected;

  const shellStyle = isBooked
    ? 'fill-slate-200/80 stroke-slate-300'
    : isSelected
    ? 'fill-[#4c5fd5] stroke-[#3a4bbf]'
    : isLadies
    ? 'fill-rose-50/90 stroke-rose-300 group-hover:fill-rose-100'
    : 'fill-white/90 stroke-slate-300 group-hover:fill-indigo-50 group-hover:stroke-[#4c5fd5]';

  const headrestStyle = isBooked
    ? 'fill-slate-300'
    : isSelected
    ? 'fill-[#3544ad]'
    : isLadies
    ? 'fill-rose-300'
    : 'fill-slate-300/90 group-hover:fill-indigo-300';

  const textStyle = isBooked
    ? 'text-slate-400 line-through'
    : isSelected
    ? 'text-white'
    : isLadies
    ? 'text-rose-700'
    : 'text-[#1a2234]';

  return (
    <button
      type="button"
      disabled={isBooked}
      onClick={() => onToggle(seat)}
      onMouseEnter={() => onInspect(seat)}
      onFocus={() => onInspect(seat)}
      title={`${seat.id} • ${seat.pos}${seat.ladies ? ' • Ladies' : ''}`}
      className={`group kiosk-press relative flex h-14 w-full flex-col items-center justify-center rounded-xl ${
        isBooked ? 'cursor-not-allowed opacity-75' : ''
      } ${isSelected ? 'seat-selected' : ''}`}
    >
      <svg viewBox="0 0 56 56" className="h-14 w-14 overflow-visible">
        <rect x="4" y="14" width="6" height="28" rx="3" className={headrestStyle} />
        <rect x="46" y="14" width="6" height="28" rx="3" className={headrestStyle} />
        <rect
          x="9"
          y="10"
          width="38"
          height="36"
          rx="8"
          strokeWidth="2.2"
          className={shellStyle}
        />
        <rect x="13" y="38" width="30" height="7" rx="3.5" className={headrestStyle} />
      </svg>
      <span
        className={`pointer-events-none absolute top-[17px] text-[11px] font-extrabold tracking-tight ${textStyle}`}
      >
        {seat.id}
      </span>
    </button>
  );
}

export default function SeatSelection() {
  const { buses, draft, updateDraft } = useBooking();
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const [hoveredSeat, setHoveredSeat] = useState(null);

  const liveBus = useMemo(
    () => buses.find((b) => b.scheduleId === draft.selectedBus?.scheduleId) || draft.selectedBus,
    [buses, draft.selectedBus]
  );

  const [selectedSeats, setSelectedSeats] = useState(draft.selectedSeats || []);
  const bookedSet = useMemo(() => new Set(liveBus?.bookedSeats || []), [liveBus]);
  const selectedSet = useMemo(() => new Set(selectedSeats), [selectedSeats]);
  const maxSeats = draft.busSearch.passengers || 1;
  const maxSelectable = Math.max(6, draft.busSearch.passengers || 1);

  const toggleSeat = useCallback(
    (seat) => {
      setError('');
      setHoveredSeat(seat);
      if (bookedSet.has(seat.id)) return;
      setSelectedSeats((prev) => {
        if (prev.includes(seat.id)) return prev.filter((id) => id !== seat.id);
        if (prev.length >= Math.min(50, maxSelectable)) {
          setError(`You can select up to ${Math.min(50, maxSelectable)} seats per booking.`);
          return prev;
        }
        return [...prev, seat.id];
      });
    },
    [bookedSet, maxSelectable]
  );

  if (!liveBus) {
    return (
      <main className="page-enter mx-auto max-w-xl px-4 py-16 text-center">
        <div className="glass-panel rounded-3xl p-10">
          <h2 className="text-xl font-extrabold text-[#1a2234]">No bus selected</h2>
          <p className="mt-2 text-sm text-slate-500">Please choose a bus from the results list first.</p>
          <button
            type="button"
            onClick={() => navigate('/bus')}
            className="kiosk-press mt-5 rounded-xl bg-gradient-to-r from-[#4c5fd5] to-[#6374e4] px-5 py-2.5 text-sm font-bold text-white"
          >
            Go to Bus Search
          </button>
        </div>
      </main>
    );
  }

  const baseAmount = selectedSeats.length * liveBus.fare;
  const serviceFee = selectedSeats.length > 0 ? selectedSeats.length * 1 : 0;
  const total = baseAmount + serviceFee;

  const handleContinue = () => {
    if (selectedSeats.length === 0) {
      setError('Please select at least 1 available seat to continue.');
      return;
    }
    updateDraft({
      selectedBus: liveBus,
      selectedSeats,
      busSearch: { ...draft.busSearch, passengers: selectedSeats.length },
      pricing: { baseAmount, serviceFee, total },
    });
    navigate('/passenger-details');
  };

  const handleBulkFamilyContinue = () => {
    const pax = Math.min(50, Math.max(1, draft.busSearch.passengers || 10));
    const bulkBase = pax * liveBus.fare;
    const bulkFee = pax * 1;
    updateDraft({
      selectedBus: liveBus,
      selectedSeats: [`Group (${pax} pax)`],
      busSearch: { ...draft.busSearch, passengers: pax },
      pricing: { baseAmount: bulkBase, serviceFee: bulkFee, total: bulkBase + bulkFee },
    });
    navigate('/passenger-details');
  };

  const liveAvailableCount = Math.max(0, (liveBus.totalSeats || 33) - bookedSet.size);

  return (
    <main className="page-enter mx-auto max-w-5xl px-4 pb-28 sm:px-6 lg:pb-10">
      <div
        style={{ top: 'var(--header-height)' }}
        className="sticky z-30 -mx-4 mb-5 border-b border-white/75 bg-white/55 px-4 pb-3 pt-3 shadow-[0_10px_28px_-18px_rgba(26,34,52,0.16)] backdrop-blur-2xl sm:-mx-6 sm:px-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="truncate text-xl font-extrabold text-[#1a2234] sm:text-2xl">
                Live Bus Seat Map
              </h1>
              <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200/70 bg-emerald-50/85 px-2.5 py-0.5 text-[11px] font-extrabold text-emerald-700">
                <Radio className="h-3 w-3 animate-pulse" />
                {liveAvailableCount} Open
              </span>
            </div>
            <p className="truncate text-xs font-medium text-slate-500 sm:text-sm">
              {liveBus.operator} • {liveBus.from} → {liveBus.to} • {liveBus.departure} • ₹{liveBus.fare}/seat
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/bus/results')}
            className="glass-btn kiosk-press inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-bold text-slate-700"
          >
            <ArrowLeft className="h-4 w-4" />
            Back
          </button>
        </div>
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-[1fr_340px]">
        <div className="glass-panel min-w-0 rounded-[2rem] p-3.5 sm:p-7">
          {/* Legend */}
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/60 pb-4">
            <div className="flex flex-wrap gap-3.5 text-xs font-bold text-slate-600">
              <span className="flex items-center gap-1.5">
                <span className="h-4 w-4 rounded border border-slate-300 bg-white/90" />
                Available
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-4 w-4 rounded border border-rose-300 bg-rose-50" />
                Ladies
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-4 w-4 rounded bg-[#4c5fd5]" />
                Selected
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-4 w-4 rounded bg-slate-300/80" />
                Booked
              </span>
            </div>

            {hoveredSeat && (
              <div className="pop-in rounded-full border border-indigo-200/70 bg-indigo-50/85 px-3 py-1 text-xs font-bold text-[#4c5fd5]">
                Seat {hoveredSeat.id} • {hoveredSeat.pos} • ₹{liveBus.fare}
              </div>
            )}
          </div>

          {/* Glass Bus Chassis */}
          <div className="relative mx-auto max-w-[400px]">
            <div className="pointer-events-none absolute -left-2.5 top-14 h-9 w-2.5 rounded-l-lg bg-slate-400/70" />
            <div className="pointer-events-none absolute -right-2.5 top-14 h-9 w-2.5 rounded-r-lg bg-slate-400/70" />

            <div className="overflow-hidden rounded-b-[2rem] rounded-t-[3.5rem] border-[3px] border-slate-300/90 bg-white/55 shadow-[inset_0_2px_12px_rgba(26,34,52,0.05)] backdrop-blur-md">
              <div className="flex items-center justify-between bg-gradient-to-r from-[#28334b] to-[#4c5fd5] px-6 py-2">
                <span className="h-2 w-9 rounded-full bg-amber-200 shadow-[0_0_8px_#fde68a]" />
                <span className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-indigo-100">
                  FRONT • {liveBus.scheduleId}
                </span>
                <span className="h-2 w-9 rounded-full bg-amber-200 shadow-[0_0_8px_#fde68a]" />
              </div>

              <div className="mx-3 mt-2 h-6 rounded-t-3xl border-b border-indigo-200/70 bg-gradient-to-b from-sky-100/75 to-white/30" />

              <div className="flex items-center justify-between border-b border-dashed border-slate-300/80 px-4 py-3">
                <div className="flex items-center gap-1.5 rounded-xl border border-emerald-200/80 bg-emerald-50/80 px-2.5 py-1.5 text-[11px] font-extrabold text-emerald-800">
                  <DoorOpen className="h-4 w-4" />
                  ENTRY
                </div>

                <div className="text-center text-[10px] font-bold uppercase tracking-widest text-slate-400">
                  Cab
                </div>

                <div className="glass-subtle flex flex-col items-center rounded-2xl px-3 py-1.5 text-[#1a2234]">
                  <SteeringWheelIcon className="h-8 w-8" />
                  <span className="mt-0.5 text-[9px] font-extrabold uppercase tracking-wider text-slate-500">
                    Driver
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-[1fr_1fr_32px_1fr_1fr] px-3 pt-3 text-center text-[9px] font-extrabold uppercase tracking-wider text-slate-400">
                <span>Win</span>
                <span>Aisle</span>
                <span />
                <span>Aisle</span>
                <span>Win</span>
              </div>

              <div className="space-y-1.5 px-3 py-2">
                {BUS_SEAT_ROWS.map(({ row, left, right }) => (
                  <div
                    key={row}
                    className="grid grid-cols-[1fr_1fr_32px_1fr_1fr] items-center gap-1"
                  >
                    {left.map((seat) => (
                      <BusSeat
                        key={seat.id}
                        seat={seat}
                        isBooked={bookedSet.has(seat.id)}
                        isSelected={selectedSet.has(seat.id)}
                        onToggle={toggleSeat}
                        onInspect={setHoveredSeat}
                      />
                    ))}
                    <div className="flex h-full items-center justify-center text-[10px] font-bold text-slate-400">
                      R{row}
                    </div>
                    {right.map((seat) => (
                      <BusSeat
                        key={seat.id}
                        seat={seat}
                        isBooked={bookedSet.has(seat.id)}
                        isSelected={selectedSet.has(seat.id)}
                        onToggle={toggleSeat}
                        onInspect={setHoveredSeat}
                      />
                    ))}
                  </div>
                ))}
              </div>

              <div className="mt-1 border-t border-dashed border-slate-300/80 bg-slate-100/45 px-2.5 pb-4 pt-2.5">
                <div className="mb-1.5 text-center text-[9px] font-extrabold uppercase tracking-widest text-slate-500">
                  Back Row Bench (5 Seats)
                </div>
                <div className="grid grid-cols-5 gap-1">
                  {BUS_BACK_ROW.map((seat) => (
                    <BusSeat
                      key={seat.id}
                      seat={seat}
                      isBooked={bookedSet.has(seat.id)}
                      isSelected={selectedSet.has(seat.id)}
                      onToggle={toggleSeat}
                      onInspect={setHoveredSeat}
                    />
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between bg-[#28334b] px-6 py-2">
                <span className="h-2 w-8 rounded-full bg-rose-400" />
                <span className="text-[9px] font-extrabold uppercase tracking-[0.2em] text-slate-300">
                  REAR ENGINE
                </span>
                <span className="h-2 w-8 rounded-full bg-rose-400" />
              </div>
            </div>
          </div>

          <p className="mt-4 text-center text-xs text-slate-500">
            Suggested passengers: <strong>{maxSeats}</strong>. Tap any seat to pick or remove.
          </p>
        </div>

        {/* Sticky Glass Summary */}
        <aside
          style={{ top: 'calc(var(--header-height) + 88px)' }}
          className="glass-panel-strong rounded-[2rem] p-6 lg:sticky"
        >
          <div className="flex items-start justify-between gap-2">
            <div>
              <h3 className="text-lg font-extrabold text-[#1a2234]">Seat Summary</h3>
              <p className="mt-0.5 text-xs text-slate-500">{liveBus.busType}</p>
            </div>
            <span className="rounded-full border border-indigo-200/70 bg-indigo-50/80 px-2.5 py-0.5 text-[11px] font-extrabold text-[#4c5fd5]">
              Live
            </span>
          </div>

          <div className="glass-subtle mt-4 rounded-2xl p-4">
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Selected Seats ({selectedSeats.length})
            </div>
            {selectedSeats.length === 0 ? (
              <p className="mt-2 text-sm text-slate-400">Tap an available seat inside the bus.</p>
            ) : (
              <div className="mt-2 flex flex-wrap gap-2">
                {selectedSeats.map((id) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => toggleSeat({ id, pos: 'Selected' })}
                    className="pop-in kiosk-press rounded-xl bg-gradient-to-r from-[#4c5fd5] to-[#6374e4] px-3 py-1 text-xs font-extrabold text-white shadow-xs"
                    title="Tap to remove"
                  >
                    {id} ×
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="mt-5 space-y-2.5 text-sm">
            <div className="flex justify-between text-slate-600">
              <span>
                ₹{liveBus.fare} × {selectedSeats.length} seat(s)
              </span>
              <span className="font-semibold text-[#1a2234]">₹{baseAmount}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Demo Convenience Fee</span>
              <span className="font-semibold text-[#1a2234]">₹{serviceFee}</span>
            </div>
            <div className="flex items-center justify-between border-t border-slate-200/70 pt-3">
              <span className="font-bold text-[#1a2234]">Total Fare</span>
              <span className="text-2xl font-extrabold text-[#4c5fd5]">₹{total}</span>
            </div>
          </div>

          {error && (
            <div className="pop-in mt-4 rounded-xl border border-rose-200/80 bg-rose-50/80 px-3 py-2 text-xs font-semibold text-rose-700">
              {error}
            </div>
          )}

          <button
            type="button"
            onClick={handleContinue}
            className="kiosk-press mt-5 flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#4c5fd5] to-[#6374e4] py-3.5 text-base font-extrabold text-white shadow-[0_10px_24px_-8px_rgba(76,95,213,0.55)] hover:brightness-105"
          >
            <span>Continue to Details</span>
            <ArrowRight className="h-5 w-5" />
          </button>

          {maxSeats > 6 && (
            <button
              type="button"
              onClick={handleBulkFamilyContinue}
              className="glass-btn kiosk-press mt-2.5 flex w-full items-center justify-center gap-1.5 rounded-2xl border-indigo-200/70 bg-indigo-50/60 py-2.5 text-xs font-extrabold text-[#4c5fd5]"
            >
              <span>Book for {maxSeats} Family / Group (Auto-assign)</span>
            </button>
          )}
        </aside>
      </div>

      <div className="no-print glass-panel-strong fixed inset-x-0 bottom-0 z-40 rounded-t-2xl border-x-0 border-b-0 px-4 py-3 lg:hidden">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="truncate text-xs font-bold text-slate-500">
              {selectedSeats.length > 0 ? `Seats: ${selectedSeats.join(', ')}` : 'Tap a seat'}
            </div>
            <div className="text-lg font-extrabold text-[#1a2234]">₹{total}</div>
          </div>
          <button
            type="button"
            onClick={handleContinue}
            className="kiosk-press inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#4c5fd5] to-[#6374e4] px-5 py-3 text-sm font-extrabold text-white shadow-sm"
          >
            <span>Continue</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </main>
  );
}
