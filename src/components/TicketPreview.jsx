import { Bus, TrainFront, ParkingSquare } from 'lucide-react';

export default function TicketPreview({ booking }) {
  if (!booking) return null;

  const isBus = booking.serviceType === 'Bus';
  const isTrain = booking.serviceType === 'Train';
  const isParking = booking.serviceType === 'Parking';
  const Icon = isBus ? Bus : isTrain ? TrainFront : ParkingSquare;
  const issuedAt = new Date(booking.createdAt).toLocaleString();
  const title = isBus
    ? 'CHENNAI BUS TICKET'
    : isTrain
    ? 'CHENNAI TRAIN TICKET'
    : 'PARKING RECEIPT';

  return (
    <article
      id="printable-ticket"
      className="thermal-ticket mx-auto w-full max-w-sm border border-dashed border-slate-400 bg-white px-6 py-6 font-mono text-sm text-slate-900 shadow-[0_12px_36px_-18px_rgba(26,34,52,0.3)]"
    >
      <header className="text-center">
        <div className="mx-auto flex h-9 w-9 items-center justify-center rounded-full border border-slate-700">
          <Icon className="h-5 w-5" />
        </div>
        <p className="mt-2 text-xs font-bold tracking-[0.2em]">MOVEEASE • CHENNAI</p>
        <h2 className="mt-1 text-lg font-black tracking-wide">{title}</h2>
        <p className="mt-1 text-xs font-bold">{booking.title}</p>
      </header>

      <div className="ticket-dash my-4 border-t border-dashed border-slate-500" />

      <section className="space-y-2 text-xs">
        <div className="flex justify-between gap-3">
          <span>TICKET NO</span>
          <strong className="text-right">{booking.bookingId}</strong>
        </div>
        {!isParking && (
          <div className="flex justify-between gap-3">
            <span>TRAVEL DATE</span>
            <strong className="text-right">{booking.travelDate}</strong>
          </div>
        )}
        {isParking && (
          <div className="flex justify-between gap-3">
            <span>PARKING DATE</span>
            <strong className="text-right">{booking.travelDate}</strong>
          </div>
        )}
        {isParking && (
          <div className="flex justify-between gap-3">
            <span>VEHICLE</span>
            <strong className="text-right">{booking.vehicleNumber || 'N/A'}</strong>
          </div>
        )}
      </section>

      <div className="ticket-dash my-4 border-t border-dashed border-slate-500" />

      <section className="space-y-2 text-center">
        <p className="text-[10px] font-bold uppercase tracking-widest">
          {isParking ? 'Parking Location' : 'From  →  To'}
        </p>
        <p className="text-base font-black leading-snug">{booking.route}</p>
        <p className="text-xs font-semibold">{booking.subtitle}</p>
      </section>

      <div className="ticket-dash my-4 border-t border-dashed border-slate-500" />

      <section className="space-y-2 text-xs">
        <div className="flex justify-between gap-3">
          <span>{isParking ? 'DRIVER' : 'PASSENGER'}</span>
          <strong className="text-right">{booking.passengerName}</strong>
        </div>
        <div className="flex justify-between gap-3">
          <span>{isParking ? 'SLOT / VEHICLE' : 'SEAT / CLASS'}</span>
          <strong className="max-w-[65%] text-right">{booking.selection}</strong>
        </div>
        {booking.phone && (
          <div className="flex justify-between gap-3">
            <span>CONTACT</span>
            <strong className="text-right">{booking.phone}</strong>
          </div>
        )}
        <div className="flex justify-between gap-3">
          <span>STATUS</span>
          <strong className="text-right">{booking.status.toUpperCase()}</strong>
        </div>
      </section>

      <div className="ticket-dash my-4 border-t border-dashed border-slate-500" />

      <section className="space-y-2 text-xs">
        <div className="flex justify-between gap-3">
          <span>{isParking ? 'PARKING CHARGES' : 'TICKET FARE'}</span>
          <strong>₹{booking.baseAmount}</strong>
        </div>
        <div className="flex justify-between gap-3">
          <span>SERVICE FEE</span>
          <strong>₹{booking.serviceFee}</strong>
        </div>
        <div className="flex justify-between gap-3 border-t border-slate-500 pt-2 text-sm font-black">
          <span>TOTAL</span>
          <strong>₹{booking.amount}</strong>
        </div>
      </section>

      <footer className="mt-4 text-center text-[10px] leading-relaxed">
        <p>PAYMENT REF: {booking.paymentRef}</p>
        <p>ISSUED: {issuedAt}</p>
        <div className="ticket-dash my-3 border-t border-dashed border-slate-500" />
        <p className="font-bold">DEMO PROTOTYPE — NOT VALID FOR TRAVEL OR PARKING</p>
        <p>Thank you • MoveEase Chennai Kiosk</p>
      </footer>
    </article>
  );
}
