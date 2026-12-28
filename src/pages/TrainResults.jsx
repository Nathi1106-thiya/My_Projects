import { useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, TrainFront } from 'lucide-react';
import { useBooking } from '../context/BookingContext';
import { generateChennaiTrainsForRoute } from '../data/trains';
import ResultCard from '../components/ResultCard';

export default function TrainResults() {
  const { trains, draft, updateDraft, t } = useBooking();
  const navigate = useNavigate();
  const { from, to, date, passengers } = draft.trainSearch;

  const matchingTrains = useMemo(() => {
    const saved = trains.filter((tr) => tr.from === from && tr.to === to);
    if (saved.length >= 2) return saved;
    const generated = generateChennaiTrainsForRoute(from, to);
    const savedIds = new Set(saved.map((tr) => tr.scheduleId));
    return [...saved, ...generated.filter((g) => !savedIds.has(g.scheduleId))];
  }, [trains, from, to]);

  const handleSelectClass = useCallback(
    (train, cls) => {
      updateDraft({
        serviceType: 'Train',
        selectedTrain: train,
        selectedTrainClass: cls,
        selectedTrainCoach: null,
        selectedTrainSeats: [],
        pricing: {
          baseAmount: cls.demoFare * passengers,
          serviceFee: 1 * passengers,
          total: cls.demoFare * passengers + 1 * passengers,
        },
      });
      navigate('/train/seats');
    },
    [passengers, updateDraft, navigate]
  );

  return (
    <main className="page-enter mx-auto max-w-5xl px-4 pb-10 sm:px-6">
      <div
        style={{ top: 'var(--header-height)' }}
        className="sticky z-30 -mx-4 mb-6 border-b border-white/75 bg-white/55 px-4 pb-3 pt-3 shadow-[0_10px_28px_-18px_rgba(26,34,52,0.16)] backdrop-blur-2xl sm:-mx-6 sm:px-6"
      >
        <div className="glass-panel flex flex-wrap items-center justify-between gap-3 rounded-2xl px-4 py-3 sm:px-5">
          <div className="min-w-0">
            <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#1f8a82]">
              Chennai Metro & Rail Results (Demo Only)
            </div>
            <h1 className="truncate text-lg font-extrabold text-[#1a2234] sm:text-xl">
              {from.split(' (')[0]} → {to.split(' (')[0]}
            </h1>
            <p className="text-xs font-medium text-slate-500">
              {date} • {passengers} Passenger(s) • {matchingTrains.length} service(s) found
            </p>
          </div>

          <button
            type="button"
            onClick={() => navigate('/train')}
            className="glass-btn kiosk-press inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold text-slate-700 sm:text-sm"
          >
            <ArrowLeft className="h-4 w-4" />
            Modify Search
          </button>
        </div>
      </div>

      {matchingTrains.length === 0 ? (
        <div className="glass-panel rounded-3xl p-12 text-center">
          <TrainFront className="mx-auto h-12 w-12 text-slate-300" />
          <h3 className="mt-4 text-lg font-extrabold text-[#1a2234]">{t.noResults}</h3>
          <button
            type="button"
            onClick={() => navigate('/train')}
            className="kiosk-press mt-5 rounded-xl bg-gradient-to-r from-[#1f8a82] to-[#2ba098] px-5 py-2.5 text-sm font-bold text-white"
          >
            Back to Train Search
          </button>
        </div>
      ) : (
        <div className="space-y-5">
          {matchingTrains.map((train) => (
            <ResultCard
              key={train.scheduleId}
              badge={`#${train.trainNumber}`}
              badgeClass="border border-teal-200/70 bg-teal-50/80 text-[#1f8a82]"
              title={train.trainName}
              subtitle={`Runs: ${train.days.join(', ')}`}
              departure={train.departure}
              arrival={train.arrival}
              duration={train.duration}
              from={train.from.split(' (')[0]}
              to={train.to.split(' (')[0]}
              footerContent={
                <div>
                  <div className="mb-3 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Tap a class to continue with demo booking
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3">
                    {train.classes.map((cls) => {
                      const isGroup = passengers > cls.available;
                      return (
                        <button
                          key={cls.code}
                          type="button"
                          onClick={() => handleSelectClass(train, cls)}
                          className="glass-btn kiosk-press flex flex-col rounded-2xl p-3.5 text-left hover:border-teal-300/90 hover:bg-teal-50/70"
                        >
                          <div className="flex items-center justify-between">
                            <span className="rounded-lg border border-white/80 bg-white/80 px-2 py-0.5 text-xs font-extrabold text-[#1a2234]">
                              {cls.code}
                            </span>
                            <span className="text-base font-extrabold text-[#1f8a82]">
                              ₹{cls.demoFare}
                            </span>
                          </div>
                          <div className="mt-1.5 text-xs font-semibold text-slate-600">
                            {cls.label}
                          </div>
                          <div
                            className={`mt-2 text-xs font-bold ${
                              isGroup
                                ? 'text-[#4c5fd5]'
                                : cls.available < 10
                                ? 'text-[#b87c2b]'
                                : 'text-emerald-600'
                            }`}
                          >
                            {isGroup
                              ? `Family / Group (${passengers} pax)`
                              : `${cls.available} demo seats`}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              }
            />
          ))}
        </div>
      )}
    </main>
  );
}
