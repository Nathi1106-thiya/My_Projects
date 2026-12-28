import { useNavigate } from 'react-router-dom';
import { CheckCircle2, Printer, Download, Home, PlusCircle } from 'lucide-react';
import { useBooking } from '../context/BookingContext';
import TicketPreview from '../components/TicketPreview';

export default function Confirmation() {
  const { draft, resetDraft, t } = useBooking();
  const navigate = useNavigate();
  const booking = draft.lastConfirmedBooking;

  if (!booking) {
    return (
      <main className="page-enter mx-auto max-w-xl px-4 py-16 text-center">
        <div className="glass-panel rounded-3xl p-10">
          <h2 className="text-xl font-extrabold text-[#1a2234]">No demo confirmation found</h2>
          <p className="mt-2 text-sm text-slate-500">
            Complete a booking flow or open a saved booking from &ldquo;My Bookings&rdquo;.
          </p>
          <button
            type="button"
            onClick={() => navigate('/')}
            className="kiosk-press mt-5 rounded-xl bg-gradient-to-r from-[#4c5fd5] to-[#6374e4] px-5 py-2.5 text-sm font-bold text-white"
          >
            Back to Home
          </button>
        </div>
      </main>
    );
  }

  const handleDownload = () => {
    const content = [
      '============================================',
      'MOVEEASE - SMART MOBILITY KIOSK (DEMO)',
      'PROTOTYPE DOCUMENT - NOT VALID FOR TRAVEL',
      '============================================',
      `Booking ID     : ${booking.bookingId}`,
      `Service        : ${booking.serviceType}`,
      `Status         : ${booking.status}`,
      `Title          : ${booking.title}`,
      `Route/Location : ${booking.route}`,
      `Details        : ${booking.subtitle}`,
      `Selection      : ${booking.selection}`,
      `Travel Date    : ${booking.travelDate}`,
      `Name           : ${booking.passengerName}`,
      `Contact        : ${booking.phone}`,
      booking.email ? `Email          : ${booking.email}` : null,
      booking.vehicleNumber ? `Vehicle No.    : ${booking.vehicleNumber}` : null,
      `Payment Method : ${booking.paymentMethod}`,
      `Payment Ref    : ${booking.paymentRef}`,
      `Base Fare      : INR ${booking.baseAmount}`,
      `Service Fee    : INR ${booking.serviceFee}`,
      `Total Amount   : INR ${booking.amount}`,
      `Issued At      : ${new Date(booking.createdAt).toLocaleString()}`,
      '============================================',
    ]
      .filter(Boolean)
      .join('\n');

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${booking.bookingId}-demo-ticket.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleNewBooking = () => {
    resetDraft();
    navigate('/');
  };

  return (
    <main className="page-enter mx-auto max-w-4xl px-4 py-6 sm:px-6 sm:py-8">
      <div className="no-print mb-6 text-center">
        <div className="pop-in mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-emerald-200/80 bg-emerald-50/90 text-emerald-600 shadow-sm backdrop-blur-md">
          <CheckCircle2 className="h-9 w-9" />
        </div>
        <h1 className="mt-4 text-3xl font-extrabold text-[#1a2234]">
          Demo Booking {booking.status}!
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Your reference <strong className="font-mono text-[#1a2234]">{booking.bookingId}</strong>{' '}
          has been saved to browser LocalStorage.
        </p>
      </div>

      <TicketPreview booking={booking} />

      <div className="no-print mt-8 flex flex-wrap items-center justify-center gap-3">
        <p className="w-full text-center text-sm font-semibold text-slate-600">
          Print your {booking.serviceType === 'Parking' ? 'parking receipt' : 'ticket'} to take a physical copy from the kiosk printer.
        </p>
        <button
          type="button"
          onClick={() => window.print()}
          className="kiosk-press inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-[#1a2234] to-[#2e3a54] px-6 py-3.5 text-sm font-extrabold text-white shadow-sm hover:brightness-110"
        >
          <Printer className="h-4 w-4" />
          Print &amp; Collect
        </button>

        <button
          type="button"
          onClick={handleDownload}
          className="glass-btn kiosk-press inline-flex items-center gap-2 rounded-2xl px-6 py-3.5 text-sm font-extrabold text-[#1a2234]"
        >
          <Download className="h-4 w-4 text-[#4c5fd5]" />
          {t.downloadTicket}
        </button>

        <button
          type="button"
          onClick={handleNewBooking}
          className="kiosk-press inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-[#4c5fd5] to-[#6374e4] px-6 py-3.5 text-sm font-extrabold text-white shadow-[0_8px_20px_-8px_rgba(76,95,213,0.5)] hover:brightness-105"
        >
          <PlusCircle className="h-4 w-4" />
          {t.newBooking}
        </button>

        <button
          type="button"
          onClick={handleNewBooking}
          className="glass-btn kiosk-press inline-flex items-center gap-2 rounded-2xl px-5 py-3.5 text-sm font-bold text-slate-600"
        >
          <Home className="h-4 w-4" />
          {t.home}
        </button>
      </div>
    </main>
  );
}
