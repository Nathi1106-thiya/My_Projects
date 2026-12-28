// Comprehensive Chennai-based locations organized by zone for fast browsing & searching
export const CHENNAI_ZONES = [
  {
    zone: 'Central Chennai',
    areas: [
      'Chennai Central',
      'Egmore',
      'Broadway',
      'Park Town',
      'T. Nagar',
      'Nungambakkam',
      'Kodambakkam',
      'Vadapalani',
      'Ashok Nagar',
      'KK Nagar',
      'Saidapet',
      'Royapettah',
      'Triplicane',
      'Mylapore',
      'Alwarpet',
      'Teynampet',
      'Nandanam',
      'Mandaveli',
      'Gopalapuram',
      'MRC Nagar',
      'Kilpauk',
      'Chetpet',
      'Choolaimedu',
      'Purasawalkam',
      'Vepery',
      'Aminjikarai',
      'Arumbakkam',
      'Thousand Lights',
      'Pudupet',
      'George Town',
    ],
  },
  {
    zone: 'North Chennai',
    areas: [
      'Perambur',
      'Kolathur',
      'Villivakkam',
      'Korattur',
      'Washermenpet',
      'Royapuram',
      'Tondiarpet',
      'Thiruvottiyur',
      'Wimco Nagar',
      'Red Hills',
      'Madhavaram',
      'Manali',
      'Ennore',
      'Vyasarpadi',
      'MKB Nagar',
      'Ayanavaram',
      'Otteri',
      'Retteri',
      'Puzhal',
    ],
  },
  {
    zone: 'South Chennai & GST',
    areas: [
      'Guindy',
      'Adyar',
      'Besant Nagar',
      'Thiruvanmiyur',
      'Velachery',
      'Pallikaranai',
      'Medavakkam',
      'Madipakkam',
      'Nanganallur',
      'Alandur',
      'St. Thomas Mount',
      'Little Mount',
      'Meenambakkam (Airport)',
      'Pallavaram',
      'Chromepet',
      'Tambaram',
      'Tambaram West',
      'Perungalathur',
      'Vandalur',
      'Kilambakkam (KCBT)',
      'Guduvanchery',
      'Keelkattalai',
      'Kovilambakkam',
      'Selaiyur',
      'Chitlapakkam',
    ],
  },
  {
    zone: 'OMR & ECR Corridor',
    areas: [
      'Taramani',
      'Perungudi',
      'Thoraipakkam',
      'Karapakkam',
      'Sholinganallur',
      'Chemmancheri',
      'Navalur',
      'Siruseri IT Park',
      'Padur',
      'Kelambakkam',
      'Palavakkam',
      'Neelankarai',
      'Injambakkam',
      'Akkarai',
      'Uthandi',
      'Kovalam',
    ],
  },
  {
    zone: 'West Chennai',
    areas: [
      'Koyambedu (CMBT)',
      'Anna Nagar',
      'Anna Nagar West',
      'Thirumangalam',
      'Mogappair',
      'Padi',
      'Ambattur',
      'Ambattur Industrial Estate',
      'Avadi',
      'Poonamallee',
      'Porur',
      'Ramapuram',
      'Manapakkam',
      'Nandambakkam',
      'Valasaravakkam',
      'Virugambakkam',
      'Saligramam',
      'Mangadu',
      'Kundrathur',
      'Iyyappanthangal',
      'Maduravoyal',
      'Vanagaram',
      'Pattabiram',
      'Thiruvallur',
      'Sriperumbudur',
    ],
  },
];

export const CHENNAI_LOCATIONS = Array.from(
  new Set(CHENNAI_ZONES.flatMap((z) => z.areas))
).sort((a, b) => a.localeCompare(b));

export const AREA_TO_ZONE = CHENNAI_ZONES.reduce((map, { zone, areas }) => {
  areas.forEach((area) => {
    map[area] = zone;
  });
  return map;
}, {});

export const BUS_CITIES = CHENNAI_LOCATIONS;

