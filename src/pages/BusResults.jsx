import { useCallback, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, SlidersHorizontal, ArrowUpDown, Bus } from 'lucide-react';
import { useBooking } from '../context/BookingContext';
import { generateChennaiBusesForRoute } from '../data/buses';
import ResultCard from '../components/ResultCard';
import SlidingSwitch from '../components/SlidingSwitch';
import GlassDropdown from '../components/GlassDropdown';

const FILTER_OPTIONS = [
  { value: 'all', label: 'All Buses' },
  { value: 'ac', label: 'AC / EV Only' },
  { value: 'non-ac', label: 'Non-AC' },
];

const SORT_OPTIONS = [
  { value: 'fare-asc', label: 'Price: Low → High' },
  { value: 'fare-desc', label: 'Price: High → Low' },
  { value: 'departure', label: 'Earliest Departure' },
  { value: 'rating', label: 'Highest Rated' },
];

export default function BusResults() {
  const { buses, draft, updateDraft, t } = useBooking();
  const navigate = useNavigate();
  const [acFilter, setAcFilter] = useState('all');
  const [sortBy, setSortBy] = useState('fare-asc');

  const { from, to, date, passengers } = draft.busSearch;

  const routeBuses = useMemo(() => {
    const saved = buses.filter((b) => b.from === from && b.to === to);
    if (saved.length >= 2) return saved;
    const generated = generateChennaiBusesForRoute(from, to);
    const savedIds = new Set(saved.map((b) => b.scheduleId));
    return [...saved, ...generated.filter((g) => !savedIds.has(g.scheduleId))];
  }, [buses, from, to]);

  const filteredBuses = useMemo(() => {
    let list = routeBuses;
    if (acFilter === 'ac') {
      list = list.filter(
        (b) =>
          b.busType.toLowerCase().includes('ac') &&
          !b.busType.toLowerCase().includes('non-ac')
      );
    } else if (acFilter === 'non-ac') {
      list = list.filter((b) => b.busType.toLowerCase().includes('non-ac'));
    }

    return [...list].sort((a, b) => {
      if (sortBy === 'fare-asc') return a.fare - b.fare;
      if (sortBy === 'fare-desc') return b.fare - a.fare;
      if (sortBy === 'rating') return b.rating - a.rating;
      return a.departure.localeCompare(b.departure);
    });
  }, [routeBuses, acFilter, sortBy]);

  const handleSelectBus = useCallback(
    (bus) => {
      updateDraft({
        serviceType: 'Bus',
        selectedBus: bus,
        selectedSeats: [],
      });
      navigate('/bus/seats');
    },
    [updateDraft, navigate]
  );

  return (
    <main className="page-enter mx-auto max-w-5xl px-4 pb-10 sm:px-6">
      {/* Sticky light glass route & filter bar */}
      <div
        style={{ top: 'var(--header-height)' }}
        className="sticky z-30 -mx-4 mb-6 border-b border-white/75 bg-white/55 px-4 pb-3.5 pt-3 shadow-[0_10px_28px_-18px_rgba(26,34,52,0.16)] backdrop-blur-2xl sm:-mx-6 sm:px-6"
      >
        <div className="glass-panel flex flex-wrap items-center justify-between gap-3 rounded-2xl px-4 py-3 sm:px-5">
          <div className="min-w-0">
            <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#4c5fd5]">
              Chennai Bus Results (Sample MTC)
            </div>
            <h1 className="truncate text-lg font-extrabold text-[#1a2234] sm:text-xl">
              {from} → {to}
            </h1>
            <p className="text-xs font-medium text-slate-500">
              {date} • {passengers} Passenger(s) • {filteredBuses.length} bus(es) found
            </p>
          </div>

          <button
            type="button"
            onClick={() => navigate('/bus')}
            className="glass-btn kiosk-press inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold text-slate-700 sm:text-sm"
          >
            <ArrowLeft className="h-4 w-4" />
            Modify Search
          </button>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex min-w-0 max-w-full items-center gap-2">
            <span className="hidden shrink-0 items-center gap-1 text-xs font-bold text-slate-500 sm:inline-flex">
              <SlidersHorizontal className="h-3.5 w-3.5" />
              Filter:
            </span>
            <SlidingSwitch
              options={FILTER_OPTIONS}
              value={acFilter}
              onChange={setAcFilter}
              variant="iris"
              size="sm"
            />
          </div>

          <GlassDropdown
            value={sortBy}
            onChange={setSortBy}
            options={SORT_OPTIONS}
            icon={ArrowUpDown}
            accent="iris"
            size="sm"
            align="right"
            fullWidth={false}
            className="w-full sm:w-52"
          />
        </div>
      </div>

      {filteredBuses.length === 0 ? (
        <div className="glass-panel pop-in rounded-3xl p-12 text-center">
          <Bus className="mx-auto h-12 w-12 text-slate-300" />
          <h3 className="mt-4 text-lg font-extrabold text-[#1a2234]">{t.noResults}</h3>
          <p className="mt-1 text-sm text-slate-500">
            Try switching the filter back to <strong>All Buses</strong>.
          </p>
          <button
            type="button"
            onClick={() => setAcFilter('all')}
            className="kiosk-press mt-5 rounded-xl bg-gradient-to-r from-[#4c5fd5] to-[#6374e4] px-5 py-2.5 text-sm font-bold text-white shadow-sm"
          >
            Show All Buses
          </button>
        </div>
      ) : (
        <div key={`${acFilter}-${sortBy}`} className="switch-reveal space-y-4">
          {filteredBuses.map((bus) => (
            <ResultCard
              key={bus.scheduleId}
              badge={bus.scheduleId}
              title={bus.operator}
              subtitle={bus.busType}
              departure={bus.departure}
              arrival={bus.arrival}
              duration={bus.duration}
              from={bus.from}
              to={bus.to}
              rating={bus.rating}
              amenities={bus.amenities}
              priceLabel="Demo Fare / Seat"
              price={bus.fare}
              availabilityText={
                passengers > bus.availableSeats
                  ? `Group / Bulk (${passengers} pax)`
                  : `${bus.availableSeats} seats left`
              }
              availabilityClass={
                passengers > bus.availableSeats
                  ? 'bg-indigo-50/80 text-[#4c5fd5] border border-indigo-200/60'
                  : bus.availableSeats < 6
                  ? 'bg-rose-50/80 text-rose-700 border border-rose-200/60'
                  : 'bg-emerald-50/80 text-emerald-700 border border-emerald-200/60'
              }
              actionLabel={passengers > 6 ? 'Book Group' : 'Select Seats'}
              disabled={false}
              onAction={() => handleSelectBus(bus)}
            />
          ))}
        </div>
      )}
    </main>
  );
}
