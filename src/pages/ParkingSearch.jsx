import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ParkingSquare,
  MapPin,
  Car,
  Bike,
  Truck,
  Zap,
  Calendar,
  Clock,
  ArrowLeft,
  ArrowRight,
  Timer,
} from 'lucide-react';
import { useBooking } from '../context/BookingContext';
import { PARKING_LOCATIONS, VEHICLE_TYPES, TIME_WINDOWS } from '../data/parking';
import SearchField from '../components/SearchField';
import SlidingSwitch from '../components/SlidingSwitch';
import GlassDropdown from '../components/GlassDropdown';

const VEHICLE_ICONS = {
  'Two-Wheeler': Bike,
  Car: Car,
  SUV: Truck,
  EV: Zap,
};

const ZONE_OPTIONS = [
  { value: 'All', label: 'All Chennai' },
  { value: 'Central Chennai', label: 'Central' },
  { value: 'South Chennai', label: 'South & GST' },
  { value: 'West Chennai', label: 'West' },
  { value: 'OMR & ECR', label: 'OMR & ECR' },
];

const DURATION_OPTIONS = [1, 2, 3, 4, 6, 8, 12, 24].map((h) => ({
  value: h,
  label: `${h} Hour${h > 1 ? 's' : ''}`,
}));

const TIME_WINDOW_OPTIONS = TIME_WINDOWS.map((tw) => ({ value: tw, label: tw }));

