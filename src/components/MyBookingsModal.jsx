import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { X, Search, Ticket, Trash2, Eye, Ban } from 'lucide-react';
import { useBooking } from '../context/BookingContext';
import SlidingSwitch from './SlidingSwitch';

const SVC_OPTIONS = [
  { value: 'All', label: 'All' },
  { value: 'Bus', label: 'Bus' },
  { value: 'Train', label: 'Train' },
  { value: 'Parking', label: 'Parking' },
];

export default function MyBookingsModal({ isOpen, onClose }) {
  const { bookings, updateBookingStatus, deleteBooking, updateDraft } = useBooking();
  const [query, setQuery] = useState('');
  const [filterService, setFilterService] = useState('All');
  const navigate = useNavigate();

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

  const filtered = bookings.filter((b) => {
    const matchesService = filterService === 'All' || b.serviceType === filterService;
    const q = query.trim().toLowerCase();
    const matchesQuery =
      !q ||
      b.bookingId.toLowerCase().includes(q) ||
      b.passengerName.toLowerCase().includes(q) ||
      b.route.toLowerCase().includes(q);
    return matchesService && matchesQuery;
  });

  const handleViewTicket = (booking) => {
    updateDraft({ lastConfirmedBooking: booking });
    onClose();
    navigate('/confirmation');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/25 p-4 backdrop-blur-md"
      onClick={onClose}
    >
      <div
        className="glass-panel-strong pop-in flex max-h-[85vh] w-full max-w-3xl flex-col overflow-hidden rounded-[2rem]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-200/60 px-6 py-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-indigo-200/70 bg-indigo-50/80 text-[#4c5fd5]">
              <Ticket className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-xl font-extrabold text-[#1a2234]">My Saved Bookings</h2>
              <p className="text-xs text-slate-500">
                Stored in browser LocalStorage ({bookings.length})
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="glass-btn kiosk-press rounded-xl p-2 text-slate-600"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-3 border-b border-slate-200/60 bg-white/40 px-6 py-3.5">
          <div className="relative min-w-[200px] flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search booking ID, name or route…"
              className="glass-input w-full rounded-xl py-2 pl-9 pr-3 text-sm font-medium focus:border-indigo-300 focus:ring-indigo-500/12"
            />
          </div>
          <SlidingSwitch
            options={SVC_OPTIONS}
            value={filterService}
            onChange={setFilterService}
            variant="iris"
            size="sm"
          />
        </div>

        <div
          key={filterService}
          className="switch-reveal no-scrollbar flex-1 space-y-3 overflow-y-auto overscroll-contain p-4 sm:p-6"
        >
          {filtered.length === 0 ? (
            <div className="glass-subtle rounded-2xl py-12 text-center text-sm text-slate-500">
              No demo bookings match your filter.
            </div>
          ) : (
            filtered.map((b) => (
              <div
                key={b.bookingId}
                className="glass-subtle flex flex-col justify-between gap-4 rounded-2xl p-4 transition-all hover:bg-white/75 sm:flex-row sm:items-center"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-extrabold text-[#1a2234]">
                      {b.bookingId}
                    </span>
                    <span className="rounded-full border border-white/80 bg-white/70 px-2 py-0.5 text-[11px] font-bold text-slate-700">
                      {b.serviceType}
                    </span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                        b.status === 'Confirmed'
                          ? 'bg-emerald-50/90 text-emerald-700'
                          : b.status === 'Cancelled'
                          ? 'bg-rose-50/90 text-rose-700'
                          : 'bg-amber-50/90 text-amber-700'
                      }`}
                    >
                      {b.status}
                    </span>
                  </div>
                  <div className="text-sm font-bold text-[#1a2234]">{b.route}</div>
                  <div className="text-xs text-slate-500">
                    {b.passengerName} • {b.travelDate} • {b.selection} •{' '}
                    <strong className="text-[#1a2234]">₹{b.amount}</strong>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleViewTicket(b)}
                    className="kiosk-press inline-flex items-center gap-1.5 rounded-xl border border-indigo-200/70 bg-indigo-50/80 px-3 py-2 text-xs font-bold text-[#4c5fd5] hover:bg-indigo-100/80"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    View Ticket
                  </button>
                  {b.status !== 'Cancelled' && (
                    <button
                      type="button"
                      onClick={() => updateBookingStatus(b.bookingId, 'Cancelled')}
                      className="kiosk-press inline-flex items-center gap-1.5 rounded-xl border border-amber-200/70 bg-amber-50/80 px-3 py-2 text-xs font-bold text-[#b87c2b] hover:bg-amber-100/80"
                    >
                      <Ban className="h-3.5 w-3.5" />
                      Cancel
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => deleteBooking(b.bookingId)}
                    title="Delete from LocalStorage"
                    className="kiosk-press inline-flex items-center rounded-xl border border-rose-200/70 bg-rose-50/80 p-2 text-rose-600 hover:bg-rose-100/80"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