export const POPULAR_CHENNAI_BUS_ROUTES = [
  ['Broadway', 'Tambaram'],
  ['T. Nagar', 'Besant Nagar'],
  ['Egmore', 'Mylapore'],
  ['Velachery', 'Thoraipakkam'],
  ['Guindy', 'Poonamallee'],
  ['Perambur', 'Chennai Central'],
  ['Chromepet', 'Meenambakkam (Airport)'],
  ['Vadapalani', 'Koyambedu (CMBT)'],
  ['Adyar', 'Thiruvanmiyur'],
  ['Navalur', 'Kelambakkam'],
];

// Standard realistic MTC seat map: 7 regular rows (2 left + aisle + 2 right) + 5-seat rear bench = 33 seats
export const BUS_SEAT_ROWS = [1, 2, 3, 4, 5, 6, 7].map((row) => ({
  row,
  left: [
    { id: `${row}A`, pos: 'Window', ladies: row <= 2 },
    { id: `${row}B`, pos: 'Aisle', ladies: row <= 2 },
  ],
  right: [
    { id: `${row}C`, pos: 'Aisle', ladies: false },
    { id: `${row}D`, pos: 'Window', ladies: false },
  ],
}));

export const BUS_BACK_ROW = [
  { id: '8A', pos: 'Back Window', ladies: false },
  { id: '8B', pos: 'Back Bench', ladies: false },
  { id: '8C', pos: 'Back Middle', ladies: false },
  { id: '8D', pos: 'Back Bench', ladies: false },
  { id: '8E', pos: 'Back Window', ladies: false },
];

export const ALL_BUS_SEAT_IDS = [
  ...BUS_SEAT_ROWS.flatMap((r) => [...r.left.map((s) => s.id), ...r.right.map((s) => s.id)]),
  ...BUS_BACK_ROW.map((s) => s.id),
];

export const SEAT_LAYOUT = BUS_SEAT_ROWS;

export function generateSeatLayout() {
  return SEAT_LAYOUT;
}

function hashPair(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i += 1) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

function addMinutes(timeStr, mins) {
  const [h, m] = timeStr.split(':').map(Number);
  const total = (h * 60 + m + mins) % (24 * 60);
  return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
}

function formatDuration(mins) {
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  if (h === 0) return `${m}m`;
  if (m === 0) return `${h}h`;
  return `${h}h ${m}m`;
}

// Low, authentic Chennai MTC fares! (Ordinary ₹5–₹15, Deluxe ₹10–₹20, AC/EV ₹20–₹40)
const OPERATOR_TEMPLATES = [
  { name: 'MTC Ordinary City Bus', type: 'Non-AC Ordinary (2+2)', baseFare: 5, perUnit: 2, maxFare: 15, rating: 4.1, amenities: ['Frequent Stop', 'Budget Fare'] },
  { name: 'MTC Deluxe City Link', type: 'Non-AC Deluxe (2+2)', baseFare: 10, perUnit: 2, maxFare: 20, rating: 4.3, amenities: ['Express Stop', 'Digital Pass'] },
  { name: 'MTC Electric Smart Bus', type: 'AC Electric EV', baseFare: 15, perUnit: 4, maxFare: 35, rating: 4.8, amenities: ['AC', 'Eco EV', 'USB Charging'] },
  { name: 'MTC AC Volvo Express', type: 'AC Low-Floor (2+2)', baseFare: 20, perUnit: 5, maxFare: 40, rating: 4.6, amenities: ['AC', 'Low-Floor', 'Live GPS'] },
  { name: 'MTC Rapid Mini Coach', type: 'Non-AC Express (2+2)', baseFare: 10, perUnit: 3, maxFare: 20, rating: 4.4, amenities: ['Fast Route', 'Digital Pass'] },
];

