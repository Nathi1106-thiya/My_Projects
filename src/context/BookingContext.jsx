import { createContext, useContext, useEffect, useState, useCallback, useMemo, useRef } from 'react';
import { INITIAL_BUSES } from '../data/buses';
import { INITIAL_TRAINS } from '../data/trains';
import { INITIAL_PARKING_SLOTS } from '../data/parking';
import { INITIAL_BOOKINGS } from '../data/sampleBookings';
import { TRANSLATIONS } from '../data/translations';

const BookingContext = createContext(null);

// Bumped to _v3 so low Chennai fares + live coach seat selection load immediately
const STORAGE_KEYS = {
  buses: 'moveease_chennai_buses_v3',
  trains: 'moveease_chennai_trains_v3',
  parkingSlots: 'moveease_chennai_parking_v3',
  bookings: 'moveease_chennai_bookings_v3',
  draft: 'moveease_chennai_draft_v3',
  language: 'moveease_lang_v1',
  adminAuth: 'moveease_admin_auth_v1',
};

function readStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function getTodayISO() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function normalizeDraftDates(rawDraft) {
  const today = getTodayISO();
  if (!rawDraft || typeof rawDraft !== 'object') return createEmptyDraft();
  const safeDate = (d) => (!d || d < today ? today : d);
  return {
    ...rawDraft,
    busSearch: { ...rawDraft.busSearch, date: safeDate(rawDraft.busSearch?.date) },
    trainSearch: { ...rawDraft.trainSearch, date: safeDate(rawDraft.trainSearch?.date) },
    parkingSearch: { ...rawDraft.parkingSearch, date: safeDate(rawDraft.parkingSearch?.date) },
  };
}

export function createEmptyDraft() {
  return {
    serviceType: null,
    busSearch: {
      from: 'Koyambedu (CMBT)',
      to: 'T. Nagar',
      date: getTodayISO(),
      passengers: 1,
    },
    trainSearch: {
      from: 'Chennai Central (CMRL/MAS)',
      to: 'Meenambakkam Airport (MAA)',
      date: getTodayISO(),
      passengers: 1,
    },
    parkingSearch: {
      locationId: 'LOC-CEN',
      vehicleType: 'Car',
      date: getTodayISO(),
      timeWindow: '08:00 - 12:00',
      durationHours: 4,
    },
    selectedBus: null,
    selectedSeats: [],
    selectedTrain: null,
    selectedTrainClass: null,
    selectedTrainCoach: null,
    selectedTrainSeats: [],
    selectedSlot: null,
    passenger: {
      name: '',
      phone: '',
      email: '',
      age: '',
      gender: 'Prefer not to say',
      vehicleNumber: '',
      notes: '',
    },
    pricing: {
      baseAmount: 0,
      serviceFee: 0,
      total: 0,
    },
    lastConfirmedBooking: null,
  };
}

// Non-blocking deferred LocalStorage writer to keep UI interactions silky fast
function useDeferredStorage(key, value, delay = 120) {
  const isFirst = useRef(true);
  useEffect(() => {
    if (isFirst.current) {
      isFirst.current = false;
      return undefined;
    }
    const timer = setTimeout(() => {
      try {
        localStorage.setItem(key, JSON.stringify(value));
      } catch {
        // Ignore quota errors gracefully
      }
    }, delay);
    return () => clearTimeout(timer);
  }, [key, value, delay]);
}

