import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Timer, RotateCcw } from 'lucide-react';
import { useBooking } from '../context/BookingContext';

const IDLE_LIMIT_SECONDS = 120;
const WARNING_THRESHOLD = 20;

export default function InactivityTimer() {
  const location = useLocation();
  const navigate = useNavigate();
  const { resetDraft } = useBooking();
  const [secondsLeft, setSecondsLeft] = useState(IDLE_LIMIT_SECONDS);

  const isDisabled = location.pathname === '/' || location.pathname.startsWith('/admin');

  useEffect(() => {
    if (isDisabled) {
      setSecondsLeft(IDLE_LIMIT_SECONDS);
      return undefined;
    }

    const resetTimer = () => setSecondsLeft(IDLE_LIMIT_SECONDS);
    const events = ['mousemove', 'mousedown', 'keydown', 'touchstart', 'scroll'];
    events.forEach((ev) => window.addEventListener(ev, resetTimer, { passive: true }));

    const interval = setInterval(() => {
      setSecondsLeft((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);

    return () => {
      clearInterval(interval);
      events.forEach((ev) => window.removeEventListener(ev, resetTimer));
    };
  }, [isDisabled]);

  // Perform navigation/state reset safely in an effect (never inside state updater)
  useEffect(() => {
    if (!isDisabled && secondsLeft === 0) {
      resetDraft();
      navigate('/');
      setSecondsLeft(IDLE_LIMIT_SECONDS);
    }
  }, [isDisabled, secondsLeft, resetDraft, navigate]);

  if (isDisabled || secondsLeft === 0 || secondsLeft > WARNING_THRESHOLD) return null;

  return (
    <div className="no-print glass-panel-strong pop-in fixed bottom-4 left-4 right-4 z-50 rounded-2xl border-amber-200/90 p-4 sm:bottom-5 sm:left-auto sm:right-5 sm:w-80">
      <div className="flex items-start gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-amber-200/70 bg-amber-50/90 text-[#b87c2b]">
          <Timer className="h-5 w-5" />
        </div>
        <div className="flex-1">
          <h4 className="text-sm font-extrabold text-[#1a2234]">Still there?</h4>
          <p className="mt-0.5 text-xs text-slate-600">
            This public kiosk resets to Home in{' '}
            <strong className="text-[#b87c2b]">{secondsLeft}s</strong>.
          </p>
          <div className="mt-3 flex gap-2">
            <button
              type="button"
              onClick={() => setSecondsLeft(IDLE_LIMIT_SECONDS)}
              className="kiosk-press flex-1 rounded-xl bg-gradient-to-r from-[#4c5fd5] to-[#6374e4] py-1.5 text-xs font-bold text-white"
            >
              I&apos;m still here
            </button>
            <button
              type="button"
              onClick={() => {
                resetDraft();
                navigate('/');
              }}
              className="glass-btn kiosk-press inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-semibold text-slate-600"
            >
              <RotateCcw className="h-3 w-3" />
              Reset
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
