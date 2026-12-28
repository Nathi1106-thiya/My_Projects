import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { User, Phone, Mail, Car, ArrowLeft, ArrowRight } from 'lucide-react';
import { useBooking } from '../context/BookingContext';
import BookingSummary from '../components/BookingSummary';
import SearchField from '../components/SearchField';
import GlassDropdown from '../components/GlassDropdown';

const GENDER_OPTIONS = [
  { value: 'Prefer not to say', label: 'Prefer not to say' },
  { value: 'Male', label: 'Male' },
  { value: 'Female', label: 'Female' },
  { value: 'Other', label: 'Other' },
];

export default function PassengerDetails() {
  const { draft, updateDraft } = useBooking();
  const navigate = useNavigate();

  const [form, setForm] = useState(draft.passenger);
  const [errors, setErrors] = useState({});

  if (!draft.serviceType) {
    return (
      <main className="page-enter mx-auto max-w-xl px-4 py-16 text-center">
        <div className="glass-panel rounded-3xl p-10">
          <h2 className="text-xl font-extrabold text-[#1a2234]">No active booking session</h2>
          <p className="mt-2 text-sm text-slate-500">Please start from the kiosk Home screen.</p>
          <button
            type="button"
            onClick={() => navigate('/')}
            className="kiosk-press mt-5 rounded-xl bg-gradient-to-r from-[#4c5fd5] to-[#6374e4] px-5 py-2.5 text-sm font-bold text-white"
          >
            Go Home
          </button>
        </div>
      </main>
    );
  }

  const isParking = draft.serviceType === 'Parking';
  const isTrain = draft.serviceType === 'Train';
  const accent = isParking ? 'sand' : isTrain ? 'sage' : 'iris';
  const focusRing = isParking
    ? 'focus:border-amber-300 focus:ring-amber-500/14'
    : isTrain
    ? 'focus:border-teal-300 focus:ring-teal-500/12'
    : 'focus:border-indigo-300 focus:ring-indigo-500/12';
  const ctaGrad = isParking
    ? 'from-[#b87c2b] to-[#cc8f3c] shadow-[0_12px_28px_-10px_rgba(184,124,43,0.5)]'
    : isTrain
    ? 'from-[#1f8a82] to-[#2ba098] shadow-[0_12px_28px_-10px_rgba(31,138,130,0.5)]'
    : 'from-[#4c5fd5] to-[#6374e4] shadow-[0_12px_28px_-10px_rgba(76,95,213,0.55)]';

  const backRoute =
    draft.serviceType === 'Bus'
      ? '/bus/seats'
      : draft.serviceType === 'Train'
      ? '/train/seats'
      : '/parking';

  const handleSubmit = (e) => {
    e.preventDefault();
    const nextErrors = {};

    if (!form.name.trim() || form.name.trim().length < 3) {
      nextErrors.name = 'Enter a valid full name (at least 3 characters)';
    }
    if (!/^[6-9]\d{9}$/.test(form.phone.trim())) {
      nextErrors.phone = 'Enter a valid 10-digit mobile number';
    }
    if (form.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      nextErrors.email = 'Enter a valid email address';
    }
    if (isParking && !form.vehicleNumber.trim()) {
      nextErrors.vehicleNumber = 'Enter vehicle registration number (e.g. TN 09 AB 1234)';
    }
    if (!isParking && form.age && (Number(form.age) < 1 || Number(form.age) > 120)) {
      nextErrors.age = 'Enter a valid age (1–120)';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    updateDraft({
      passenger: {
        ...form,
        name: form.name.trim(),
        phone: form.phone.trim(),
        email: form.email.trim(),
        vehicleNumber: form.vehicleNumber.trim().toUpperCase(),
      },
    });
    navigate('/payment');
  };

  return (
    <main className="page-enter mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-[#1a2234]">
            {isParking ? 'Driver & Vehicle Details' : 'Passenger Details'}
          </h1>
          <p className="text-sm text-slate-500">
            Required fields for your demo confirmation (stored only in your browser)
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate(backRoute)}
          className="glass-btn kiosk-press inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-bold text-slate-700"
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </button>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <form onSubmit={handleSubmit} className="glass-panel space-y-5 rounded-[2rem] p-6 sm:p-8">
          <div className="grid gap-5 sm:grid-cols-2">
            <SearchField
              label={isParking ? 'Driver Full Name *' : 'Primary Passenger Name *'}
              icon={User}
              error={errors.name}
            >
              <input
                type="text"
                value={form.name}
                onChange={(e) => {
                  setForm({ ...form, name: e.target.value });
                  setErrors({ ...errors, name: undefined });
                }}
                placeholder="e.g. Arun Kumar"
                className={`glass-input w-full rounded-2xl px-4 py-3 text-sm font-semibold ${focusRing}`}
              />
            </SearchField>

            <SearchField label="Mobile Number *" icon={Phone} error={errors.phone}>
              <input
                type="tel"
                maxLength={10}
                value={form.phone}
                onChange={(e) => {
                  setForm({ ...form, phone: e.target.value.replace(/\D/g, '') });
                  setErrors({ ...errors, phone: undefined });
                }}
                placeholder="10-digit number (e.g. 9876543210)"
                className={`glass-input w-full rounded-2xl px-4 py-3 text-sm font-semibold ${focusRing}`}
              />
            </SearchField>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <SearchField label="Email Address (Optional)" icon={Mail} error={errors.email}>
              <input
                type="email"
                value={form.email}
                onChange={(e) => {
                  setForm({ ...form, email: e.target.value });
                  setErrors({ ...errors, email: undefined });
                }}
                placeholder="you@example.com"
                className={`glass-input w-full rounded-2xl px-4 py-3 text-sm font-semibold ${focusRing}`}
              />
            </SearchField>

            {isParking ? (
              <SearchField
                label="Vehicle Registration No. *"
                icon={Car}
                error={errors.vehicleNumber}
              >
                <input
                  type="text"
                  value={form.vehicleNumber}
                  onChange={(e) => {
                    setForm({ ...form, vehicleNumber: e.target.value.toUpperCase() });
                    setErrors({ ...errors, vehicleNumber: undefined });
                  }}
                  placeholder="TN 09 AB 1234"
                  className={`glass-input w-full rounded-2xl px-4 py-3 font-mono text-sm font-bold uppercase ${focusRing}`}
                />
              </SearchField>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                <SearchField label="Age (Optional)" error={errors.age}>
                  <input
                    type="number"
                    min={1}
                    max={120}
                    value={form.age}
                    onChange={(e) => setForm({ ...form, age: e.target.value })}
                    placeholder="25"
                    className={`glass-input w-full rounded-2xl px-4 py-3 text-sm font-semibold ${focusRing}`}
                  />
                </SearchField>
                <SearchField label="Gender">
                  <GlassDropdown
                    value={form.gender}
                    onChange={(val) => setForm({ ...form, gender: val })}
                    options={GENDER_OPTIONS}
                    accent={accent}
                    buttonClassName="py-3"
                  />
                </SearchField>
              </div>
            )}
          </div>

          <SearchField label="Special Notes (Optional)">
            <textarea
              rows={2}
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              placeholder="Any accessibility preference or note for demo booking…"
              className={`glass-input w-full rounded-2xl px-4 py-3 text-sm ${focusRing}`}
            />
          </SearchField>

          <button
            type="submit"
            className={`kiosk-press flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r py-4 text-base font-extrabold text-white hover:brightness-105 ${ctaGrad}`}
          >
            <span>Review & Continue to Demo Payment</span>
            <ArrowRight className="h-5 w-5" />
          </button>
        </form>

        <BookingSummary draft={draft} />
      </div>
    </main>
  );
}
