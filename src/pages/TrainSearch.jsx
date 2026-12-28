import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { TrainFront, MapPin, Calendar, Users, ArrowLeftRight, Search, ArrowLeft } from 'lucide-react';
import { useBooking } from '../context/BookingContext';
import { TRAIN_STATIONS, POPULAR_CHENNAI_TRAIN_ROUTES } from '../data/trains';
import SearchField from '../components/SearchField';
import LocationPicker from '../components/LocationPicker';
import PassengerPicker from '../components/PassengerPicker';

export default function TrainSearch() {
  const { draft, updateDraft, t } = useBooking();
  const navigate = useNavigate();
  const [form, setForm] = useState(draft.trainSearch);
  const [errors, setErrors] = useState({});

  const swapStations = () => {
    setForm((prev) => ({ ...prev, from: prev.to, to: prev.from }));
    setErrors({});
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const nextErrors = {};
    if (form.from === form.to) nextErrors.to = 'Destination station must be different from source';
    if (!form.date) nextErrors.date = 'Choose a journey date';
    const pax = Number(form.passengers);
    if (!pax || pax < 1 || pax > 50) nextErrors.passengers = 'Enter between 1 and 50 passengers';

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    updateDraft({
      serviceType: 'Train',
      trainSearch: { ...form, passengers: pax },
      selectedTrain: null,
      selectedTrainClass: null,
    });
    navigate('/train/results');
  };

  return (
    <main className="page-enter mx-auto max-w-4xl px-4 py-6 sm:px-6 sm:py-8">
      <div className="glass-panel rounded-[2rem]">
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-t-[2rem] border-b border-white/75 bg-gradient-to-r from-teal-50/80 via-white/60 to-emerald-50/60 px-6 py-6 sm:px-8">
          <div className="flex items-center gap-3.5">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[#1f8a82] to-[#2ba098] text-white shadow-[0_8px_20px_-6px_rgba(31,138,130,0.45)]">
              <TrainFront className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-xl font-extrabold text-[#1a2234] sm:text-2xl">{t.trainTitle}</h1>
              <p className="text-xs font-medium text-slate-600 sm:text-sm">
                {TRAIN_STATIONS.length} Chennai Metro, EMU & MRTS stations (demo only)
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => navigate('/')}
            className="glass-btn kiosk-press inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold text-slate-700"
          >
            <ArrowLeft className="h-4 w-4" />
            {t.back}
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6 p-6 sm:p-8">
          <div className="grid items-end gap-4 md:grid-cols-[1fr_auto_1fr]">
            <SearchField label="From Station (Chennai)" icon={MapPin} error={errors.from}>
              <LocationPicker
                value={form.from}
                options={TRAIN_STATIONS}
                accent="teal"
                hasError={Boolean(errors.from)}
                placeholder="Search Metro / Rail station…"
                onChange={(station) => {
                  setForm((prev) => ({ ...prev, from: station }));
                  setErrors((prev) => ({ ...prev, from: undefined, to: undefined }));
                }}
              />
            </SearchField>

            <button
              type="button"
              onClick={swapStations}
              title="Swap stations"
              className="glass-btn kiosk-press mx-auto flex h-11 w-11 items-center justify-center rounded-full text-[#1f8a82] md:mb-0.5"
            >
              <ArrowLeftRight className="h-4 w-4" />
            </button>

            <SearchField label="To Station (Chennai)" icon={MapPin} error={errors.to}>
              <LocationPicker
                value={form.to}
                options={TRAIN_STATIONS}
                accent="teal"
                hasError={Boolean(errors.to)}
                placeholder="Search destination station…"
                onChange={(station) => {
                  setForm((prev) => ({ ...prev, to: station }));
                  setErrors((prev) => ({ ...prev, to: undefined }));
                }}
              />
            </SearchField>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <SearchField label="Journey Date" icon={Calendar} error={errors.date}>
              <input
                type="date"
                value={form.date}
                min={new Date().toISOString().split('T')[0]}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
                className="glass-input w-full rounded-2xl px-4 py-3.5 text-sm font-semibold focus:border-teal-300 focus:ring-teal-500/12 sm:text-[15px]"
              />
            </SearchField>

            <SearchField
              label="Passengers"
              icon={Users}
              error={errors.passengers}
              hint="Solo (1), Group (2–6) or Family/Bulk (up to 50)"
            >
              <PassengerPicker
                value={form.passengers}
                accent="teal"
                onChange={(val) => {
                  setForm((prev) => ({ ...prev, passengers: val }));
                  setErrors((prev) => ({ ...prev, passengers: undefined }));
                }}
              />
            </SearchField>
          </div>

          <div>
            <p className="mb-2.5 text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Popular Chennai Rail / Metro Routes
            </p>
            <div className="flex flex-wrap gap-2">
              {POPULAR_CHENNAI_TRAIN_ROUTES.map(([from, to]) => {
                const isSelected = form.from === from && form.to === to;
                return (
                  <button
                    key={`${from}-${to}`}
                    type="button"
                    onClick={() => {
                      setForm((prev) => ({ ...prev, from, to }));
                      setErrors({});
                    }}
                    className={`kiosk-press rounded-xl border px-3 py-1.5 text-xs font-bold ${
                      isSelected
                        ? 'border-transparent bg-gradient-to-br from-[#1f8a82] to-[#2ba098] text-white shadow-[0_6px_16px_-6px_rgba(31,138,130,0.45)]'
                        : 'glass-btn text-slate-600 hover:text-[#1f8a82]'
                    }`}
                  >
                    {from.split(' (')[0]} → {to.split(' (')[0]}
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="submit"
            className="kiosk-press flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#1f8a82] to-[#2ba098] py-4 text-base font-extrabold text-white shadow-[0_12px_28px_-10px_rgba(31,138,130,0.5)] hover:brightness-105 sm:text-lg"
          >
            <Search className="h-5 w-5" />
            {t.searchTrain}
          </button>
        </form>
      </div>
    </main>
  );
}