export function BookingProvider({ children }) {
  const [buses, setBuses] = useState(() => readStorage(STORAGE_KEYS.buses, INITIAL_BUSES));
  const [trains, setTrains] = useState(() => readStorage(STORAGE_KEYS.trains, INITIAL_TRAINS));
  const [parkingSlots, setParkingSlots] = useState(() =>
    readStorage(STORAGE_KEYS.parkingSlots, INITIAL_PARKING_SLOTS)
  );
  const [bookings, setBookings] = useState(() => readStorage(STORAGE_KEYS.bookings, INITIAL_BOOKINGS));
  const [draft, setDraft] = useState(() =>
    normalizeDraftDates(readStorage(STORAGE_KEYS.draft, createEmptyDraft()))
  );
  const [language, setLanguage] = useState(() => readStorage(STORAGE_KEYS.language, 'en'));
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState(() =>
    readStorage(STORAGE_KEYS.adminAuth, false)
  );

  // Sync smoothly without blocking button animations
  useDeferredStorage(STORAGE_KEYS.buses, buses);
  useDeferredStorage(STORAGE_KEYS.trains, trains);
  useDeferredStorage(STORAGE_KEYS.parkingSlots, parkingSlots);
  useDeferredStorage(STORAGE_KEYS.bookings, bookings);
  useDeferredStorage(STORAGE_KEYS.draft, draft, 80);
  useDeferredStorage(STORAGE_KEYS.language, language, 40);
  useDeferredStorage(STORAGE_KEYS.adminAuth, isAdminAuthenticated, 40);

  const t = useMemo(() => TRANSLATIONS[language] || TRANSLATIONS.en, [language]);

  const toggleLanguage = useCallback(() => {
    setLanguage((prev) => (prev === 'en' ? 'ta' : 'en'));
  }, []);

  const updateDraft = useCallback((patch) => {
    setDraft((prev) => ({
      ...prev,
      ...patch,
    }));
  }, []);

  const resetDraft = useCallback(() => {
    setDraft(createEmptyDraft());
  }, []);

  const resetAllDemoData = useCallback(() => {
    setBuses(INITIAL_BUSES);
    setTrains(INITIAL_TRAINS);
    setParkingSlots(INITIAL_PARKING_SLOTS);
    setBookings(INITIAL_BOOKINGS);
    setDraft(createEmptyDraft());
  }, []);

  const completeBooking = useCallback(
    ({ paymentMethod, status = 'Confirmed' }) => {
      const prefix =
        draft.serviceType === 'Bus' ? 'BUS' : draft.serviceType === 'Train' ? 'TRN' : 'PRK';
      const bookingId = `ME-${prefix}-${Math.floor(1000 + Math.random() * 9000)}`;
      const payCode = paymentMethod.includes('UPI')
        ? 'UPI'
        : paymentMethod.includes('Card')
        ? 'CRD'
        : 'CSH';
      const paymentRef = `DEMO-${payCode}-${Math.floor(10000 + Math.random() * 90000)}`;

      let route = '';
      let title = '';
      let subtitle = '';
      let selection = '';
      let travelDate = getTodayISO();
      let passengers = 1;

      if (draft.serviceType === 'Bus' && draft.selectedBus) {
        route = `${draft.selectedBus.from} → ${draft.selectedBus.to}`;
        title = draft.selectedBus.operator;
        subtitle = `${draft.selectedBus.busType} • ${draft.selectedBus.departure} → ${draft.selectedBus.arrival}`;
        const isBulkGroup = draft.selectedSeats.some((s) => s.startsWith('Group ('));
        selection = isBulkGroup
          ? `Family / Group: ${draft.busSearch.passengers} Passengers (Auto-assigned)`
          : `Seats: ${draft.selectedSeats.join(', ')}`;
        travelDate = draft.busSearch.date;
        passengers = isBulkGroup ? Number(draft.busSearch.passengers) || 1 : draft.selectedSeats.length;

        // Persist booked seats (skip auto-assigned label strings for bulk family groups)
        if (!isBulkGroup) {
          setBuses((prev) => {
            const exists = prev.some((b) => b.scheduleId === draft.selectedBus.scheduleId);
            if (exists) {
              return prev.map((bus) => {
                if (bus.scheduleId !== draft.selectedBus.scheduleId) return bus;
                const mergedBooked = Array.from(new Set([...bus.bookedSeats, ...draft.selectedSeats]));
                return {
                  ...bus,
                  bookedSeats: mergedBooked,
                  availableSeats: Math.max(0, bus.totalSeats - mergedBooked.length),
                };
              });
            }
            const mergedBooked = Array.from(
              new Set([...draft.selectedBus.bookedSeats, ...draft.selectedSeats])
            );
            return [
              {
                ...draft.selectedBus,
                isGenerated: false,
                bookedSeats: mergedBooked,
                availableSeats: Math.max(0, draft.selectedBus.totalSeats - mergedBooked.length),
              },
              ...prev,
            ];
          });
        }
      } else if (draft.serviceType === 'Train' && draft.selectedTrain && draft.selectedTrainClass) {
        route = `${draft.selectedTrain.from} → ${draft.selectedTrain.to}`;
        title = `${draft.selectedTrain.trainNumber} • ${draft.selectedTrain.trainName}`;
        subtitle = `Class: ${draft.selectedTrainClass.code} (${draft.selectedTrainClass.label}) • ${draft.selectedTrain.departure} → ${draft.selectedTrain.arrival}`;
        selection = draft.selectedTrainCoach && draft.selectedTrainSeats?.length
          ? `Coach ${draft.selectedTrainCoach} • Seats: ${draft.selectedTrainSeats.join(', ')}`
          : `Class: ${draft.selectedTrainClass.code} • ${draft.trainSearch.passengers} Passenger(s)`;
        travelDate = draft.trainSearch.date;
        passengers = Number(draft.trainSearch.passengers) || 1;

        setTrains((prev) => {
          const exists = prev.some((tr) => tr.scheduleId === draft.selectedTrain.scheduleId);
          if (!exists) return prev;
          return prev.map((train) => {
            if (train.scheduleId !== draft.selectedTrain.scheduleId) return train;
            return {
              ...train,
              classes: train.classes.map((cls) =>
                cls.code === draft.selectedTrainClass.code
                  ? { ...cls, available: Math.max(0, cls.available - passengers) }
                  : cls
              ),
            };
          });
        });
      } else if (draft.serviceType === 'Parking' && draft.selectedSlot) {
        route = draft.selectedSlot.locationName || draft.selectedSlot.locationId;
        title = `${draft.selectedSlot.vehicleType} Parking Pass`;
        subtitle = `Slot ${draft.selectedSlot.slotId} • ${draft.parkingSearch.durationHours}h (${draft.parkingSearch.timeWindow})`;
        selection = `Slot: ${draft.selectedSlot.slotId} • Vehicle: ${draft.passenger.vehicleNumber || 'N/A'}`;
        travelDate = draft.parkingSearch.date;
        passengers = 1;

        setParkingSlots((prev) =>
          prev.map((slot) =>
            slot.slotId === draft.selectedSlot.slotId ? { ...slot, status: 'Reserved' } : slot
          )
        );
      }

      const newBooking = {
        bookingId,
        serviceType: draft.serviceType,
        status,
        createdAt: new Date().toISOString(),
        travelDate,
        route,
        title,
        subtitle,
        selection,
        passengers,
        passengerName: draft.passenger.name,
        phone: draft.passenger.phone,
        email: draft.passenger.email,
        vehicleNumber: draft.passenger.vehicleNumber || '',
        baseAmount: draft.pricing.baseAmount,
        serviceFee: draft.pricing.serviceFee,
        amount: draft.pricing.total,
        paymentMethod,
        paymentRef,
      };

      setBookings((prev) => [newBooking, ...prev]);
      setDraft((prev) => ({
        ...prev,
        lastConfirmedBooking: newBooking,
      }));
      return newBooking;
    },
    [draft]
  );

  const updateBookingStatus = useCallback((bookingId, status) => {
    setBookings((prev) => prev.map((b) => (b.bookingId === bookingId ? { ...b, status } : b)));
  }, []);

  const deleteBooking = useCallback((bookingId) => {
    setBookings((prev) => prev.filter((b) => b.bookingId !== bookingId));
  }, []);

  const addBusSchedule = useCallback((bus) => {
    const newBus = {
      ...bus,
      scheduleId: `MTC-${Math.floor(200 + Math.random() * 799)}`,
      bookedSeats: [],
      totalSeats: Number(bus.totalSeats) || 32,
      availableSeats: Number(bus.totalSeats) || 32,
      fare: Number(bus.fare) || 40,
      rating: 4.5,
      amenities: bus.amenities || ['AC', 'Digital Pass'],
    };
    setBuses((prev) => [newBus, ...prev]);
  }, []);

  const deleteBusSchedule = useCallback((scheduleId) => {
    setBuses((prev) => prev.filter((b) => b.scheduleId !== scheduleId));
  }, []);

  const addTrainSchedule = useCallback((train) => {
    const newTrain = {
      ...train,
      scheduleId: `TRN-${Math.floor(300 + Math.random() * 699)}`,
      days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
      classes: train.classes?.length
        ? train.classes
        : [
            { code: '2S', label: 'Second Class', demoFare: Number(train.demoFare) || 15, available: 80, status: 'Available' },
            { code: 'FC', label: 'First Class', demoFare: Math.round((Number(train.demoFare) || 15) * 3), available: 24, status: 'Available' },
          ],
    };
    setTrains((prev) => [newTrain, ...prev]);
  }, []);

  const deleteTrainSchedule = useCallback((scheduleId) => {
    setTrains((prev) => prev.filter((tItem) => tItem.scheduleId !== scheduleId));
  }, []);

  const toggleParkingSlotStatus = useCallback((slotId) => {
    setParkingSlots((prev) =>
      prev.map((slot) => {
        if (slot.slotId !== slotId) return slot;
        const nextStatus = slot.status === 'Available' ? 'Occupied' : 'Available';
        return { ...slot, status: nextStatus };
      })
    );
  }, []);

  const addParkingSlot = useCallback((slot) => {
    setParkingSlots((prev) => [
      ...prev,
      {
        ...slot,
        status: 'Available',
        fee: Number(slot.fee) || 50,
        timeWindow: 'Flexible (All Day)',
      },
    ]);
  }, []);

  const deleteParkingSlot = useCallback((slotId) => {
    setParkingSlots((prev) => prev.filter((s) => s.slotId !== slotId));
  }, []);

  const loginAdmin = useCallback((username, password) => {
    if (username.trim() === 'admin' && password === 'moveease123') {
      setIsAdminAuthenticated(true);
      return true;
    }
    return false;
  }, []);

  const logoutAdmin = useCallback(() => {
    setIsAdminAuthenticated(false);
  }, []);

  const value = useMemo(
    () => ({
      buses,
      trains,
      parkingSlots,
      bookings,
      draft,
      language,
      t,
      isAdminAuthenticated,
      toggleLanguage,
      setLanguage,
      updateDraft,
      resetDraft,
      resetAllDemoData,
      completeBooking,
      updateBookingStatus,
      deleteBooking,
      addBusSchedule,
      deleteBusSchedule,
      addTrainSchedule,
      deleteTrainSchedule,
      toggleParkingSlotStatus,
      addParkingSlot,
      deleteParkingSlot,
      loginAdmin,
      logoutAdmin,
    }),
    [
      buses,
      trains,
      parkingSlots,
      bookings,
      draft,
      language,
      t,
      isAdminAuthenticated,
      toggleLanguage,
      updateDraft,
      resetDraft,
      resetAllDemoData,
      completeBooking,
      updateBookingStatus,
      deleteBooking,
      addBusSchedule,
      deleteBusSchedule,
      addTrainSchedule,
      deleteTrainSchedule,
      toggleParkingSlotStatus,
      addParkingSlot,
      deleteParkingSlot,
      loginAdmin,
      logoutAdmin,
    ]
  );

  return <BookingContext.Provider value={value}>{children}</BookingContext.Provider>;
}

export function useBooking() {
  const ctx = useContext(BookingContext);
  if (!ctx) {
    throw new Error('useBooking must be used within a BookingProvider');
  }
  return ctx;
}
