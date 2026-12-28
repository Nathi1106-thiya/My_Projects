import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Smartphone,
  CreditCard,
  Banknote,
  ShieldCheck,
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  XCircle,
  Loader2,
} from 'lucide-react';
import { useBooking } from '../context/BookingContext';
import BookingSummary from '../components/BookingSummary';
import SlidingSwitch from '../components/SlidingSwitch';

const PAYMENT_METHODS = [
  {
    id: 'UPI (Demo)',
    shortLabel: 'UPI',
    label: 'UPI Instant Pay (Demo)',
    desc: 'Simulated GPay / PhonePe / Paytm flow',
    icon: Smartphone,
  },
  {
    id: 'Card (Demo)',
    shortLabel: 'Card',
    label: 'Debit / Credit Card (Demo)',
    desc: 'Simulated card authorization (do not enter real card info)',
    icon: CreditCard,
  },
  {
    id: 'Kiosk Cash (Demo)',
    shortLabel: 'Cash',
    label: 'Pay Cash at Counter (Demo)',
    desc: 'Creates a Pending demo booking reference',
    icon: Banknote,
  },
];

const PAYMENT_SWITCH_OPTIONS = PAYMENT_METHODS.map((m) => ({
  value: m.id,
  label: m.shortLabel,
  icon: m.icon,
}));

export default function PaymentDemo() {
  const { draft, completeBooking } = useBooking();
  const navigate = useNavigate();

  const [selectedMethod, setSelectedMethod] = useState(PAYMENT_METHODS[0].id);
  const [processing, setProcessing] = useState(false);
  const [failedMessage, setFailedMessage] = useState('');

  if (!draft.serviceType || !draft.passenger?.name) {
    return (
      <main className="page-enter mx-auto max-w-xl px-4 py-16 text-center">
        <div className="glass-panel rounded-3xl p-10">
          <h2 className="text-xl font-extrabold text-[#1a2234]">Incomplete booking details</h2>
          <p className="mt-2 text-sm text-slate-500">Please complete passenger details first.</p>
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

  const activeMeta =
    PAYMENT_METHODS.find((m) => m.id === selectedMethod) || PAYMENT_METHODS[0];
  const ActiveIcon = activeMeta.icon;

  const runSimulation = (outcome) => {
    setFailedMessage('');
    setProcessing(true);

    setTimeout(() => {
      setProcessing(false);
      if (outcome === 'fail') {
        setFailedMessage(
          'Simulated payment failure triggered. No booking was created and no real money was deducted. You can retry with Success.'
        );
        return;
      }

      const status = selectedMethod === 'Kiosk Cash (Demo)' ? 'Pending' : 'Confirmed';
      completeBooking({ paymentMethod: selectedMethod, status });
      navigate('/confirmation');
    }, 850);
  };

  return (
    <main className="page-enter mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-[#1a2234]">Review & Simulated Payment</h1>
          <p className="text-sm text-slate-500">
            Test both success and failure states safely — zero real payment processing
          </p>
        </div>
        <button
          type="button"
          disabled={processing}
          onClick={() => navigate('/passenger-details')}
          className="glass-btn kiosk-press inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-bold text-slate-700"
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </button>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <div className="glass-panel space-y-5 rounded-[2rem] p-6 sm:p-8">
          <div className="flex items-start gap-3 rounded-2xl border border-amber-200/80 bg-amber-50/75 p-4 text-sm text-amber-900">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#b87c2b]" />
            <div>
              <strong className="font-extrabold">Frontend Prototype Notice:</strong> Never enter real
              card numbers, CVV, or UPI PINs here. Real payment gateways require secure backend
              integration.
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-base font-extrabold text-[#1a2234]">
                Choose a simulated payment method
              </h2>
              <SlidingSwitch
                options={PAYMENT_SWITCH_OPTIONS}
                value={selectedMethod}
                onChange={setSelectedMethod}
                variant="iris"
                size="sm"
              />
            </div>

            {/* Active Method Animated Glass Card */}
            <div
              key={selectedMethod}
              className="switch-reveal flex items-center gap-4 rounded-2xl border border-indigo-200/80 bg-indigo-50/60 p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.9)]"
            >
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#4c5fd5] to-[#6374e4] text-white shadow-sm">
                <ActiveIcon className="h-6 w-6" />
              </div>
              <div className="flex-1">
                <div className="text-sm font-extrabold text-[#1a2234]">{activeMeta.label}</div>
                <div className="text-xs text-slate-600">{activeMeta.desc}</div>
              </div>
              <span className="rounded-full border border-indigo-200/70 bg-white/80 px-2.5 py-0.5 text-[11px] font-bold text-[#4c5fd5]">
                Selected
              </span>
            </div>

            {/* Quick clickable cards */}
            <div className="grid gap-2.5 sm:grid-cols-3">
              {PAYMENT_METHODS.map((method) => {
                const Icon = method.icon;
                const active = selectedMethod === method.id;
                return (
                  <button
                    key={method.id}
                    type="button"
                    onClick={() => setSelectedMethod(method.id)}
                    className={`kiosk-press flex flex-col items-start gap-2 rounded-2xl border p-3.5 text-left transition-all ${
                      active
                        ? 'border-indigo-300/90 bg-white/85 shadow-sm'
                        : 'glass-subtle hover:bg-white/70'
                    }`}
                  >
                    <Icon className={`h-4 w-4 ${active ? 'text-[#4c5fd5]' : 'text-slate-400'}`} />
                    <span className="text-xs font-bold text-[#1a2234]">{method.shortLabel} Pay</span>
                  </button>
                );
              })}
            </div>
          </div>

          {failedMessage && (
            <div className="pop-in flex items-start gap-3 rounded-2xl border border-rose-200/80 bg-rose-50/80 p-4 text-sm text-rose-800">
              <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
              <div>
                <div className="font-extrabold">Demo Payment Failed</div>
                <p className="mt-0.5 text-xs">{failedMessage}</p>
              </div>
            </div>
          )}

          <div className="grid gap-3 pt-2 sm:grid-cols-2">
            <button
              type="button"
              disabled={processing}
              onClick={() => runSimulation('success')}
              className="kiosk-press flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 py-4 text-base font-extrabold text-white shadow-[0_10px_24px_-8px_rgba(5,150,105,0.45)] hover:brightness-105 disabled:opacity-60"
            >
              {processing ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : (
                <CheckCircle2 className="h-5 w-5" />
              )}
              Simulate Success (₹{draft.pricing.total})
            </button>

            <button
              type="button"
              disabled={processing}
              onClick={() => runSimulation('fail')}
              className="kiosk-press flex items-center justify-center gap-2 rounded-2xl border border-rose-200/90 bg-rose-50/75 py-4 text-base font-bold text-rose-700 backdrop-blur-md hover:bg-rose-100/80 disabled:opacity-60"
            >
              <XCircle className="h-5 w-5" />
              Simulate Failure
            </button>
          </div>

          <div className="flex items-center justify-center gap-2 text-xs text-slate-400">
            <ShieldCheck className="h-4 w-4" />
            <span>Demo booking will be saved instantly to browser LocalStorage</span>
          </div>
        </div>

        <BookingSummary draft={draft} showPassenger />
      </div>
    </main>
  );
}
