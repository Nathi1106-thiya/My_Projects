import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bus, TrainFront, ParkingSquare, ArrowRight, Sparkles, ShieldCheck, CheckCircle2 } from 'lucide-react';
import { useBooking } from '../context/BookingContext';
import { CHENNAI_LOCATIONS } from '../data/buses';
import { TRAIN_STATIONS } from '../data/trains';
import ServiceCard from '../components/ServiceCard';
import SlidingSwitch from '../components/SlidingSwitch';

export default function Home() {
  const { t, language, parkingSlots, updateDraft } = useBooking();
  const navigate = useNavigate();
  const [quickService, setQuickService] = useState('Bus');

  const availableSlots = parkingSlots.filter((s) => s.status === 'Available').length;

  const startFlow = (serviceType, path) => {
    updateDraft({ serviceType });
    navigate(path);
  };

  const quickOptions = [
    { value: 'Bus', label: language === 'ta' ? 'பேருந்து' : 'Bus', icon: Bus },
    { value: 'Train', label: language === 'ta' ? 'ரயில்' : 'Metro & Rail', icon: TrainFront },
    { value: 'Parking', label: language === 'ta' ? 'பார்க்கிங்' : 'Parking', icon: ParkingSquare },
  ];

  const handleQuickLaunch = () => {
    const path =
      quickService === 'Bus' ? '/bus' : quickService === 'Train' ? '/train' : '/parking';
    startFlow(quickService, path);
  };

  const quickCopy = {
    Bus: `${CHENNAI_LOCATIONS.length} Chennai routes • Visual 2+2 seat map`,
    Train: `${TRAIN_STATIONS.length} Metro, EMU & MRTS stops • Coach selector`,
    Parking: `${availableSlots} open demo slots • Instant pass`,
  };

  const quickVariant =
    quickService === 'Bus' ? 'iris' : quickService === 'Train' ? 'sage' : 'sand';

  return (
    <main className="page-enter mx-auto max-w-7xl px-4 py-7 sm:px-6 sm:py-10">
      {/* Light Minimal Glass Hero */}
      <section className="glass-panel relative overflow-hidden rounded-[2.25rem] px-6 py-10 sm:px-12 sm:py-14">
        {/* Internal diffused aurora tint */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 -top-20 h-72 w-72 rounded-full bg-indigo-200/45 blur-[80px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 left-12 h-64 w-64 rounded-full bg-teal-200/40 blur-[80px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 right-1/3 h-48 w-48 rounded-full bg-amber-100/60 blur-[70px]"
        />

        <div className="relative z-10 max-w-3xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/85 bg-white/70 px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-600 shadow-xs backdrop-blur-md">
            <Sparkles className="h-3.5 w-3.5 text-[#4c5fd5]" />
            <span>{t.brandTagline}</span>
          </div>

          <h1 className="mt-5 text-3xl font-extrabold tracking-tight text-[#1a2234] sm:text-5xl sm:leading-[1.1]">
            {t.startTitle}
          </h1>
          <p className="mt-3.5 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">
            {t.startSubtitle}
          </p>

          {/* Animated Sliding Glass Service Switcher */}
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <SlidingSwitch
              options={quickOptions}
              value={quickService}
              onChange={setQuickService}
              variant={quickVariant}
              size="md"
            />
            <button
              type="button"
              onClick={handleQuickLaunch}
              className="kiosk-press inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-2xl bg-gradient-to-br from-[#1a2234] to-[#2e3a54] px-6 py-2.5 text-sm font-bold text-white shadow-[0_10px_24px_-8px_rgba(26,34,52,0.45)] hover:brightness-110"
            >
              <span>{t.startService}</span>
              <ArrowRight className="h-4 w-4 shrink-0" />
            </button>
          </div>

          <div
            key={quickService}
            className="switch-reveal mt-3 inline-flex items-center gap-2 text-xs font-semibold text-slate-500"
          >
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
            <span>{quickCopy[quickService]}</span>
          </div>
        </div>
      </section>

      {/* Main Service Cards */}
      <section className="mt-7 grid gap-5 md:grid-cols-3 md:gap-6">
        <ServiceCard
          icon={Bus}
          title={t.busTitle}
          description={t.busDesc}
          stat={`${CHENNAI_LOCATIONS.length} Areas`}
          accent="blue"
          ctaLabel={t.startService}
          onClick={() => startFlow('Bus', '/bus')}
        />
        <ServiceCard
          icon={TrainFront}
          title={t.trainTitle}
          description={t.trainDesc}
          stat={`${TRAIN_STATIONS.length} Stations`}
          accent="teal"
          ctaLabel={t.startService}
          onClick={() => startFlow('Train', '/train')}
        />
        <ServiceCard
          icon={ParkingSquare}
          title={t.parkingTitle}
          description={t.parkingDesc}
          stat={`${availableSlots} Open Slots`}
          accent="amber"
          ctaLabel={t.startService}
          onClick={() => startFlow('Parking', '/parking')}
        />
      </section>

      {/* Minimal Glass Kiosk Flow Strip (mirrors PDF Customer Journey) */}
      <section className="glass-subtle mt-7 flex flex-wrap items-center justify-between gap-4 rounded-3xl px-5 py-4 sm:px-7">
        <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-slate-600">
          {['Select Service', 'Pick Route / Slot', 'Review Fare', 'Demo Payment', 'Printable Ticket'].map(
            (step, idx) => (
              <span key={step} className="inline-flex items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/80 bg-white/65 px-3 py-1 text-[11px] font-bold text-[#1a2234] shadow-2xs">
                  <span className="text-[#4c5fd5]">{idx + 1}</span>
                  {step}
                </span>
                {idx < 4 && <ArrowRight className="hidden h-3 w-3 text-slate-400 sm:inline" />}
              </span>
            )
          )}
        </div>
        <button
          type="button"
          onClick={() => navigate('/admin')}
          className="glass-btn kiosk-press inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-bold text-slate-700"
        >
          <ShieldCheck className="h-3.5 w-3.5 text-[#4c5fd5]" />
          <span>Admin Console</span>
        </button>
      </section>
    </main>
  );
}
