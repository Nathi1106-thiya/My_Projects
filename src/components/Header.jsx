import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Compass,
  HelpCircle,
  RotateCcw,
  ShieldCheck,
  Ticket,
  Home,
} from 'lucide-react';
import { useBooking } from '../context/BookingContext';
import HelpModal from './HelpModal';
import MyBookingsModal from './MyBookingsModal';
import StepNavbar from './StepNavbar';
import SlidingSwitch from './SlidingSwitch';

const LANG_OPTIONS = [
  { value: 'en', label: 'EN' },
  { value: 'ta', label: 'தமிழ்' },
];

export default function Header() {
  const { language, setLanguage, t, resetDraft, bookings } = useBooking();
  const [showHelp, setShowHelp] = useState(false);
  const [showMyBookings, setShowMyBookings] = useState(false);
  const headerRef = useRef(null);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const el = headerRef.current;
    if (!el) return undefined;
    const syncHeight = () => {
      document.documentElement.style.setProperty('--header-height', `${el.offsetHeight}px`);
    };
    syncHeight();
    const observer = new ResizeObserver(syncHeight);
    observer.observe(el);
    return () => observer.disconnect();
  }, [location.pathname]);

  const handleResetHome = () => {
    resetDraft();
    navigate('/');
  };

  const isHome = location.pathname === '/';
  const isAdmin = location.pathname.startsWith('/admin');

  return (
    <>
      <div ref={headerRef} className="no-print sticky top-0 z-40">
        <header className="border-b border-white/80 bg-white/68 shadow-[0_6px_28px_-14px_rgba(26,34,52,0.12)] backdrop-blur-2xl">
          {/* Ultra-subtle frosted prototype bar */}
          <div className="border-b border-indigo-100/70 bg-gradient-to-r from-indigo-50/70 via-white/60 to-teal-50/70 px-4 py-1 text-center text-[11px] font-semibold tracking-wide text-slate-600">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-[#4c5fd5]" />
              {t.demoBadge}
            </span>
          </div>

          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-3 py-2.5 sm:gap-3 sm:px-6 sm:py-3">
            {/* Logo */}
            <Link
              to="/"
              onClick={() => resetDraft()}
              className="group flex items-center gap-2.5 rounded-2xl focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4c5fd5] sm:gap-3"
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-gradient-to-br from-[#1a2234] via-[#344163] to-[#4c5fd5] text-white shadow-[0_8px_18px_-6px_rgba(76,95,213,0.45)] transition-transform duration-200 group-hover:scale-105 sm:h-10 sm:w-10">
                <Compass className="h-5 w-5" strokeWidth={2.2} />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-base font-extrabold tracking-tight text-[#1a2234] sm:text-lg">
                    MOVEEASE
                  </span>
                  <span className="hidden rounded-full border border-indigo-200/70 bg-indigo-50/75 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#4c5fd5] sm:inline-block">
                    Glass Kiosk
                  </span>
                </div>
                <p className="hidden text-[11px] font-medium text-slate-500 sm:block">
                  {t.brandSubtitle}
                </p>
              </div>
            </Link>

            {/* Right Controls */}
            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
              {!isHome && (
                <button
                  type="button"
                  onClick={handleResetHome}
                  className="glass-btn kiosk-press inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold text-slate-700 sm:text-sm"
                >
                  <Home className="h-4 w-4 text-slate-500" />
                  <span className="hidden sm:inline">{t.home}</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => setShowMyBookings(true)}
                className="glass-btn kiosk-press inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold text-slate-700 hover:text-[#4c5fd5] sm:text-sm"
              >
                <Ticket className="h-4 w-4 text-[#4c5fd5]" />
                <span className="hidden md:inline">{t.myBookings}</span>
                <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-indigo-100/90 px-1.5 text-[11px] font-extrabold text-[#4c5fd5]">
                  {bookings.length}
                </span>
              </button>

              {/* Animated sliding EN / தமிழ் glass pill switcher */}
              <SlidingSwitch
                options={LANG_OPTIONS}
                value={language}
                onChange={(nextLang) => {
                  if (typeof setLanguage === 'function') setLanguage(nextLang);
                }}
                variant="glass"
                size="xs"
                className="rounded-xl"
              />

              <button
                type="button"
                onClick={() => setShowHelp(true)}
                className="glass-btn kiosk-press inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold text-slate-700 sm:text-sm"
              >
                <HelpCircle className="h-4 w-4 text-slate-500" />
                <span className="hidden sm:inline">{t.help}</span>
              </button>

              <Link
                to="/admin"
                className={`kiosk-press inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold sm:text-sm ${
                  isAdmin
                    ? 'bg-gradient-to-br from-[#1a2234] to-[#2e3a54] text-white shadow-[0_6px_16px_-6px_rgba(26,34,52,0.45)]'
                    : 'glass-btn text-slate-700 hover:text-[#1a2234]'
                }`}
              >
                <ShieldCheck className="h-4 w-4" />
                <span className="hidden sm:inline">{t.admin}</span>
              </Link>

              {!isHome && (
                <button
                  type="button"
                  onClick={handleResetHome}
                  title={t.reset}
                  className="kiosk-press inline-flex items-center gap-1 rounded-xl border border-rose-200/80 bg-rose-50/75 px-3 py-2 text-xs font-bold text-rose-700 backdrop-blur-md hover:bg-rose-100/80 sm:text-sm"
                >
                  <RotateCcw className="h-4 w-4" />
                  <span className="hidden lg:inline">{t.reset}</span>
                </button>
              )}
            </div>
          </div>
        </header>
        <StepNavbar />
      </div>

      <HelpModal isOpen={showHelp} onClose={() => setShowHelp(false)} />
      <MyBookingsModal isOpen={showMyBookings} onClose={() => setShowMyBookings(false)} />
    </>
  );
}
