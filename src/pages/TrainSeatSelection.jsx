import { useCallback, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, ArrowUp, DoorOpen, Radio, TrainFront } from 'lucide-react';
import { useBooking } from '../context/BookingContext';
import {
  getCoachesForTrain,
  getBookedSeatsForCoach,
  METRO_COACH_SEATS,
  RAIL_COACH_ROWS,
} from '../data/trains';
import SlidingSwitch from '../components/SlidingSwitch';

function MetroBenchSeat({ seat, side, isBooked, isSelected, onToggle, onInspect }) {
  const isPriority = seat.priority && !isBooked && !isSelected;
  const cls = isBooked
    ? 'cursor-not-allowed border-slate-200/70 bg-slate-200/55 text-slate-400 line-through'
    : isSelected
    ? 'seat-selected border-transparent bg-gradient-to-br from-[#1f8a82] to-[#2ba098] text-white shadow-[0_6px_16px_-6px_rgba(31,138,130,0.5)]'
    : isPriority
    ? 'border-amber-300/80 bg-amber-50/80 text-amber-900 hover:bg-amber-100/80'
    : 'border-slate-300/80 bg-white/85 text-[#1a2234] hover:border-teal-400 hover:bg-teal-50/80';

  return (
    <button
      type="button"
      disabled={isBooked}
      onClick={() => onToggle(seat)}
      onMouseEnter={() => onInspect(seat)}
      title={`${seat.id} • ${seat.pos}`}
      className={`kiosk-press relative flex h-11 w-full items-center justify-center rounded-xl border text-[11px] font-extrabold backdrop-blur-sm ${cls}`}
    >
      <span
        className={`pointer-events-none absolute bottom-1 top-1 w-1.5 rounded-full ${
          side === 'left' ? 'left-1' : 'right-1'
        } ${
          isSelected
            ? 'bg-teal-900/40'
            : isBooked
            ? 'bg-slate-300'
            : isPriority
            ? 'bg-amber-400/80'
            : 'bg-slate-300/80'
        }`}
      />
      <span>{seat.label}</span>
    </button>
  );
}

function RailSeatSVG({ seat, isBooked, isSelected, onToggle, onInspect }) {
  const isLadies = seat.ladies && !isBooked && !isSelected;
  const shellStyle = isBooked
    ? 'fill-slate-200/80 stroke-slate-300'
    : isSelected
    ? 'fill-[#1f8a82] stroke-[#156963]'
    : isLadies
    ? 'fill-rose-50/90 stroke-rose-300 group-hover:fill-rose-100'
    : 'fill-white/90 stroke-slate-300 group-hover:fill-teal-50 group-hover:stroke-[#1f8a82]';
  const restStyle = isBooked
    ? 'fill-slate-300'
    : isSelected
    ? 'fill-[#135c57]'
    : isLadies
    ? 'fill-rose-300'
    : 'fill-slate-300/90 group-hover:fill-teal-300';
  const textCls = isBooked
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
      title={`${seat.id} • ${seat.pos}${seat.ladies ? ' • Ladies' : ''}`}
      className={`group kiosk-press relative flex h-13 w-full items-center justify-center ${
        isBooked ? 'cursor-not-allowed opacity-75' : ''
      } ${isSelected ? 'seat-selected' : ''}`}
    >
      <svg viewBox="0 0 56 52" className="h-13 w-13">
        <rect x="6" y="8" width="44" height="36" rx="8" strokeWidth="2.2" className={shellStyle} />
        <rect x="12" y="36" width="32" height="6" rx="3" className={restStyle} />
      </svg>
      <span className={`pointer-events-none absolute top-[15px] text-[11px] font-extrabold ${textCls}`}>
        {seat.id}
      </span>
    </button>
  );
}

