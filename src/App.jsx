import { lazy, Suspense, useLayoutEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { BookingProvider, useBooking } from './context/BookingContext';
import Header from './components/Header';
import InactivityTimer from './components/InactivityTimer';
import Home from './pages/Home';

// Lazy-load secondary routes so initial load stays ultra-fast
const BusSearch = lazy(() => import('./pages/BusSearch'));
const BusResults = lazy(() => import('./pages/BusResults'));
const SeatSelection = lazy(() => import('./pages/SeatSelection'));
const TrainSearch = lazy(() => import('./pages/TrainSearch'));
const TrainResults = lazy(() => import('./pages/TrainResults'));
const TrainSeatSelection = lazy(() => import('./pages/TrainSeatSelection'));
const ParkingSearch = lazy(() => import('./pages/ParkingSearch'));
const PassengerDetails = lazy(() => import('./pages/PassengerDetails'));
const PaymentDemo = lazy(() => import('./pages/PaymentDemo'));
const Confirmation = lazy(() => import('./pages/Confirmation'));
const AdminDashboard = lazy(() => import('./pages/AdminDashboard'));

function AmbientGlassCanvas() {
  return (
    <div
      aria-hidden="true"
      className="no-print pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-gradient-to-br from-[#f4f6fb] via-[#f7f8fb] to-[#eff4f5]"
    >
      {/* Subtle porcelain-iris mist */}
      <div className="animate-float-slow absolute -left-32 -top-28 h-[32rem] w-[32rem] rounded-full bg-indigo-200/40 blur-[100px]" />
      {/* Calm seafoam-sage glow */}
      <div className="animate-float-slower absolute -right-28 top-1/4 h-[30rem] w-[30rem] rounded-full bg-teal-200/32 blur-[110px]" />
      {/* Soft warm champagne highlight */}
      <div className="animate-float-slow absolute -bottom-32 left-1/3 h-[28rem] w-[28rem] rounded-full bg-amber-100/50 blur-[105px]" />
      {/* Delicate pearl-rose tint */}
      <div className="animate-float-slower absolute bottom-10 right-1/4 h-[22rem] w-[22rem] rounded-full bg-rose-100/30 blur-[95px]" />
      {/* Ultra-fine dot matrix texture for tactile depth */}
      <div className="absolute inset-0 bg-[radial-gradient(#94a3b8_0.65px,transparent_0.65px)] opacity-[0.14] [background-size:24px_24px]" />
    </div>
  );
}

function RouteLoader() {
  return (
    <div className="flex min-h-[45vh] items-center justify-center">
      <div className="glass-panel flex flex-col items-center gap-3 rounded-3xl px-8 py-6">
        <div className="h-8 w-8 animate-spin rounded-full border-[3px] border-indigo-100 border-t-[#4c5fd5]" />
        <span className="text-xs font-bold tracking-wide text-slate-500">Loading view…</span>
      </div>
    </div>
  );
}

function Footer() {
  const { t } = useBooking();
  return (
    <footer className="no-print mt-12 border-t border-white/75 bg-white/45 py-4 text-center text-xs font-medium text-slate-500 backdrop-blur-md">
      <div className="mx-auto max-w-7xl px-4">{t.footerNote}</div>
    </footer>
  );
}

function ScrollToTop() {
  const { pathname } = useLocation();

  useLayoutEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}

export default function App() {
  return (
    <BookingProvider>
      <BrowserRouter>
        <ScrollToTop />
        <div className="relative flex min-h-screen flex-col">
          <AmbientGlassCanvas />
          <Header />
          <div className="flex-1">
            <Suspense fallback={<RouteLoader />}>
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/bus" element={<BusSearch />} />
                <Route path="/bus/results" element={<BusResults />} />
                <Route path="/bus/seats" element={<SeatSelection />} />
                <Route path="/train" element={<TrainSearch />} />
                <Route path="/train/results" element={<TrainResults />} />
                <Route path="/train/seats" element={<TrainSeatSelection />} />
                <Route path="/parking" element={<ParkingSearch />} />
                <Route path="/passenger-details" element={<PassengerDetails />} />
                <Route path="/payment" element={<PaymentDemo />} />
                <Route path="/confirmation" element={<Confirmation />} />
                <Route path="/admin" element={<AdminDashboard />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </Suspense>
          </div>
          <Footer />
          <InactivityTimer />
        </div>
      </BrowserRouter>
    </BookingProvider>
  );
}
