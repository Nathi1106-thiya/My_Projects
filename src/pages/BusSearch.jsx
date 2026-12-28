import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bus, MapPin, Calendar, Users, ArrowLeftRight, Search, ArrowLeft } from 'lucide-react';
import { useBooking } from '../context/BookingContext';
import {
  CHENNAI_ZONES,
  CHENNAI_LOCATIONS,
  POPULAR_CHENNAI_BUS_ROUTES,
} from '../data/buses';
import SearchField from '../components/SearchField';
import LocationPicker from '../components/LocationPicker';
import PassengerPicker from '../components/PassengerPicker';

export default function BusSearch() {
  const { draft, updateDraft, t } = useBooking();
  const navigate = useNavigate();
  const [form, setForm] = useState(draft.busSearch);
  const [errors, setErrors] = useState({});

  const swapCities = () => {
    setForm((prev) => ({ ...prev, from: prev.to, to: prev.from }));
    setErrors({});
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const nextErrors = {};
    if (!form.from) nextErrors.from = 'Select a Chennai boarding area';
    if (!form.to) nextErrors.to = 'Select a Chennai destination area';
    if (form.from && form.to && form.from === form.to) {
      nextErrors.to = 'Destination must be different from boarding area';
    }
    if (!form.date) nextErrors.date = 'Choose a travel date';
    const pax = Number(form.passengers);
    if (!pax || pax < 1 || pax > 50) nextErrors.passengers = 'Enter between 1 and 50 passengers';

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    updateDraft({
      serviceType: 'Bus',
      busSearch: { ...form, passengers: pax },
      selectedBus: null,
      selectedSeats: [],
    });
    navigate('/bus/results');
  };

  return (
    <main className="page-enter mx-auto max-w-4xl px-4 py-6 sm:px-6 sm:py-8">
      <div className="glass-panel rounded-[2rem]">
        {/* Soft Glass Header */}
        <div className="relative flex flex-wrap items-center justify-between gap-4 overflow-hidden rounded-t-[2rem] border-b border-white/75 bg-gradient-to-r from-indigo-50/80 via-white/60 to-sky-50/60 px-6 py-6 sm:px-8">
          <div className="flex items-center gap-3.5">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[#4c5fd5] to-[#6374e4] text-white shadow-[0_8px_20px_-6px_rgba(76,95,213,0.45)]">
              <Bus className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-xl font-extrabold text-[#1a2234] sm:text-2xl">{t.busTitle}</h1>
              <p className="text-xs font-medium text-slate-600 sm:text-sm">
                {CHENNAI_LOCATIONS.length} Chennai areas • Search any From → To route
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
            <SearchField label="From (Chennai Area)" icon={MapPin} error={errors.from}>
              <LocationPicker
                value={form.from}
                groups={CHENNAI_ZONES}
                accent="blue"
                hasError={Boolean(errors.from)}
                placeholder="Select boarding area…"
                onChange={(area) => {
                  setForm((prev) => ({ ...prev, from: area }));
                  setErrors((prev) => ({ ...prev, from: undefined, to: undefined }));
                }}
              />
            </SearchField>

            <button
              type="button"
              onClick={swapCities}
              title="Swap Chennai areas"
              className="glass-btn kiosk-press mx-auto flex h-11 w-11 items-center justify-center rounded-full text-[#4c5fd5] md:mb-0.5"
            >
              <ArrowLeftRight className="h-4 w-4" />
            </button>

            <SearchField label="To / Destination (Chennai Area)" icon={MapPin} error={errors.to}>
              <LocationPicker
                value={form.to}
                groups={CHENNAI_ZONES}
                accent="blue"
                hasError={Boolean(errors.to)}
                placeholder="Select destination area…"
                onChange={(area) => {
                  setForm((prev) => ({ ...prev, to: area }));
                  setErrors((prev) => ({ ...prev, to: undefined }));
                }}
              />
            </SearchField>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <SearchField label="Travel Date" icon={Calendar} error={errors.date}>
              <input
                type="date"
                value={form.date}
                min={new Date().toISOString().split('T')[0]}
                onChange={(e) => {
                  setForm({ ...form, date: e.target.value });
                  setErrors({ ...errors, date: undefined });
                }}
                className="glass-input w-full rounded-2xl px-4 py-3.5 text-sm font-semibold focus:border-indigo-300 focus:ring-indigo-500/12 sm:text-[15px]"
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
                accent="blue"
                onChange={(val) => {
                  setForm((prev) => ({ ...prev, passengers: val }));
                  setErrors((prev) => ({ ...prev, passengers: undefined }));
                }}
              />
            </SearchField>
          </div>

          <div>
            <p className="mb-2.5 text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Popular Chennai Routes
            </p>
            <div className="flex flex-wrap gap-2">
              {POPULAR_CHENNAI_BUS_ROUTES.map(([from, to]) => {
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
                        ? 'border-transparent bg-gradient-to-br from-[#4c5fd5] to-[#6374e4] text-white shadow-[0_6px_16px_-6px_rgba(76,95,213,0.45)]'
                        : 'glass-btn text-slate-600 hover:text-[#4c5fd5]'
                    }`}
                  >
                    {from} → {to}
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="submit"
            className="kiosk-press flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#4c5fd5] to-[#6374e4] py-4 text-base font-extrabold text-white shadow-[0_12px_28px_-10px_rgba(76,95,213,0.55)] hover:brightness-105 sm:text-lg"
          >
            <Search className="h-5 w-5" />
            {t.searchBus}
          </button>
        </form>
      </div>
    </main>
  );
}