export function generateChennaiBusesForRoute(from, to) {
  if (!from || !to || from === to) return [];
  const seed = hashPair(`${from}::${to}`);
  const sameZone = AREA_TO_ZONE[from] === AREA_TO_ZONE[to];
  const baseMinutes = sameZone ? 20 + (seed % 20) : 35 + (seed % 40);
  const unitDistance = Math.max(1, Math.round(baseMinutes / 20));
  const departureSlots = ['06:15', '07:30', '09:00', '11:20', '14:10', '17:45', '19:30', '21:15'];
  const count = 4 + (seed % 2);
  const results = [];

  for (let i = 0; i < count; i += 1) {
    const tpl = OPERATOR_TEMPLATES[(seed + i) % OPERATOR_TEMPLATES.length];
    const dep = departureSlots[(seed + i * 2) % departureSlots.length];
    const clampedMins = Math.max(15, baseMinutes + (i % 3) * 6 - (tpl.type.includes('AC') ? 4 : 0));
    const rawFare = tpl.baseFare + unitDistance * tpl.perUnit;
    const fare = Math.min(tpl.maxFare, Math.max(5, Math.round(rawFare / 5) * 5));
    const bookedCount = 6 + ((seed + i * 5) % 12);
    const bookedSeats = ALL_BUS_SEAT_IDS.filter(
      (_, idx) => ((idx * 11 + seed + i * 5) % ALL_BUS_SEAT_IDS.length) < bookedCount
    ).slice(0, bookedCount);
    const routeTag = `${from.replace(/[^A-Z]/gi, '').slice(0, 2).toUpperCase()}${to.replace(/[^A-Z]/gi, '').slice(0, 2).toUpperCase()}`;

    results.push({
      scheduleId: `MTC-${routeTag}-${101 + i}`,
      operator: tpl.name,
      busType: tpl.type,
      from,
      to,
      departure: dep,
      arrival: addMinutes(dep, clampedMins),
      duration: formatDuration(clampedMins),
      fare,
      totalSeats: ALL_BUS_SEAT_IDS.length,
      availableSeats: ALL_BUS_SEAT_IDS.length - bookedSeats.length,
      bookedSeats,
      rating: Number((tpl.rating - (i === 4 ? 0.1 : 0)).toFixed(1)),
      amenities: tpl.amenities,
      isGenerated: true,
    });
  }

  return results.sort((a, b) => a.departure.localeCompare(b.departure));
}

