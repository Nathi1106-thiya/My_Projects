import { Bus, TrainFront, ParkingSquare, ShieldAlert } from 'lucide-react';

export default function BookingSummary({ draft, showPassenger = false }) {
  if (!draft?.serviceType) return null;

  const isBus = draft.serviceType === 'Bus';
  const isTrain = draft.serviceType === 'Train';
  const Icon = isBus ? Bus : isTrain ? TrainFront : ParkingSquare;
  const accent = isBus
    ? 'border border-indigo-200/70 bg-indigo-50/80 text-[#4c5fd5]'
    : isTrain
    ? 'border border-teal-200/70 bg-teal-50/80 text-[#1f8a82]'
    : 'border border-amber-200/70 bg-amber-50/80 text-[#b87c2b]';
  const totalColor = isBus ? 'text-[#4c5fd5]' : isTrain ? 'text-[#1f8a82]' : 'text-[#b87c2b]';

  const base = draft.pricing?.baseAmount || 0;
  const fee = draft.pricing?.serviceFee || 0;
  const total = draft.pricing?.total || 0;

  return (
    <div
      style={{ top: 'calc(var(--header-height) + 16px)' }}
      className="glass-panel-strong sticky rounded-[2rem] p-5 sm:p-6"
    >
      <div className="flex items-center gap-3 border-b border-slate-200/60 pb-4">
        <div className={`flex h-11 w-11 items-center justify-center rounded-2xl ${accent}`}>
          <Icon className="h-5 w-5" />
        </div>
        <div>
          <h3 className="text-base font-extrabold text-[#1a2234]">Booking Summary</h3>
          <p className="text-xs font-semibold text-slate-500">{draft.serviceType} Demo Service</p>
        </div>
      </div>

      <div className="mt-4 space-y-3 text-sm">
        {isBus && draft.selectedBus && (
          <>
            <Row label="Operator" value={draft.selectedBus.operator} />
            <Row label="Route" value={`${draft.selectedBus.from} → ${draft.selectedBus.to}`} />
            <Row label="Date" value={draft.busSearch.date} />
            <Row
              label="Time"
              value={`${draft.selectedBus.departure} – ${draft.selectedBus.arrival}`}
            />
            <Row
              label="Seats"
              value={draft.selectedSeats.length > 0 ? draft.selectedSeats.join(', ') : 'None'}
            />
          </>
        )}

        {isTrain && draft.selectedTrain && (
          <>
            <Row
              label="Train"
              value={`${draft.selectedTrain.trainNumber} • ${draft.selectedTrain.trainName}`}
            />
            <Row label="Route" value={`${draft.selectedTrain.from} → ${draft.selectedTrain.to}`} />
            <Row label="Date" value={draft.trainSearch.date} />
            <Row
              label="Class"
              value={
                draft.selectedTrainClass
                  ? `${draft.selectedTrainClass.code} (${draft.selectedTrainClass.label})`
                  : '-'
              }
            />
            {draft.selectedTrainCoach && draft.selectedTrainSeats?.length > 0 && (
              <Row
                label="Coach & Seats"
                value={`${draft.selectedTrainCoach} • ${draft.selectedTrainSeats.join(', ')}`}
              />
            )}
            <Row label="Passengers" value={String(draft.trainSearch.passengers)} />
          </>
        )}

        {!isBus && !isTrain && draft.selectedSlot && (
          <>
            <Row
              label="Location"
              value={draft.selectedSlot.locationName || draft.selectedSlot.locationId}
            />
            <Row label="Vehicle" value={draft.selectedSlot.vehicleType} />
            <Row label="Slot" value={draft.selectedSlot.slotId} />
            <Row label="Date" value={draft.parkingSearch.date} />
            <Row label="Window" value={draft.parkingSearch.timeWindow} />
            <Row label="Duration" value={`${draft.parkingSearch.durationHours} Hour(s)`} />
          </>
        )}

        {showPassenger && draft.passenger?.name && (
          <div className="space-y-2 border-t border-slate-200/60 pt-3">
            <Row label="Name" value={draft.passenger.name} />
            <Row label="Phone" value={draft.passenger.phone} />
            {draft.passenger.vehicleNumber && (
              <Row label="Vehicle No." value={draft.passenger.vehicleNumber} />
            )}
          </div>
        )}
      </div>

      <div className="mt-5 space-y-2 border-t border-dashed border-slate-200/80 pt-4 text-sm">
        <div className="flex justify-between text-slate-600">
          <span>Base Demo Fare</span>
          <span className="font-semibold text-[#1a2234]">₹{base}</span>
        </div>
        <div className="flex justify-between text-slate-600">
          <span>Convenience Fee (Demo)</span>
          <span className="font-semibold text-[#1a2234]">₹{fee}</span>
        </div>
        <div className="flex items-center justify-between border-t border-slate-200/70 pt-3 text-base">
          <span className="font-bold text-[#1a2234]">Total Demo Amount</span>
          <span className={`text-xl font-extrabold ${totalColor}`}>₹{total}</span>
        </div>
      </div>

      <div className="mt-4 flex items-start gap-2 rounded-2xl border border-amber-200/70 bg-amber-50/75 p-3 text-xs text-amber-800 backdrop-blur-sm">
        <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#b87c2b]" />
        <p>Sample pricing for prototype demonstration only. No real payment will be charged.</p>
      </div>
    </div>
  );
}

function Row({ label, value }) {
  return (
    <div className="flex items-start justify-between gap-3">
      <span className="text-slate-500">{label}</span>
      <span className="text-right font-semibold text-[#1a2234]">{value}</span>
    </div>
  );
}