export default function TrainSeatSelection() {
  const { draft, updateDraft } = useBooking();
  const navigate = useNavigate();

  const train = draft.selectedTrain;
  const cls = draft.selectedTrainClass;

  const coaches = useMemo(() => getCoachesForTrain(train, cls?.code), [train, cls?.code]);
  const [selectedCoachId, setSelectedCoachId] = useState(
    draft.selectedTrainCoach || coaches[0]?.id || 'M1'
  );
  const [selectedSeats, setSelectedSeats] = useState(draft.selectedTrainSeats || []);
  const [hoveredSeat, setHoveredSeat] = useState(null);
  const [error, setError] = useState('');

  const activeCoach = useMemo(
    () => coaches.find((c) => c.id === selectedCoachId) || coaches[0],
    [coaches, selectedCoachId]
  );

  const allCoachSeatIds = useMemo(() => {
    if (activeCoach?.layout === 'metro') {
      return [...METRO_COACH_SEATS.left, ...METRO_COACH_SEATS.right].map((s) => s.id);
    }
    return RAIL_COACH_ROWS.flatMap((r) => [...r.left, ...r.right].map((s) => s.id));
  }, [activeCoach]);

  const bookedSet = useMemo(() => {
    if (!train || !activeCoach) return new Set();
    return new Set(getBookedSeatsForCoach(train.scheduleId, activeCoach.id, allCoachSeatIds));
  }, [train, activeCoach, allCoachSeatIds]);

  const selectedSet = useMemo(() => new Set(selectedSeats), [selectedSeats]);

  const handleSwitchCoach = (coachId) => {
    setSelectedCoachId(coachId);
    setSelectedSeats([]);
    setHoveredSeat(null);
    setError('');
  };

  const requestedPassengers = draft.trainSearch.passengers || 1;
  const maxSelectable = Math.min(50, Math.max(6, requestedPassengers));

  const toggleSeat = useCallback(
    (seat) => {
      setError('');
      setHoveredSeat(seat);
      if (bookedSet.has(seat.id)) return;
      setSelectedSeats((prev) => {
        if (prev.includes(seat.id)) return prev.filter((id) => id !== seat.id);
        if (prev.length >= maxSelectable) {
          setError(`You can select up to ${maxSelectable} seats per booking.`);
          return prev;
        }
        return [...prev, seat.id];
      });
    },
    [bookedSet, maxSelectable]
  );

  if (!train || !cls) {
    return (
      <main className="page-enter mx-auto max-w-xl px-4 py-16 text-center">
        <div className="glass-panel rounded-3xl p-10">
          <h2 className="text-xl font-extrabold text-[#1a2234]">No train selected</h2>
          <p className="mt-2 text-sm text-slate-500">Please pick a train & class first.</p>
          <button
            type="button"
            onClick={() => navigate('/train')}
            className="kiosk-press mt-5 rounded-xl bg-gradient-to-r from-[#1f8a82] to-[#2ba098] px-5 py-2.5 text-sm font-bold text-white"
          >
            Go to Train Search
          </button>
        </div>
      </main>
    );
  }

  const baseAmount = selectedSeats.length * cls.demoFare;
  const serviceFee = selectedSeats.length > 0 ? selectedSeats.length * 1 : 0;
  const total = baseAmount + serviceFee;
  const openSeats = allCoachSeatIds.length - bookedSet.size;

  const handleContinue = () => {
    if (selectedSeats.length === 0) {
      setError('Please select at least 1 available seat/berth in this coach.');
      return;
    }
    updateDraft({
      selectedTrainCoach: activeCoach.id,
      selectedTrainSeats: selectedSeats,
      trainSearch: { ...draft.trainSearch, passengers: selectedSeats.length },
      pricing: { baseAmount, serviceFee, total },
    });
    navigate('/passenger-details');
  };

  const handleBulkFamilyContinue = () => {
    const pax = Math.min(50, Math.max(1, requestedPassengers));
    const bulkBase = pax * cls.demoFare;
    const bulkFee = pax * 1;
    updateDraft({
      selectedTrainCoach: activeCoach.id,
      selectedTrainSeats: [`Group (${pax} pax)`],
      trainSearch: { ...draft.trainSearch, passengers: pax },
      pricing: { baseAmount: bulkBase, serviceFee: bulkFee, total: bulkBase + bulkFee },
    });
    navigate('/passenger-details');
  };

  const coachOptions = coaches.map((c) => ({ value: c.id, label: c.id }));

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
                Live Coach & Seat Map
              </h1>
              <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200/70 bg-emerald-50/85 px-2.5 py-0.5 text-[11px] font-extrabold text-emerald-700">
                <Radio className="h-3 w-3 animate-pulse" />
                {openSeats} Open
              </span>
            </div>
            <p className="truncate text-xs font-medium text-slate-500 sm:text-sm">
              #{train.trainNumber} {train.trainName} • Class {cls.code} • ₹{cls.demoFare}/seat
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/train/results')}
            className="glass-btn kiosk-press inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-bold text-slate-700"
          >
            <ArrowLeft className="h-4 w-4" />
            Back
          </button>
        </div>
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-[1fr_340px]">
        <div className="glass-panel min-w-0 rounded-[2rem] p-3.5 sm:p-7">
          {/* Animated Sliding Coach Switcher */}
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/60 pb-4">
            <div className="flex items-center gap-2.5">
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
                Coach:
              </span>
              <SlidingSwitch
                options={coachOptions}
                value={activeCoach.id}
                onChange={handleSwitchCoach}
                variant="sage"
                size="sm"
              />
            </div>
            <div className="text-xs font-bold text-[#1f8a82]">{activeCoach.name}</div>
          </div>

          <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-3 text-xs font-bold text-slate-600">
              <span className="flex items-center gap-1.5">
                <span className="h-4 w-4 rounded border border-slate-300 bg-white/90" />
                Available
              </span>
              <span className="flex items-center gap-1.5">
                <span
                  className={`h-4 w-4 rounded border ${
                    activeCoach.layout === 'metro'
                      ? 'border-amber-300 bg-amber-50'
                      : 'border-rose-300 bg-rose-50'
                  }`}
                />
                {activeCoach.layout === 'metro' ? 'Priority / Senior' : 'Ladies'}
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-4 w-4 rounded bg-[#1f8a82]" />
                Selected
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-4 w-4 rounded bg-slate-300/80" />
                Booked
              </span>
            </div>

            {hoveredSeat && (
              <div className="pop-in rounded-full border border-teal-200/70 bg-teal-50/85 px-3 py-1 text-xs font-bold text-[#1f8a82]">
                {activeCoach.id} • {hoveredSeat.id} • {hoveredSeat.pos} • ₹{cls.demoFare}
              </div>
            )}
          </div>

          <div key={activeCoach.id} className="switch-reveal mx-auto max-w-[400px]">
            <div className="mb-2 flex items-center justify-center gap-1.5 text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#1f8a82]">
              <ArrowUp className="h-3.5 w-3.5" />
              Direction of Travel • {train.to.split(' (')[0]}
            </div>

            <div className="overflow-hidden rounded-[2.2rem] border-[3px] border-slate-300/90 bg-white/55 shadow-[inset_0_2px_12px_rgba(26,34,52,0.05)] backdrop-blur-md">
              <div className="flex items-center justify-between bg-gradient-to-r from-[#28334b] to-[#1f8a82] px-5 py-3 text-white">
                <div className="flex items-center gap-2">
                  <TrainFront className="h-5 w-5" />
                  <span className="text-xs font-extrabold uppercase tracking-wider">
                    {activeCoach.hasDriverCab ? 'Motorman Cab • Front' : 'Gangway Connector'}
                  </span>
                </div>
                <span className="rounded-lg bg-white/20 px-2 py-0.5 text-[11px] font-extrabold">
                  {activeCoach.id}
                </span>
              </div>

              <div className="flex items-center justify-between border-b border-dashed border-slate-300/80 bg-white/45 px-3 py-2 text-[10px] font-extrabold text-emerald-700">
                <span className="inline-flex items-center gap-1 rounded-lg border border-emerald-200/70 bg-emerald-50/85 px-2 py-1">
                  <DoorOpen className="h-3.5 w-3.5" /> DOOR
                </span>
                <span className="text-slate-400">
                  {activeCoach.isWomen
                    ? 'WOMEN COACH'
                    : activeCoach.layout === 'metro'
                    ? 'SLIDING DOORS'
                    : 'ENTRY'}
                </span>
                <span className="inline-flex items-center gap-1 rounded-lg border border-emerald-200/70 bg-emerald-50/85 px-2 py-1">
                  DOOR <DoorOpen className="h-3.5 w-3.5" />
                </span>
              </div>

              {activeCoach.layout === 'metro' ? (
                <div className="grid grid-cols-[96px_1fr_96px] gap-2 px-3 py-4">
                  <div className="space-y-2">
                    <div className="text-center text-[9px] font-extrabold uppercase text-slate-400">
                      Window L
                    </div>
                    {METRO_COACH_SEATS.left.map((seat) => (
                      <MetroBenchSeat
                        key={seat.id}
                        seat={seat}
                        side="left"
                        isBooked={bookedSet.has(seat.id)}
                        isSelected={selectedSet.has(seat.id)}
                        onToggle={toggleSeat}
                        onInspect={setHoveredSeat}
                      />
                    ))}
                  </div>

                  <div className="relative flex flex-col items-center justify-between rounded-2xl border border-dashed border-slate-300/80 bg-slate-100/45 py-8">
                    <span className="h-3.5 w-3.5 rounded-full border-2 border-slate-400 bg-white/80 shadow-xs" />
                    <span className="rotate-90 whitespace-nowrap text-[10px] font-extrabold uppercase tracking-[0.25em] text-slate-400">
                      Standing Aisle
                    </span>
                    <span className="h-3.5 w-3.5 rounded-full border-2 border-slate-400 bg-white/80 shadow-xs" />
                    <span className="h-3.5 w-3.5 rounded-full border-2 border-slate-400 bg-white/80 shadow-xs" />
                  </div>

                  <div className="space-y-2">
                    <div className="text-center text-[9px] font-extrabold uppercase text-slate-400">
                      Window R
                    </div>
                    {METRO_COACH_SEATS.right.map((seat) => (
                      <MetroBenchSeat
                        key={seat.id}
                        seat={seat}
                        side="right"
                        isBooked={bookedSet.has(seat.id)}
                        isSelected={selectedSet.has(seat.id)}
                        onToggle={toggleSeat}
                        onInspect={setHoveredSeat}
                      />
                    ))}
                  </div>
                </div>
              ) : (
                <div className="px-3 py-3">
                  <div className="mb-1 grid grid-cols-[1fr_1fr_34px_1fr_1fr] text-center text-[9px] font-extrabold uppercase tracking-wider text-slate-400">
                    <span>Win</span>
                    <span>Aisle</span>
                    <span />
                    <span>Aisle</span>
                    <span>Win</span>
                  </div>
                  <div className="space-y-1.5">
                    {RAIL_COACH_ROWS.map(({ row, left, right }) => (
                      <div
                        key={row}
                        className="grid grid-cols-[1fr_1fr_34px_1fr_1fr] items-center gap-1"
                      >
                        {left.map((seat) => (
                          <RailSeatSVG
                            key={seat.id}
                            seat={seat}
                            isBooked={bookedSet.has(seat.id)}
                            isSelected={selectedSet.has(seat.id)}
                            onToggle={toggleSeat}
                            onInspect={setHoveredSeat}
                          />
                        ))}
                        <div className="text-center text-[10px] font-bold text-slate-400">
                          B{row}
                        </div>
                        {right.map((seat) => (
                          <RailSeatSVG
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
                </div>
              )}

              <div className="flex items-center justify-between border-t border-dashed border-slate-300/80 bg-white/45 px-3 py-2 text-[10px] font-extrabold text-slate-500">
                <span className="inline-flex items-center gap-1 rounded-lg border border-emerald-200/70 bg-emerald-50/85 px-2 py-1 text-emerald-700">
                  <DoorOpen className="h-3.5 w-3.5" /> DOOR
                </span>
                <span>{activeCoach.isRear ? 'REAR END' : 'NEXT COACH ↓'}</span>
                <span className="inline-flex items-center gap-1 rounded-lg border border-emerald-200/70 bg-emerald-50/85 px-2 py-1 text-emerald-700">
                  DOOR <DoorOpen className="h-3.5 w-3.5" />
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Sticky Glass Summary */}
        <aside
          style={{ top: 'calc(var(--header-height) + 88px)' }}
          className="glass-panel-strong rounded-[2rem] p-6 lg:sticky"
        >
          <div className="flex items-start justify-between gap-2">
            <div>
              <h3 className="text-lg font-extrabold text-[#1a2234]">Coach Summary</h3>
              <p className="mt-0.5 text-xs text-slate-500">
                Coach {activeCoach.id} • Class {cls.code}
              </p>
            </div>
            <span className="rounded-full border border-teal-200/70 bg-teal-50/80 px-2.5 py-0.5 text-[11px] font-extrabold text-[#1f8a82]">
              Live
            </span>
          </div>

          <div className="glass-subtle mt-4 rounded-2xl p-4">
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Selected Seats ({selectedSeats.length})
            </div>
            {selectedSeats.length === 0 ? (
              <p className="mt-2 text-sm text-slate-400">Tap an available seat in the coach.</p>
            ) : (
              <div className="mt-2 flex flex-wrap gap-2">
                {selectedSeats.map((id) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => toggleSeat({ id, pos: 'Selected' })}
                    className="pop-in kiosk-press rounded-xl bg-gradient-to-r from-[#1f8a82] to-[#2ba098] px-3 py-1 text-xs font-extrabold text-white shadow-xs"
                    title="Tap to remove"
                  >
                    {activeCoach.id}-{id} ×
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="mt-5 space-y-2.5 text-sm">
            <div className="flex justify-between text-slate-600">
              <span>
                ₹{cls.demoFare} × {selectedSeats.length} seat(s)
              </span>
              <span className="font-semibold text-[#1a2234]">₹{baseAmount}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Demo Convenience Fee</span>
              <span className="font-semibold text-[#1a2234]">₹{serviceFee}</span>
            </div>
            <div className="flex items-center justify-between border-t border-slate-200/70 pt-3">
              <span className="font-bold text-[#1a2234]">Total Fare</span>
              <span className="text-2xl font-extrabold text-[#1f8a82]">₹{total}</span>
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
            className="kiosk-press mt-5 flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#1f8a82] to-[#2ba098] py-3.5 text-base font-extrabold text-white shadow-[0_10px_24px_-8px_rgba(31,138,130,0.5)] hover:brightness-105"
          >
            <span>Continue to Details</span>
            <ArrowRight className="h-5 w-5" />
          </button>

          {requestedPassengers > 6 && (
            <button
              type="button"
              onClick={handleBulkFamilyContinue}
              className="glass-btn kiosk-press mt-2.5 flex w-full items-center justify-center gap-1.5 rounded-2xl border-teal-200/70 bg-teal-50/60 py-2.5 text-xs font-extrabold text-[#1f8a82]"
            >
              <span>Book for {requestedPassengers} Family / Group (Auto-assign)</span>
            </button>
          )}
        </aside>
      </div>

      <div className="no-print glass-panel-strong fixed inset-x-0 bottom-0 z-40 rounded-t-2xl border-x-0 border-b-0 px-4 py-3 lg:hidden">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="truncate text-xs font-bold text-slate-500">
              {selectedSeats.length > 0
                ? `${activeCoach.id}: ${selectedSeats.join(', ')}`
                : `Coach ${activeCoach.id} • Tap seat`}
            </div>
            <div className="text-lg font-extrabold text-[#1a2234]">₹{total}</div>
          </div>
          <button
            type="button"
            onClick={handleContinue}
            className="kiosk-press inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#1f8a82] to-[#2ba098] px-5 py-3 text-sm font-extrabold text-white shadow-sm"
          >
            <span>Continue</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </main>
  );
}
