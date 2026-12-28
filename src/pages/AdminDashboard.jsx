import { useMemo, useState } from 'react';
import {
  LayoutDashboard,
  ClipboardList,
  Bus,
  TrainFront,
  ParkingSquare,
  LogOut,
  Trash2,
  Plus,
  RotateCcw,
  ShieldCheck,
  Search,
  IndianRupee,
  TicketCheck,
  Lock,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
} from 'recharts';
import { useBooking } from '../context/BookingContext';
import { BUS_CITIES } from '../data/buses';
import { TRAIN_STATIONS } from '../data/trains';
import { PARKING_LOCATIONS, VEHICLE_TYPES } from '../data/parking';
import { BASELINE_MONTHLY_ACTIVITY } from '../data/sampleBookings';
import SlidingSwitch from '../components/SlidingSwitch';
import GlassDropdown from '../components/GlassDropdown';

const SERVICE_COLORS = { Bus: '#4c5fd5', Train: '#1f8a82', Parking: '#b87c2b' };
const STATUS_COLORS = { Confirmed: '#10b981', Pending: '#d97706', Cancelled: '#e11d48' };

const TABS = [
  { value: 'overview', label: 'Overview & Reports', icon: LayoutDashboard },
  { value: 'bookings', label: 'Bookings', icon: ClipboardList },
  { value: 'buses', label: 'Bus Schedules', icon: Bus },
  { value: 'trains', label: 'Train Schedules', icon: TrainFront },
  { value: 'parking', label: 'Parking Slots', icon: ParkingSquare },
];

const SERVICE_FILTER_OPTIONS = [
  { value: 'All', label: 'All Services' },
  { value: 'Bus', label: 'Bus' },
  { value: 'Train', label: 'Train' },
  { value: 'Parking', label: 'Parking' },
];

const STATUS_FILTER_OPTIONS = [
  { value: 'All', label: 'All Statuses' },
  { value: 'Confirmed', label: 'Confirmed' },
  { value: 'Pending', label: 'Pending' },
  { value: 'Cancelled', label: 'Cancelled' },
];

const BOOKING_STATUS_OPTIONS = [
  { value: 'Confirmed', label: 'Confirmed' },
  { value: 'Pending', label: 'Pending' },
  { value: 'Cancelled', label: 'Cancelled' },
];

const GLASS_TOOLTIP_STYLE = {
  backgroundColor: 'rgba(255,255,255,0.88)',
  backdropFilter: 'blur(12px)',
  border: '1px solid rgba(255,255,255,0.9)',
  borderRadius: '14px',
  boxShadow: '0 10px 28px -10px rgba(26,34,52,0.16)',
  fontSize: '12px',
  fontWeight: 600,
};

