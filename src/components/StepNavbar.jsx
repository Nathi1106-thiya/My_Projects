import { useLocation } from 'react-router-dom';
import { useBooking } from '../context/BookingContext';
import StepIndicator from './StepIndicator';

const BUS_STEPS = ['Search', 'Select Bus', 'Seats', 'Details', 'Payment', 'Ticket'];
const TRAIN_STEPS = ['Search', 'Select Train', 'Coach & Seats', 'Details', 'Payment', 'Ticket'];
const PARKING_STEPS = ['Slot & Time', 'Vehicle Details', 'Payment', 'Parking Pass'];

export default function StepNavbar() {
  const { pathname } = useLocation();
  const { draft } = useBooking();

  let steps = null;
  let currentStep = 1;
  let accent = 'iris';

  if (pathname === '/bus') {
    steps = BUS_STEPS;
    currentStep = 1;
    accent = 'iris';
  } else if (pathname === '/bus/results') {
    steps = BUS_STEPS;
    currentStep = 2;
    accent = 'iris';
  } else if (pathname === '/bus/seats') {
    steps = BUS_STEPS;
    currentStep = 3;
    accent = 'iris';
  } else if (pathname === '/train') {
    steps = TRAIN_STEPS;
    currentStep = 1;
    accent = 'sage';
  } else if (pathname === '/train/results') {
    steps = TRAIN_STEPS;
    currentStep = 2;
    accent = 'sage';
  } else if (pathname === '/train/seats') {
    steps = TRAIN_STEPS;
    currentStep = 3;
    accent = 'sage';
  } else if (pathname === '/parking') {
    steps = PARKING_STEPS;
    currentStep = 1;
    accent = 'sand';
  } else if (pathname === '/passenger-details' && draft.serviceType) {
    if (draft.serviceType === 'Bus') {
      steps = BUS_STEPS;
      currentStep = 4;
      accent = 'iris';
    } else if (draft.serviceType === 'Train') {
      steps = TRAIN_STEPS;
      currentStep = 4;
      accent = 'sage';
    } else {
      steps = PARKING_STEPS;
      currentStep = 2;
      accent = 'sand';
    }
  } else if (pathname === '/payment' && draft.serviceType) {
    if (draft.serviceType === 'Bus') {
      steps = BUS_STEPS;
      currentStep = 5;
      accent = 'iris';
    } else if (draft.serviceType === 'Train') {
      steps = TRAIN_STEPS;
      currentStep = 5;
      accent = 'sage';
    } else {
      steps = PARKING_STEPS;
      currentStep = 3;
      accent = 'sand';
    }
  } else if (pathname === '/confirmation' && draft.lastConfirmedBooking) {
    const svc = draft.lastConfirmedBooking.serviceType;
    if (svc === 'Bus') {
      steps = BUS_STEPS;
      currentStep = 6;
      accent = 'iris';
    } else if (svc === 'Train') {
      steps = TRAIN_STEPS;
      currentStep = 6;
      accent = 'sage';
    } else {
      steps = PARKING_STEPS;
      currentStep = 4;
      accent = 'sand';
    }
  }

  if (!steps) return null;

  return (
    <div className="no-print border-b border-white/80 bg-white/55 shadow-[0_6px_18px_-14px_rgba(26,34,52,0.14)] backdrop-blur-xl">
      <div className="mx-auto max-w-7xl px-3 py-1 sm:px-6">
        <StepIndicator steps={steps} currentStep={currentStep} accent={accent} />
      </div>
    </div>
  );
}