export default function ParkingSearch() {
  const { parkingSlots, draft, updateDraft, t } = useBooking();
  const navigate = useNavigate();

  const [form, setForm] = useState(draft.parkingSearch);
  const [zoneFilter, setZoneFilter] = useState('All');
  const [selectedSlotId, setSelectedSlotId] = useState(draft.selectedSlot?.slotId || '');
  const [error, setError] = useState('');

  const visibleLocations = useMemo(
    () =>
      zoneFilter === 'All'
        ? PARKING_LOCATIONS
        : PARKING_LOCATIONS.filter((l) => l.city === zoneFilter),
    [zoneFilter]
  );

  const selectedLocation = useMemo(
    () => PARKING_LOCATIONS.find((l) => l.locationId === form.locationId) || PARKING_LOCATIONS[0],
    [form.locationId]
  );

  const selectedVehicleMeta = useMemo(
    () => VEHICLE_TYPES.find((v) => v.type === form.vehicleType) || VEHICLE_TYPES[1],
    [form.vehicleType]
  );

  const filteredSlots = useMemo(
    () =>
      parkingSlots.filter(
        (s) => s.locationId === form.locationId && s.vehicleType === form.vehicleType
      ),
    [parkingSlots, form.locationId, form.vehicleType]
  );

  const vehicleSwitchOptions = useMemo(
    () =>
      VEHICLE_TYPES.map((vt) => ({
        value: vt.type,
        label: vt.type,
        icon: VEHICLE_ICONS[vt.type] || Car,
      })),
    []
  );

  const availableCount = filteredSlots.filter((s) => s.status === 'Available').length;
  const durationHours = Number(form.durationHours) || 1;
  const baseAmount = selectedVehicleMeta.hourlyRate * durationHours;
  const serviceFee = 2;
  const total = baseAmount + serviceFee;

  const handleContinue = () => {
    const slot = filteredSlots.find((s) => s.slotId === selectedSlotId);
    if (!slot || slot.status !== 'Available') {
      setError('Please tap an available green parking slot to continue.');
      return;
    }

    updateDraft({
      serviceType: 'Parking',
      parkingSearch: { ...form, durationHours },
      selectedSlot: {
        ...slot,
        locationName: selectedLocation.name,
      },
      pricing: { baseAmount, serviceFee, total },
    });
    navigate('/passenger-details');
  };

  return (
    <main className="page-enter mx-auto max-w-6xl px-4 pb-28 pt-6 sm:px-6 lg:pb-10">
      {/* Light Minimal Glass Header Banner */}
      <div className="glass-panel mb-6 flex flex-wrap items-center justify-between gap-4 rounded-[2rem] bg-gradient-to-r from-amber-50/70 via-white/65 to-orange-50/50 px-6 py-6 sm:px-8">
        <div className="flex items-center gap-3.5">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[#b87c2b] to-[#cc8f3c] text-white shadow-[0_8px_20px_-6px_rgba(184,124,43,0.45)]">
            <ParkingSquare className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-xl font-extrabold text-[#1a2234] sm:text-2xl">{t.parkingTitle}</h1>
            <p className="text-xs font-medium text-slate-600 sm:text-sm">
              {PARKING_LOCATIONS.length} Chennai parking hubs • Tap any green slot to reserve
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

      <div className="grid items-start gap-6 lg:grid-cols-[1fr_340px]">
        <div className="min-w-0 space-y-5 sm:space-y-6">
          <div className="glass-panel min-w-0 space-y-5 rounded-[2rem] p-4 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-1.5 text-sm font-bold text-[#1a2234]">
                <MapPin className="h-4 w-4 text-[#b87c2b]" />
                <span>Chennai Parking Locations</span>
              </div>
              <SlidingSwitch
                options={ZONE_OPTIONS}
                value={zoneFilter}
                onChange={setZoneFilter}
                variant="sand"
                size="sm"
              />
            </div>

            <div key={zoneFilter} className="switch-reveal grid gap-3 sm:grid-cols-2">
              {visibleLocations.map((loc) => {
                const active = form.locationId === loc.locationId;
                return (
                  <button
                    key={loc.locationId}
                    type="button"
                    onClick={() => {
                      setForm((prev) => ({ ...prev, locationId: loc.locationId }));
                      setSelectedSlotId('');
                      setError('');
                    }}
                    className={`kiosk-press rounded-2xl border p-4 text-left backdrop-blur-md transition-all ${
                      active
                        ? 'border-amber-300 bg-amber-50/80 shadow-[0_8px_20px_-10px_rgba(184,124,43,0.35),inset_0_1px_0_rgba(255,255,255,0.9)]'
                        : 'glass-btn'
                    }`}
                  >
                    <div className="text-sm font-extrabold text-[#1a2234]">{loc.name}</div>
                    <div className="mt-0.5 text-xs text-slate-500">
                      {loc.city} • {loc.address}
                    </div>
                  </button>
                );
              })}
            </div>

            <SearchField
              label="Vehicle Type"
              icon={Car}
              hint={`Selected rate: ₹${selectedVehicleMeta.hourlyRate}/hr`}
            >
              <SlidingSwitch
                options={vehicleSwitchOptions}
                value={form.vehicleType}
                onChange={(val) => {
                  setForm((prev) => ({ ...prev, vehicleType: val }));
                  setSelectedSlotId('');
                  setError('');
                }}
                variant="sand"
                fullWidth
                size="md"
              />
            </SearchField>

            <div className="grid gap-4 sm:grid-cols-3">
              <SearchField label="Parking Date" icon={Calendar}>
                <input
                  type="date"
                  value={form.date}
                  min={new Date().toISOString().split('T')[0]}
                  onChange={(e) => setForm({ ...form, date: e.target.value })}
                  className="glass-input w-full rounded-2xl px-3.5 py-2.5 text-sm font-semibold focus:border-amber-300 focus:ring-amber-500/14"
                />
              </SearchField>

              <SearchField label="Time Window" icon={Clock}>
                <GlassDropdown
                  value={form.timeWindow}
                  onChange={(val) => setForm({ ...form, timeWindow: val })}
                  options={TIME_WINDOW_OPTIONS}
                  accent="sand"
                  icon={Clock}
                />
              </SearchField>

              <SearchField label="Duration" icon={Timer}>
                <GlassDropdown
                  value={form.durationHours}
                  onChange={(val) => setForm({ ...form, durationHours: Number(val) })}
                  options={DURATION_OPTIONS}
                  accent="sand"
                  icon={Timer}
                />
              </SearchField>
            </div>
          </div>

          {/* Glass Slot Grid */}
          <div className="glass-panel rounded-[2rem] p-5 sm:p-6">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-extrabold text-[#1a2234]">
                  Select a Demo Parking Slot
                </h2>
                <p className="text-xs text-slate-500">
                  {availableCount} of {filteredSlots.length} {form.vehicleType} slots available at{' '}
                  {selectedLocation.name}
                </p>
              </div>
              <div className="flex flex-wrap gap-3 text-xs font-bold text-slate-600">
                <span className="flex items-center gap-1.5">
                  <span className="h-3.5 w-3.5 rounded-md border border-emerald-300 bg-emerald-50/90" />
                  Available
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="h-3.5 w-3.5 rounded-md bg-gradient-to-br from-[#b87c2b] to-[#cc8f3c]" />
                  Selected
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="h-3.5 w-3.5 rounded-md bg-slate-200/80" />
                  Occupied
                </span>
              </div>
            </div>

            {filteredSlots.length === 0 ? (
              <div className="glass-subtle rounded-2xl py-10 text-center text-sm text-slate-500">
                No slots configured for this filter. Add slots from the Admin Dashboard.
              </div>
            ) : (
              <div key={`${form.locationId}-${form.vehicleType}`} className="switch-reveal grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-6">
                {filteredSlots.map((slot) => {
                  const isAvailable = slot.status === 'Available';
                  const isSelected = selectedSlotId === slot.slotId;
                  return (
                    <button
                      key={slot.slotId}
                      type="button"
                      disabled={!isAvailable}
                      onClick={() => {
                        setSelectedSlotId(slot.slotId);
                        setError('');
                      }}
                      className={`kiosk-press flex flex-col items-center justify-center rounded-2xl border px-2 py-4 backdrop-blur-md ${
                        !isAvailable
                          ? 'cursor-not-allowed border-slate-200/60 bg-slate-200/45 text-slate-400'
                          : isSelected
                          ? 'seat-selected border-transparent bg-gradient-to-br from-[#b87c2b] to-[#cc8f3c] text-white shadow-[0_8px_20px_-6px_rgba(184,124,43,0.5)]'
                          : 'border-emerald-200/90 bg-emerald-50/75 text-emerald-900 shadow-2xs hover:border-emerald-400 hover:bg-emerald-100/80'
                      }`}
                    >
                      <span className="text-sm font-extrabold">{slot.label}</span>
                      <span className="mt-0.5 text-[10px] font-bold uppercase opacity-80">
                        {isSelected ? 'Selected' : slot.status}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Sticky Glass Summary */}
        <aside
          style={{ top: 'calc(var(--header-height) + 16px)' }}
          className="glass-panel-strong rounded-[2rem] p-6 lg:sticky"
        >
          <div className="flex items-start justify-between gap-2">
            <div>
              <h3 className="text-lg font-extrabold text-[#1a2234]">Parking Fee Summary</h3>
              <p className="mt-0.5 text-xs text-slate-500">{selectedLocation.name}</p>
            </div>
            <span className="rounded-full border border-amber-200/70 bg-amber-50/80 px-2.5 py-0.5 text-[11px] font-extrabold text-[#b87c2b]">
              Live
            </span>
          </div>

          <div className="glass-subtle mt-4 space-y-2.5 rounded-2xl p-4 text-sm">
            <div className="flex justify-between">
              <span className="text-slate-500">Vehicle</span>
              <span className="font-bold text-[#1a2234]">{form.vehicleType}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Selected Slot</span>
              <span className="font-mono font-extrabold text-[#b87c2b]">
                {selectedSlotId || 'Not selected'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Date</span>
              <span className="font-bold text-[#1a2234]">{form.date}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Window</span>
              <span className="font-bold text-[#1a2234]">{form.timeWindow}</span>
            </div>
          </div>

          <div className="mt-5 space-y-2 text-sm">
            <div className="flex justify-between text-slate-600">
              <span>
                ₹{selectedVehicleMeta.hourlyRate}/hr × {durationHours}h
              </span>
              <span className="font-semibold text-[#1a2234]">₹{baseAmount}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Demo Platform Fee</span>
              <span className="font-semibold text-[#1a2234]">₹{serviceFee}</span>
            </div>
            <div className="flex items-center justify-between border-t border-slate-200/70 pt-3">
              <span className="font-bold text-[#1a2234]">Estimated Total</span>
              <span className="text-2xl font-extrabold text-[#b87c2b]">₹{total}</span>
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
            className="kiosk-press mt-5 flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#b87c2b] to-[#cc8f3c] py-3.5 text-base font-extrabold text-white shadow-[0_10px_24px_-8px_rgba(184,124,43,0.5)] hover:brightness-105"
          >
            <span>Continue</span>
            <ArrowRight className="h-5 w-5" />
          </button>
        </aside>
      </div>

      {/* Fixed mobile bottom glass bar */}
      <div className="no-print glass-panel-strong fixed inset-x-0 bottom-0 z-40 rounded-t-2xl border-x-0 border-b-0 px-4 py-3 lg:hidden">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="truncate text-xs font-bold text-slate-500">
              {selectedSlotId ? `Slot: ${selectedSlotId} (${form.vehicleType})` : 'Tap a green slot'}
            </div>
            <div className="text-lg font-extrabold text-[#1a2234]">₹{total}</div>
          </div>
          <button
            type="button"
            onClick={handleContinue}
            className="kiosk-press inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#b87c2b] to-[#cc8f3c] px-5 py-3 text-sm font-extrabold text-white shadow-sm"
          >
            <span>Continue</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </main>
  );
}