// Low-cost curated Chennai MTC schedules
export const INITIAL_BUSES = [
  {
    scheduleId: 'MTC-101',
    operator: 'MTC Ordinary (21G)',
    busType: 'Non-AC Ordinary (2+2)',
    from: 'Broadway',
    to: 'Tambaram',
    departure: '06:30',
    arrival: '07:45',
    duration: '1h 15m',
    fare: 15,
    totalSeats: 33,
    availableSeats: 21,
    bookedSeats: ['1A', '2C', '3A', '3B', '4D', '5B', '5C', '6A', '7B', '8A', '8C', '8E'],
    rating: 4.3,
    amenities: ['Budget Fare', 'Frequent Stop'],
  },
  {
    scheduleId: 'MTC-102',
    operator: 'MTC Electric Smart Bus (570E)',
    busType: 'AC Electric EV',
    from: 'Koyambedu (CMBT)',
    to: 'Siruseri IT Park',
    departure: '07:15',
    arrival: '08:45',
    duration: '1h 30m',
    fare: 35,
    totalSeats: 33,
    availableSeats: 23,
    bookedSeats: ['1C', '2A', '2B', '4A', '5D', '6B', '7C', '7D', '8B', '8D'],
    rating: 4.8,
    amenities: ['AC', 'Eco EV', 'USB Charging'],
  },
  {
    scheduleId: 'MTC-103',
    operator: 'MTC Deluxe Link (27B)',
    busType: 'Non-AC Deluxe (2+2)',
    from: 'Koyambedu (CMBT)',
    to: 'T. Nagar',
    departure: '08:00',
    arrival: '08:35',
    duration: '35m',
    fare: 10,
    totalSeats: 33,
    availableSeats: 25,
    bookedSeats: ['1A', '2B', '3C', '4D', '5A', '6B', '7C', '8D'],
    rating: 4.4,
    amenities: ['Budget Fare', 'Digital Pass'],
  },
  {
    scheduleId: 'MTC-104',
    operator: 'MTC AC City Express (27B-AC)',
    busType: 'AC Low-Floor (2+2)',
    from: 'Koyambedu (CMBT)',
    to: 'T. Nagar',
    departure: '08:25',
    arrival: '08:55',
    duration: '30m',
    fare: 20,
    totalSeats: 33,
    availableSeats: 26,
    bookedSeats: ['1B', '3D', '4A', '5C', '6D', '7A', '8C'],
    rating: 4.7,
    amenities: ['AC', 'Low-Floor', 'Live GPS'],
  },
  {
    scheduleId: 'MTC-105',
    operator: 'MTC Airport AC Shuttle (S66)',
    busType: 'AC Volvo (2+2)',
    from: 'Chennai Central',
    to: 'Meenambakkam (Airport)',
    departure: '09:10',
    arrival: '10:05',
    duration: '55m',
    fare: 30,
    totalSeats: 33,
    availableSeats: 21,
    bookedSeats: ['1A', '1B', '2D', '3A', '3C', '4A', '4B', '5C', '6D', '7A', '8B', '8C'],
    rating: 4.7,
    amenities: ['AC', 'Luggage Rack', 'Live GPS'],
  },
  {
    scheduleId: 'MTC-106',
    operator: 'MTC KCBT Rapid Shuttle (K1)',
    busType: 'AC Electric EV',
    from: 'Kilambakkam (KCBT)',
    to: 'Broadway',
    departure: '10:00',
    arrival: '11:35',
    duration: '1h 35m',
    fare: 40,
    totalSeats: 33,
    availableSeats: 26,
    bookedSeats: ['1B', '2C', '3D', '4A', '6B', '7C', '8A'],
    rating: 4.8,
    amenities: ['AC', 'Eco EV', 'USB Charging'],
  },
  {
    scheduleId: 'MTC-107',
    operator: 'MTC OMR Express (M70)',
    busType: 'AC Low-Floor (2+2)',
    from: 'Koyambedu (CMBT)',
    to: 'Sholinganallur',
    departure: '08:30',
    arrival: '09:50',
    duration: '1h 20m',
    fare: 35,
    totalSeats: 33,
    availableSeats: 22,
    bookedSeats: ['1C', '1D', '2A', '3B', '4C', '5A', '5D', '6B', '7D', '8A', '8B'],
    rating: 4.5,
    amenities: ['AC', 'Live GPS'],
  },
  {
    scheduleId: 'MTC-108',
    operator: 'MTC Ordinary (23C)',
    busType: 'Non-AC Ordinary (2+2)',
    from: 'Anna Nagar',
    to: 'Adyar',
    departure: '11:00',
    arrival: '11:55',
    duration: '55m',
    fare: 10,
    totalSeats: 33,
    availableSeats: 24,
    bookedSeats: ['1A', '2B', '2C', '3D', '4A', '5B', '6C', '7A', '8D'],
    rating: 4.4,
    amenities: ['Budget Fare', 'Digital Pass'],
  },
  {
    scheduleId: 'MTC-109',
    operator: 'MTC West Rapid (40A)',
    busType: 'Non-AC Deluxe (2+2)',
    from: 'Avadi',
    to: 'Chennai Central',
    departure: '07:00',
    arrival: '08:10',
    duration: '1h 10m',
    fare: 15,
    totalSeats: 33,
    availableSeats: 25,
    bookedSeats: ['1D', '2A', '3B', '4C', '5D', '6A', '7B', '8C'],
    rating: 4.3,
    amenities: ['Express Stop', 'Budget Fare'],
  },
  {
    scheduleId: 'MTC-110',
    operator: 'MTC Velachery Link (V51)',
    busType: 'Non-AC Express (2+2)',
    from: 'Velachery',
    to: 'Siruseri IT Park',
    departure: '09:20',
    arrival: '10:15',
    duration: '55m',
    fare: 20,
    totalSeats: 33,
    availableSeats: 22,
    bookedSeats: ['1A', '1B', '2C', '3A', '3D', '4B', '4C', '5A', '6D', '7C', '8A'],
    rating: 4.5,
    amenities: ['Fast Route', 'Digital Pass'],
  },
];
