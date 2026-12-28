import { useEffect } from 'react';
import { X, Bus, TrainFront, ParkingSquare, ShieldAlert, Database } from 'lucide-react';

export default function HelpModal({ isOpen, onClose }) {
  useEffect(() => {
    if (!isOpen) return undefined;
    const prevOverflow = document.body.style.overflow;
    const prevPaddingRight = document.body.style.paddingRight;
    const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;

    document.body.style.overflow = 'hidden';
    if (scrollbarWidth > 0) {
      document.body.style.paddingRight = `${scrollbarWidth}px`;
    }

    const handleEsc = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleEsc);

    return () => {
      document.body.style.overflow = prevOverflow;
      document.body.style.paddingRight = prevPaddingRight;
      document.removeEventListener('keydown', handleEsc);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden bg-slate-900/25 p-3 backdrop-blur-md sm:p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="help-modal-title"
        className="glass-panel-strong pop-in flex max-h-[82vh] w-full max-w-md flex-col overflow-hidden rounded-[2rem]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex shrink-0 items-start justify-between gap-4 border-b border-slate-200/60 px-5 py-4 sm:px-6">
          <div>
            <h2 id="help-modal-title" className="text-lg font-extrabold text-[#1a2234] sm:text-xl">
              How to use MoveEase
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">Quick self-service kiosk guide</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close help"
            className="glass-btn kiosk-press rounded-xl p-2 text-slate-600"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="no-scrollbar flex-1 space-y-2.5 overflow-y-auto overscroll-contain px-5 py-4 sm:px-6">
          <div className="flex gap-3 rounded-2xl border border-indigo-200/60 bg-indigo-50/65 p-3.5">
            <Bus className="mt-0.5 h-5 w-5 shrink-0 text-[#4c5fd5]" />
            <div className="text-xs leading-relaxed text-slate-700 sm:text-sm">
              <strong className="text-[#1a2234]">Bus (MTC):</strong> Search any of 115+ Chennai
              areas, pick a bus, tap seats on the live seat map, and simulate payment.
            </div>
          </div>

          <div className="flex gap-3 rounded-2xl border border-teal-200/60 bg-teal-50/65 p-3.5">
            <TrainFront className="mt-0.5 h-5 w-5 shrink-0 text-[#1f8a82]" />
            <div className="text-xs leading-relaxed text-slate-700 sm:text-sm">
              <strong className="text-[#1a2234]">Metro & Rail:</strong> Choose stations across 80+
              Chennai CMRL, EMU & MRTS stops, select a class & coach seats, and confirm.
            </div>
          </div>

          <div className="flex gap-3 rounded-2xl border border-amber-200/60 bg-amber-50/65 p-3.5">
            <ParkingSquare className="mt-0.5 h-5 w-5 shrink-0 text-[#b87c2b]" />
            <div className="text-xs leading-relaxed text-slate-700 sm:text-sm">
              <strong className="text-[#1a2234]">Parking Pass:</strong> Pick a Chennai hub, vehicle
              type, duration, and tap an available green slot to generate your pass.
            </div>
          </div>

          <div className="glass-subtle flex gap-3 rounded-2xl p-3.5">
            <Database className="mt-0.5 h-5 w-5 shrink-0 text-[#1a2234]" />
            <div className="text-xs leading-relaxed text-slate-600">
              <strong className="text-[#1a2234]">Admin Console:</strong> Login with{' '}
              <code className="rounded bg-white/80 px-1.5 py-0.5 font-mono text-[#1a2234]">admin</code>{' '}
              /{' '}
              <code className="rounded bg-white/80 px-1.5 py-0.5 font-mono text-[#1a2234]">
                moveease123
              </code>{' '}
              to manage schedules, slots, and reports.
            </div>
          </div>

          <div className="flex gap-2 rounded-xl border border-amber-200/70 bg-amber-50/80 px-3 py-2.5 text-xs font-medium text-amber-800">
            <ShieldAlert className="h-4 w-4 shrink-0 text-[#b87c2b]" />
            <span>Demo prototype only: tickets and codes are not valid travel documents.</span>
          </div>
        </div>

        <div className="shrink-0 border-t border-slate-200/60 px-5 py-3.5 sm:px-6">
          <button
            type="button"
            onClick={onClose}
            className="kiosk-press w-full rounded-2xl bg-gradient-to-r from-[#1a2234] to-[#2e3a54] py-3 text-sm font-bold text-white shadow-sm hover:brightness-110"
          >
            Got it, let&apos;s continue
          </button>
        </div>
      </div>
    </div>
  );
}