export default function AdminDashboard() {
  const {
    buses,
    trains,
    parkingSlots,
    bookings,
    isAdminAuthenticated,
    loginAdmin,
    logoutAdmin,
    updateBookingStatus,
    deleteBooking,
    addBusSchedule,
    deleteBusSchedule,
    addTrainSchedule,
    deleteTrainSchedule,
    toggleParkingSlotStatus,
    addParkingSlot,
    deleteParkingSlot,
    resetAllDemoData,
  } = useBooking();

  const [activeTab, setActiveTab] = useState('overview');
  const [loginForm, setLoginForm] = useState({ username: '', password: '' });
  const [loginError, setLoginError] = useState('');

  const [bookingSearch, setBookingSearch] = useState('');
  const [serviceFilter, setServiceFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    window.scrollTo(0, 0);
  };

  const [busForm, setBusForm] = useState({
    operator: '',
    busType: 'Non-AC Deluxe (2+2)',
    from: 'Koyambedu (CMBT)',
    to: 'T. Nagar',
    departure: '09:00',
    arrival: '09:40',
    duration: '40m',
    fare: 15,
    totalSeats: 33,
  });

  const [trainForm, setTrainForm] = useState({
    trainNumber: '',
    trainName: '',
    from: 'Chennai Central (CMRL/MAS)',
    to: 'Tambaram (TBM)',
    departure: '18:00',
    arrival: '18:50',
    duration: '50m',
    demoFare: 10,
  });

  const [slotForm, setSlotForm] = useState({
    locationId: 'LOC-CEN',
    vehicleType: 'Car',
    slotId: '',
    label: '',
    fee: 50,
  });

  const busCityOptions = useMemo(() => BUS_CITIES.map((c) => ({ value: c, label: c })), []);
  const trainStationOptions = useMemo(
    () => TRAIN_STATIONS.map((s) => ({ value: s, label: s })),
    []
  );
  const parkingLocOptions = useMemo(
    () => PARKING_LOCATIONS.map((l) => ({ value: l.locationId, label: l.name })),
    []
  );
  const vehicleOptions = useMemo(
    () => VEHICLE_TYPES.map((vt) => ({ value: vt.type, label: vt.type })),
    []
  );

  const stats = useMemo(() => {
    const totalRevenue = bookings
      .filter((b) => b.status !== 'Cancelled')
      .reduce((sum, b) => sum + (Number(b.amount) || 0), 0);
    const busCount = bookings.filter((b) => b.serviceType === 'Bus').length;
    const trainCount = bookings.filter((b) => b.serviceType === 'Train').length;
    const parkingCount = bookings.filter((b) => b.serviceType === 'Parking').length;
    const confirmedCount = bookings.filter((b) => b.status === 'Confirmed').length;
    const pendingCount = bookings.filter((b) => b.status === 'Pending').length;
    const cancelledCount = bookings.filter((b) => b.status === 'Cancelled').length;
    const availableSlots = parkingSlots.filter((s) => s.status === 'Available').length;

    return {
      totalRevenue,
      busCount,
      trainCount,
      parkingCount,
      confirmedCount,
      pendingCount,
      cancelledCount,
      availableSlots,
    };
  }, [bookings, parkingSlots]);

  const serviceChartData = useMemo(
    () => [
      {
        name: 'Bus',
        bookings: stats.busCount,
        revenue: bookings
          .filter((b) => b.serviceType === 'Bus' && b.status !== 'Cancelled')
          .reduce((s, b) => s + b.amount, 0),
      },
      {
        name: 'Train',
        bookings: stats.trainCount,
        revenue: bookings
          .filter((b) => b.serviceType === 'Train' && b.status !== 'Cancelled')
          .reduce((s, b) => s + b.amount, 0),
      },
      {
        name: 'Parking',
        bookings: stats.parkingCount,
        revenue: bookings
          .filter((b) => b.serviceType === 'Parking' && b.status !== 'Cancelled')
          .reduce((s, b) => s + b.amount, 0),
      },
    ],
    [bookings, stats]
  );

  const statusChartData = useMemo(
    () =>
      [
        { name: 'Confirmed', value: stats.confirmedCount },
        { name: 'Pending', value: stats.pendingCount },
        { name: 'Cancelled', value: stats.cancelledCount },
      ].filter((d) => d.value > 0),
    [stats]
  );

  const monthlyActivityData = useMemo(
    () => [
      ...BASELINE_MONTHLY_ACTIVITY,
      {
        month: 'Dec (Live)',
        Bus: stats.busCount,
        Train: stats.trainCount,
        Parking: stats.parkingCount,
      },
    ],
    [stats]
  );

  const filteredBookings = useMemo(() => {
    const q = bookingSearch.trim().toLowerCase();
    return bookings.filter((b) => {
      const mService = serviceFilter === 'All' || b.serviceType === serviceFilter;
      const mStatus = statusFilter === 'All' || b.status === statusFilter;
      const mQuery =
        !q ||
        b.bookingId.toLowerCase().includes(q) ||
        b.passengerName.toLowerCase().includes(q) ||
        b.route.toLowerCase().includes(q);
      return mService && mStatus && mQuery;
    });
  }, [bookings, bookingSearch, serviceFilter, statusFilter]);

  const handleLogin = (e) => {
    e.preventDefault();
    const ok = loginAdmin(loginForm.username, loginForm.password);
    if (!ok) {
      setLoginError('Invalid demo credentials. Use admin / moveease123');
      return;
    }
    setLoginError('');
  };

  if (!isAdminAuthenticated) {
    return (
      <main className="page-enter mx-auto max-w-md px-4 py-14">
        <div className="glass-panel-strong rounded-[2rem] p-8">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-[#1a2234] to-[#4c5fd5] text-white shadow-[0_10px_24px_-8px_rgba(76,95,213,0.45)]">
            <Lock className="h-6 w-6" />
          </div>
          <h1 className="mt-5 text-center text-2xl font-extrabold text-[#1a2234]">
            Admin Demo Login
          </h1>
          <p className="mt-1 text-center text-xs text-slate-500">
            Frontend-only access gate. Real authentication & RBAC belong in the backend phase.
          </p>

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <div>
              <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Username
              </label>
              <input
                type="text"
                value={loginForm.username}
                onChange={(e) => setLoginForm({ ...loginForm, username: e.target.value })}
                placeholder="admin"
                className="glass-input w-full rounded-2xl px-4 py-3 text-sm font-semibold focus:border-indigo-300 focus:ring-indigo-500/12"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Password
              </label>
              <input
                type="password"
                value={loginForm.password}
                onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                placeholder="moveease123"
                className="glass-input w-full rounded-2xl px-4 py-3 text-sm font-semibold focus:border-indigo-300 focus:ring-indigo-500/12"
              />
            </div>

            {loginError && (
              <div className="pop-in rounded-xl border border-rose-200/80 bg-rose-50/80 px-3 py-2 text-xs font-semibold text-rose-700">
                {loginError}
              </div>
            )}

            <button
              type="submit"
              className="kiosk-press w-full rounded-2xl bg-gradient-to-r from-[#1a2234] to-[#2e3a54] py-3.5 text-sm font-extrabold text-white shadow-[0_10px_24px_-8px_rgba(26,34,52,0.45)] hover:brightness-110"
            >
              Sign In to Demo Dashboard
            </button>
          </form>

          <div className="glass-subtle mt-5 rounded-2xl p-3.5 text-center text-xs text-slate-600">
            Demo Credentials:{' '}
            <button
              type="button"
              onClick={() => setLoginForm({ username: 'admin', password: 'moveease123' })}
              className="font-mono font-extrabold text-[#4c5fd5] underline"
            >
              admin / moveease123
            </button>
          </div>
        </div>
      </main>
    );
  }

  const handleAddBus = (e) => {
    e.preventDefault();
    if (!busForm.operator.trim()) return;
    addBusSchedule(busForm);
    setBusForm({ ...busForm, operator: '' });
  };

  const handleAddTrain = (e) => {
    e.preventDefault();
    if (!trainForm.trainNumber.trim() || !trainForm.trainName.trim()) return;
    addTrainSchedule(trainForm);
    setTrainForm({ ...trainForm, trainNumber: '', trainName: '' });
  };

  const handleAddSlot = (e) => {
    e.preventDefault();
    if (!slotForm.slotId.trim() || !slotForm.label.trim()) return;
    addParkingSlot({
      ...slotForm,
      slotId: slotForm.slotId.trim().toUpperCase(),
      label: slotForm.label.trim().toUpperCase(),
    });
    setSlotForm({ ...slotForm, slotId: '', label: '' });
  };

  return (
    <main className="page-enter mx-auto max-w-7xl px-3 py-5 sm:px-6 sm:py-8">
      <div className="grid items-stretch gap-5 lg:grid-cols-[265px_minmax(0,1fr)] lg:gap-6">
        {/* Glass Sidebar with animated sliding tab pill */}
        <aside className="glass-panel min-w-0 rounded-[2rem] p-4 sm:p-5 lg:self-stretch">
          <div className="flex flex-col lg:sticky lg:top-[calc(var(--header-height)+16px)] lg:max-h-[calc(100vh-var(--header-height)-32px)] lg:min-h-[calc(100vh-var(--header-height)-64px)]">
            <div className="flex items-center justify-between gap-3 border-b border-slate-200/60 pb-3.5 lg:justify-start lg:pb-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#1a2234] to-[#4c5fd5] text-white shadow-sm">
                  <ShieldCheck className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-sm font-extrabold text-[#1a2234]">Admin Console</h2>
                  <p className="text-[11px] text-slate-500">MoveEase Analytics</p>
                </div>
              </div>
            </div>

            {/* Mobile horizontal sliding switch */}
            <div className="mt-3 lg:hidden">
              <SlidingSwitch
                options={TABS}
                value={activeTab}
                onChange={handleTabChange}
                variant="ink"
                size="sm"
              />
            </div>

            {/* Desktop vertical sliding switch */}
            <div className="mt-4 hidden lg:block">
              <SlidingSwitch
                options={TABS}
                value={activeTab}
                onChange={handleTabChange}
                variant="ink"
                orientation="vertical"
                className="w-full"
              />
            </div>

            <div className="mt-3 grid grid-cols-2 gap-2 border-t border-slate-200/60 pt-3.5 lg:mt-auto lg:grid-cols-1 lg:pt-4">
              <button
                type="button"
                onClick={() => {
                  if (
                    window.confirm(
                      'Reset all buses, trains, parking slots and bookings back to default sample data?'
                    )
                  ) {
                    resetAllDemoData();
                  }
                }}
                className="kiosk-press flex w-full items-center justify-center gap-1.5 rounded-xl border border-amber-200/80 bg-amber-50/75 px-3 py-2 text-xs font-bold text-[#b87c2b] backdrop-blur-md hover:bg-amber-100/80"
              >
                <RotateCcw className="h-3.5 w-3.5 shrink-0" />
                <span>Reset Data</span>
              </button>
              <button
                type="button"
                onClick={logoutAdmin}
                className="glass-btn kiosk-press flex w-full items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold text-slate-600"
              >
                <LogOut className="h-3.5 w-3.5 shrink-0" />
                <span>Sign Out</span>
              </button>
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <section key={activeTab} className="switch-reveal min-w-0 space-y-5 sm:space-y-6">
          {activeTab === 'overview' && (
            <>
              <div>
                <h1 className="text-2xl font-extrabold text-[#1a2234]">Dashboard Overview</h1>
                <p className="text-sm text-slate-500">
                  Live metrics calculated from LocalStorage using <code>reduce()</code> and{' '}
                  <code>filter()</code>
                </p>
              </div>

              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 sm:gap-4 xl:grid-cols-4">
                <KpiCard
                  label="Total Bookings"
                  value={bookings.length}
                  sub={`${stats.confirmedCount} Confirmed • ${stats.pendingCount} Pending`}
                  icon={TicketCheck}
                  accent="border border-indigo-200/70 bg-indigo-50/80 text-[#4c5fd5]"
                />
                <KpiCard
                  label="Demo Revenue"
                  value={`₹${stats.totalRevenue.toLocaleString('en-IN')}`}
                  sub="Excludes cancelled bookings"
                  icon={IndianRupee}
                  accent="border border-emerald-200/70 bg-emerald-50/80 text-emerald-600"
                />
                <KpiCard
                  label="Active Schedules"
                  value={buses.length + trains.length}
                  sub={`${buses.length} Buses • ${trains.length} Trains`}
                  icon={Bus}
                  accent="border border-teal-200/70 bg-teal-50/80 text-[#1f8a82]"
                />
                <KpiCard
                  label="Open Slots"
                  value={`${stats.availableSlots}/${parkingSlots.length}`}
                  sub={`Across ${PARKING_LOCATIONS.length} Chennai hubs`}
                  icon={ParkingSquare}
                  accent="border border-amber-200/70 bg-amber-50/80 text-[#b87c2b]"
                />
              </div>

              <div className="grid gap-5 sm:gap-6 xl:grid-cols-2">
                <div className="glass-panel min-w-0 rounded-[2rem] p-5 sm:p-6">
                  <h3 className="text-base font-extrabold text-[#1a2234]">Bookings by Service</h3>
                  <p className="mb-3 text-xs text-slate-500 sm:mb-4">Current saved records</p>
                  <div className="h-56 w-full sm:h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={serviceChartData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.28)" />
                        <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#475569' }} />
                        <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#475569' }} />
                        <Tooltip contentStyle={GLASS_TOOLTIP_STYLE} />
                        <Bar dataKey="bookings" radius={[10, 10, 0, 0]}>
                          {serviceChartData.map((entry) => (
                            <Cell key={entry.name} fill={SERVICE_COLORS[entry.name]} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="glass-panel min-w-0 rounded-[2rem] p-5 sm:p-6">
                  <h3 className="text-base font-extrabold text-[#1a2234]">
                    Booking Status Breakdown
                  </h3>
                  <p className="mb-3 text-xs text-slate-500 sm:mb-4">
                    Confirmed vs Pending vs Cancelled
                  </p>
                  <div className="h-56 w-full sm:h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={statusChartData}
                          dataKey="value"
                          nameKey="name"
                          cx="50%"
                          cy="50%"
                          innerRadius={56}
                          outerRadius={86}
                          paddingAngle={5}
                        >
                          {statusChartData.map((entry) => (
                            <Cell key={entry.name} fill={STATUS_COLORS[entry.name]} />
                          ))}
                        </Pie>
                        <Tooltip contentStyle={GLASS_TOOLTIP_STYLE} />
                        <Legend wrapperStyle={{ fontSize: '12px' }} />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>

              <div className="glass-panel min-w-0 rounded-[2rem] p-5 sm:p-6">
                <h3 className="text-base font-extrabold text-[#1a2234]">Monthly Activity Trend</h3>
                <p className="mb-3 text-xs text-slate-500 sm:mb-4">
                  Jul–Nov baseline combined with live December counts
                </p>
                <div className="h-60 w-full sm:h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={monthlyActivityData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.28)" />
                      <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#475569' }} />
                      <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#475569' }} />
                      <Tooltip contentStyle={GLASS_TOOLTIP_STYLE} />
                      <Legend wrapperStyle={{ fontSize: '12px' }} />
                      <Line type="monotone" dataKey="Bus" stroke="#4c5fd5" strokeWidth={2.5} />
                      <Line type="monotone" dataKey="Train" stroke="#1f8a82" strokeWidth={2.5} />
                      <Line type="monotone" dataKey="Parking" stroke="#b87c2b" strokeWidth={2.5} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </>
          )}

          {activeTab === 'bookings' && (
            <div className="glass-panel rounded-[2rem] p-5 sm:p-6">
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-xl font-extrabold text-[#1a2234]">Demo Bookings Manager</h2>
                  <p className="text-xs text-slate-500">
                    Search, filter, change status or remove bookings from LocalStorage
                  </p>
                </div>
                <span className="rounded-full border border-indigo-200/70 bg-indigo-50/80 px-3 py-1 text-xs font-bold text-[#4c5fd5]">
                  {filteredBookings.length} showing
                </span>
              </div>

              <div className="mb-5 flex flex-wrap items-center gap-3">
                <div className="relative min-w-[220px] flex-1">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={bookingSearch}
                    onChange={(e) => setBookingSearch(e.target.value)}
                    placeholder="Search ID, passenger, or route…"
                    className="glass-input w-full rounded-2xl py-2.5 pl-9 pr-3 text-sm font-medium focus:border-indigo-300 focus:ring-indigo-500/12"
                  />
                </div>
                <GlassDropdown
                  value={serviceFilter}
                  onChange={setServiceFilter}
                  options={SERVICE_FILTER_OPTIONS}
                  accent="iris"
                  size="sm"
                  fullWidth={false}
                  className="w-40"
                />
                <GlassDropdown
                  value={statusFilter}
                  onChange={setStatusFilter}
                  options={STATUS_FILTER_OPTIONS}
                  accent="ink"
                  size="sm"
                  align="right"
                  fullWidth={false}
                  className="w-40"
                />
              </div>

              {/* Mobile Cards */}
              <div className="space-y-3 md:hidden">
                {filteredBookings.map((b) => (
                  <div key={b.bookingId} className="glass-subtle rounded-2xl p-4">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="font-mono text-xs font-extrabold text-[#1a2234]">
                          {b.bookingId}
                        </span>
                        <span className="ml-2 rounded-full border border-white/80 bg-white/75 px-2 py-0.5 text-[10px] font-bold text-slate-700">
                          {b.serviceType}
                        </span>
                      </div>
                      <span className="text-sm font-extrabold text-[#1a2234]">₹{b.amount}</span>
                    </div>
                    <div className="mt-2 text-sm font-bold text-[#1a2234]">{b.passengerName}</div>
                    <div className="text-xs text-slate-500">
                      {b.route} • {b.travelDate}
                    </div>
                    <div className="mt-3 flex items-center justify-between gap-2">
                      <GlassDropdown
                        value={b.status}
                        onChange={(val) => updateBookingStatus(b.bookingId, val)}
                        options={BOOKING_STATUS_OPTIONS}
                        accent={
                          b.status === 'Confirmed'
                            ? 'sage'
                            : b.status === 'Pending'
                            ? 'sand'
                            : 'ink'
                        }
                        size="sm"
                        fullWidth={false}
                        className="w-36"
                      />
                      <button
                        type="button"
                        onClick={() => deleteBooking(b.bookingId)}
                        className="kiosk-press inline-flex items-center gap-1 rounded-xl border border-rose-200/80 bg-rose-50/80 px-2.5 py-2 text-xs font-bold text-rose-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Desktop Table */}
              <div className="no-scrollbar hidden overflow-x-auto md:block">
                <table className="w-full min-w-[700px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-200/60 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      <th className="whitespace-nowrap py-3 pr-4">Ref ID</th>
                      <th className="whitespace-nowrap py-3 pr-4">Service</th>
                      <th className="py-3 pr-4">Customer & Route</th>
                      <th className="whitespace-nowrap py-3 pr-4">Amount</th>
                      <th className="whitespace-nowrap py-3 pr-4">Status</th>
                      <th className="whitespace-nowrap py-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200/50">
                    {filteredBookings.map((b) => (
                      <tr key={b.bookingId} className="transition-colors hover:bg-white/45">
                        <td className="whitespace-nowrap py-3.5 pr-4 font-mono text-xs font-extrabold text-[#1a2234]">
                          {b.bookingId}
                        </td>
                        <td className="py-3.5 pr-4">
                          <span className="rounded-full border border-white/80 bg-white/70 px-2.5 py-0.5 text-xs font-bold text-slate-700">
                            {b.serviceType}
                          </span>
                        </td>
                        <td className="py-3.5 pr-4">
                          <div className="font-bold text-[#1a2234]">{b.passengerName}</div>
                          <div className="text-xs text-slate-500">
                            {b.route} • {b.travelDate}
                          </div>
                        </td>
                        <td className="py-3.5 pr-4 font-extrabold text-[#1a2234]">₹{b.amount}</td>
                        <td className="py-3.5 pr-4">
                          <GlassDropdown
                            value={b.status}
                            onChange={(val) => updateBookingStatus(b.bookingId, val)}
                            options={BOOKING_STATUS_OPTIONS}
                            accent={
                              b.status === 'Confirmed'
                                ? 'sage'
                                : b.status === 'Pending'
                                ? 'sand'
                                : 'ink'
                            }
                            size="sm"
                            fullWidth={false}
                            className="w-36"
                          />
                        </td>
                        <td className="py-3.5 text-right">
                          <button
                            type="button"
                            onClick={() => deleteBooking(b.bookingId)}
                            className="kiosk-press inline-flex rounded-xl border border-rose-200/70 bg-rose-50/75 p-2 text-rose-600 hover:bg-rose-100/80"
                            title="Delete booking"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'buses' && (
            <div className="space-y-6">
              <form onSubmit={handleAddBus} className="glass-panel rounded-[2rem] p-5 sm:p-6">
                <h2 className="text-lg font-extrabold text-[#1a2234]">Add Sample Bus Schedule</h2>
                <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  <input
                    required
                    value={busForm.operator}
                    onChange={(e) => setBusForm({ ...busForm, operator: e.target.value })}
                    placeholder="Operator name"
                    className="glass-input rounded-2xl px-3.5 py-2.5 text-sm font-medium focus:border-indigo-300 focus:ring-indigo-500/12"
                  />
                  <GlassDropdown
                    value={busForm.from}
                    onChange={(val) => setBusForm({ ...busForm, from: val })}
                    options={busCityOptions}
                    searchable
                    accent="iris"
                    size="sm"
                  />
                  <GlassDropdown
                    value={busForm.to}
                    onChange={(val) => setBusForm({ ...busForm, to: val })}
                    options={busCityOptions}
                    searchable
                    accent="iris"
                    size="sm"
                  />
                  <input
                    type="number"
                    min={5}
                    value={busForm.fare}
                    onChange={(e) => setBusForm({ ...busForm, fare: Number(e.target.value) })}
                    placeholder="Fare (₹)"
                    className="glass-input rounded-2xl px-3.5 py-2.5 text-sm font-medium focus:border-indigo-300 focus:ring-indigo-500/12"
                  />
                  <input
                    value={busForm.busType}
                    onChange={(e) => setBusForm({ ...busForm, busType: e.target.value })}
                    placeholder="Bus type"
                    className="glass-input rounded-2xl px-3.5 py-2.5 text-sm font-medium focus:border-indigo-300 focus:ring-indigo-500/12"
                  />
                  <input
                    type="time"
                    value={busForm.departure}
                    onChange={(e) => setBusForm({ ...busForm, departure: e.target.value })}
                    className="glass-input rounded-2xl px-3.5 py-2.5 text-sm font-medium focus:border-indigo-300 focus:ring-indigo-500/12"
                  />
                  <input
                    type="time"
                    value={busForm.arrival}
                    onChange={(e) => setBusForm({ ...busForm, arrival: e.target.value })}
                    className="glass-input rounded-2xl px-3.5 py-2.5 text-sm font-medium focus:border-indigo-300 focus:ring-indigo-500/12"
                  />
                  <button
                    type="submit"
                    className="kiosk-press inline-flex items-center justify-center gap-1.5 rounded-2xl bg-gradient-to-r from-[#4c5fd5] to-[#6374e4] px-4 py-2.5 text-sm font-bold text-white shadow-sm"
                  >
                    <Plus className="h-4 w-4" />
                    Add Bus
                  </button>
                </div>
              </form>

              <div className="glass-panel rounded-[2rem] p-5 sm:p-6">
                <h3 className="mb-4 text-lg font-extrabold text-[#1a2234]">
                  Bus Schedules ({buses.length})
                </h3>
                <div className="space-y-2.5">
                  {buses.map((bus) => (
                    <div
                      key={bus.scheduleId}
                      className="glass-subtle flex flex-wrap items-center justify-between gap-3 rounded-2xl p-4"
                    >
                      <div>
                        <div className="text-sm font-extrabold text-[#1a2234]">
                          {bus.scheduleId} • {bus.operator}
                        </div>
                        <div className="text-xs text-slate-500">
                          {bus.from} → {bus.to} • {bus.departure}–{bus.arrival} • {bus.busType} •{' '}
                          <strong>₹{bus.fare}</strong> • {bus.availableSeats}/{bus.totalSeats} seats open
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => deleteBusSchedule(bus.scheduleId)}
                        className="kiosk-press rounded-xl border border-rose-200/70 bg-rose-50/75 p-2 text-rose-600 hover:bg-rose-100/80"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'trains' && (
            <div className="space-y-6">
              <form onSubmit={handleAddTrain} className="glass-panel rounded-[2rem] p-5 sm:p-6">
                <h2 className="text-lg font-extrabold text-[#1a2234]">Add Demo Train Schedule</h2>
                <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  <input
                    required
                    value={trainForm.trainNumber}
                    onChange={(e) => setTrainForm({ ...trainForm, trainNumber: e.target.value })}
                    placeholder="Train No. (e.g. 12699)"
                    className="glass-input rounded-2xl px-3.5 py-2.5 text-sm font-medium focus:border-teal-300 focus:ring-teal-500/12"
                  />
                  <input
                    required
                    value={trainForm.trainName}
                    onChange={(e) => setTrainForm({ ...trainForm, trainName: e.target.value })}
                    placeholder="Train name"
                    className="glass-input rounded-2xl px-3.5 py-2.5 text-sm font-medium focus:border-teal-300 focus:ring-teal-500/12"
                  />
                  <GlassDropdown
                    value={trainForm.from}
                    onChange={(val) => setTrainForm({ ...trainForm, from: val })}
                    options={trainStationOptions}
                    searchable
                    accent="sage"
                    size="sm"
                  />
                  <GlassDropdown
                    value={trainForm.to}
                    onChange={(val) => setTrainForm({ ...trainForm, to: val })}
                    options={trainStationOptions}
                    searchable
                    accent="sage"
                    size="sm"
                  />
                  <input
                    type="time"
                    value={trainForm.departure}
                    onChange={(e) => setTrainForm({ ...trainForm, departure: e.target.value })}
                    className="glass-input rounded-2xl px-3.5 py-2.5 text-sm font-medium focus:border-teal-300 focus:ring-teal-500/12"
                  />
                  <input
                    type="time"
                    value={trainForm.arrival}
                    onChange={(e) => setTrainForm({ ...trainForm, arrival: e.target.value })}
                    className="glass-input rounded-2xl px-3.5 py-2.5 text-sm font-medium focus:border-teal-300 focus:ring-teal-500/12"
                  />
                  <input
                    type="number"
                    min={5}
                    value={trainForm.demoFare}
                    onChange={(e) =>
                      setTrainForm({ ...trainForm, demoFare: Number(e.target.value) })
                    }
                    placeholder="Demo Fare (₹)"
                    className="glass-input rounded-2xl px-3.5 py-2.5 text-sm font-medium focus:border-teal-300 focus:ring-teal-500/12"
                  />
                  <button
                    type="submit"
                    className="kiosk-press inline-flex items-center justify-center gap-1.5 rounded-2xl bg-gradient-to-r from-[#1f8a82] to-[#2ba098] px-4 py-2.5 text-sm font-bold text-white shadow-sm"
                  >
                    <Plus className="h-4 w-4" />
                    Add Train
                  </button>
                </div>
              </form>

              <div className="glass-panel rounded-[2rem] p-5 sm:p-6">
                <h3 className="mb-4 text-lg font-extrabold text-[#1a2234]">
                  Train Schedules ({trains.length})
                </h3>
                <div className="space-y-2.5">
                  {trains.map((tr) => (
                    <div
                      key={tr.scheduleId}
                      className="glass-subtle flex flex-wrap items-center justify-between gap-3 rounded-2xl p-4"
                    >
                      <div>
                        <div className="text-sm font-extrabold text-[#1a2234]">
                          #{tr.trainNumber} • {tr.trainName}
                        </div>
                        <div className="text-xs text-slate-500">
                          {tr.from.split(' (')[0]} → {tr.to.split(' (')[0]} • {tr.departure}–
                          {tr.arrival} • Classes: {tr.classes.map((c) => c.code).join(', ')}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => deleteTrainSchedule(tr.scheduleId)}
                        className="kiosk-press rounded-xl border border-rose-200/70 bg-rose-50/75 p-2 text-rose-600 hover:bg-rose-100/80"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'parking' && (
            <div className="space-y-6">
              <form onSubmit={handleAddSlot} className="glass-panel rounded-[2rem] p-5 sm:p-6">
                <h2 className="text-lg font-extrabold text-[#1a2234]">Add Parking Slot</h2>
                <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
                  <GlassDropdown
                    value={slotForm.locationId}
                    onChange={(val) => setSlotForm({ ...slotForm, locationId: val })}
                    options={parkingLocOptions}
                    accent="sand"
                    size="sm"
                  />
                  <GlassDropdown
                    value={slotForm.vehicleType}
                    onChange={(val) => setSlotForm({ ...slotForm, vehicleType: val })}
                    options={vehicleOptions}
                    accent="sand"
                    size="sm"
                  />
                  <input
                    required
                    value={slotForm.slotId}
                    onChange={(e) => setSlotForm({ ...slotForm, slotId: e.target.value })}
                    placeholder="Slot ID (CN-C20)"
                    className="glass-input rounded-2xl px-3.5 py-2.5 text-sm font-medium focus:border-amber-300 focus:ring-amber-500/14"
                  />
                  <input
                    required
                    value={slotForm.label}
                    onChange={(e) => setSlotForm({ ...slotForm, label: e.target.value })}
                    placeholder="Label (e.g. C20)"
                    className="glass-input rounded-2xl px-3.5 py-2.5 text-sm font-medium focus:border-amber-300 focus:ring-amber-500/14"
                  />
                  <button
                    type="submit"
                    className="kiosk-press inline-flex items-center justify-center gap-1.5 rounded-2xl bg-gradient-to-r from-[#b87c2b] to-[#cc8f3c] px-4 py-2.5 text-sm font-bold text-white shadow-sm"
                  >
                    <Plus className="h-4 w-4" />
                    Add Slot
                  </button>
                </div>
              </form>

              <div className="glass-panel rounded-[2rem] p-5 sm:p-6">
                <h3 className="mb-1 text-lg font-extrabold text-[#1a2234]">
                  Parking Slots ({parkingSlots.length})
                </h3>
                <p className="mb-4 text-xs text-slate-500">
                  Click a slot badge to toggle Available / Occupied status in LocalStorage.
                </p>
                <div className="grid gap-2.5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                  {parkingSlots.slice(0, 48).map((slot) => (
                    <div
                      key={slot.slotId}
                      className="glass-subtle flex items-center justify-between gap-2 rounded-2xl px-3 py-2.5"
                    >
                      <button
                        type="button"
                        onClick={() => toggleParkingSlotStatus(slot.slotId)}
                        className="text-left"
                      >
                        <div className="font-mono text-xs font-extrabold text-[#1a2234]">
                          {slot.slotId}
                        </div>
                        <div className="text-[11px] text-slate-500">{slot.vehicleType}</div>
                        <span
                          className={`mt-1 inline-block rounded-full px-2 py-0.5 text-[10px] font-bold ${
                            slot.status === 'Available'
                              ? 'bg-emerald-50/90 text-emerald-700'
                              : slot.status === 'Reserved'
                              ? 'bg-indigo-50/90 text-[#4c5fd5]'
                              : 'bg-rose-50/90 text-rose-700'
                          }`}
                        >
                          {slot.status}
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteParkingSlot(slot.slotId)}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
                {parkingSlots.length > 48 && (
                  <p className="mt-3 text-xs text-slate-400">
                    Showing first 48 of {parkingSlots.length} demo slots.
                  </p>
                )}
              </div>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

function KpiCard({ label, value, sub, icon: Icon, accent }) {
  return (
    <div className="glass-panel rounded-[2rem] p-5 transition-all hover:bg-white/75">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">{label}</p>
          <div className="mt-2 text-2xl font-extrabold text-[#1a2234]">{value}</div>
        </div>
        <div className={`flex h-11 w-11 items-center justify-center rounded-2xl ${accent}`}>
          <Icon className="h-5 w-5" />
        </div>
      </div>
      <p className="mt-3 text-xs font-medium text-slate-500">{sub}</p>
    </div>
  );
}
