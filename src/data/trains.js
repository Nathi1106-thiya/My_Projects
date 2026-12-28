// Comprehensive Chennai Metro, Suburban Rail & MRTS Stations
export const TRAIN_STATIONS = [
  'Chennai Central (CMRL/MAS)',
  'Egmore (MS)',
  'Chennai Beach (MSB)',
  'Chennai Fort',
  'Chennai Park (MPK)',
  'High Court Metro',
  'Mannadi Metro',
  'Washermenpet',
  'Sir Theagaraya College',
  'Tondiarpet',
  'New Washermenpet',
  'Tollgate',
  'Kaladipet',
  'Thiruvottiyur',
  'Wimco Nagar Depot',
  'LIC Metro',
  'Thousand Lights Metro',
  'AG-DMS Metro',
  'Teynampet Metro',
  'Nandanam Metro',
  'Saidapet (SP)',
  'Little Mount Metro',
  'Guindy (GDY)',
  'Alandur Metro',
  'St. Thomas Mount (STM)',
  'Nanganallur Road Metro',
  'Meenambakkam Airport (MAA)',
  'Kilpauk Metro',
  'Pachaiyappa’s College',
  'Shenoy Nagar',
  'Anna Nagar East Metro',
  'Anna Nagar Tower Metro',
  'Thirumangalam Metro',
  'Koyambedu Metro',
  'CMBT Metro',
  'Arumbakkam Metro',
  'Vadapalani Metro',
  'Ashok Nagar Metro',
  'Ekkattuthangal Metro',
  'Pazhavanthangal',
  'Meenambakkam Suburban',
  'Tirusulam',
  'Pallavaram (PV)',
  'Chromepet (CMP)',
  'Tambaram Sanatorium',
  'Tambaram (TBM)',
  'Perungalathur',
  'Vandalur',
  'Urappakkam',
  'Guduvanchery',
  'Potheri',
  'Maraimalai Nagar',
  'Chengalpattu Jn (CGL)',
  'Chintadripet',
  'Chepauk',
  'Triplicane',
  'Light House',
  'Thirumayilai (Mylapore)',
  'Mandaveli MRTS',
  'Greenways Road',
  'Kotturpuram',
  'Kasturba Nagar',
  'Indira Nagar',
  'Thiruvanmiyur MRTS',
  'Taramani MRTS',
  'Perungudi MRTS',
  'Velachery (VLCY)',
  'Perambur (PER)',
  'Villivakkam',
  'Korattur',
  'Pattaravakkam',
  'Ambattur (ABU)',
  'Thirumullaivoyal',
  'Annanur',
  'Avadi (AVD)',
  'Hindu College',
  'Pattabiram',
  'Thiruvallur (TRL)',
  'Mambalam (T. Nagar)',
  'Kodambakkam (KKM)',
  'Nungambakkam (NBK)',
  'Chetpet (MSC)',
];

export const POPULAR_CHENNAI_TRAIN_ROUTES = [
  ['Chennai Central (CMRL/MAS)', 'Meenambakkam Airport (MAA)'],
  ['Chennai Beach (MSB)', 'Tambaram (TBM)'],
  ['Chennai Beach (MSB)', 'Velachery (VLCY)'],
  ['Koyambedu Metro', 'Guindy (GDY)'],
  ['Anna Nagar East Metro', 'Alandur Metro'],
  ['Chennai Central (CMRL/MAS)', 'Avadi (AVD)'],
];

// Train coach layouts:
// - 'metro': Longitudinal side-facing bench seats + center standing aisle + doors (realistic CMRL!)
// - 'rail': 2+2 / 2+3 commuter bay seating with windows & driver cab!
export function getCoachesForTrain(train, selectedClassCode) {
  const isMetro =
    train?.trainName?.toLowerCase().includes('metro') ||
    selectedClassCode === 'QR' ||
    selectedClassCode === 'TP';
  if (isMetro) {
    return [
      { id: 'M1', name: 'M1 • Women / Driver Car', layout: 'metro', isWomen: true, hasDriverCab: true },
      { id: 'M2', name: 'M2 • Standard Coach', layout: 'metro', isWomen: false, hasDriverCab: false },
      { id: 'M3', name: 'M3 • Standard Coach', layout: 'metro', isWomen: false, hasDriverCab: false },
      { id: 'M4', name: 'M4 • Rear Coach', layout: 'metro', isWomen: false, hasDriverCab: false, isRear: true },
    ];
  }
  const prefix = selectedClassCode === 'AC' ? 'A' : selectedClassCode === 'FC' ? 'F' : 'D';
  return [
    { id: `${prefix}1`, name: `${prefix}1 • Front Motor Car`, layout: 'rail', hasDriverCab: true },
    { id: `${prefix}2`, name: `${prefix}2 • Mid Coach`, layout: 'rail', hasDriverCab: false },
    { id: `${prefix}3`, name: `${prefix}3 • Mid Coach`, layout: 'rail', hasDriverCab: false },
    { id: `${prefix}4`, name: `${prefix}4 • Rear Coach`, layout: 'rail', hasDriverCab: false, isRear: true },
  ];
}

// Generate deterministic booked seats for a coach
export function getBookedSeatsForCoach(scheduleId, coachId, allSeatIds) {
  let seed = 0;
  const key = `${scheduleId}::${coachId}`;
  for (let i = 0; i < key.length; i += 1) {
    seed = (seed * 31 + key.charCodeAt(i)) % 997;
  }
  return allSeatIds.filter((_, idx) => (idx * 7 + seed) % 10 < 3);
}

// Precomputed Metro longitudinal seats (12 left + 12 right = 24 seats per coach)
export const METRO_COACH_SEATS = {
  left: Array.from({ length: 12 }, (_, i) => ({
    id: `L${i + 1}`,
    label: `L${i + 1}`,
    pos: i < 2 ? 'Priority / Window' : 'Side Bench',
    priority: i < 2,
  })),
  right: Array.from({ length: 12 }, (_, i) => ({
    id: `R${i + 1}`,
    label: `R${i + 1}`,
    pos: i < 2 ? 'Senior / Window' : 'Side Bench',
    priority: i < 2,
  })),
};

// Precomputed Rail / EMU 2+2 bay rows (8 rows x 4 seats = 32 seats per coach)
export const RAIL_COACH_ROWS = [1, 2, 3, 4, 5, 6, 7, 8].map((row) => ({
  row,
  facing: row % 2 === 1 ? 'forward' : 'backward',
  left: [
    { id: `${row}A`, pos: 'Window', ladies: row <= 1 },
    { id: `${row}B`, pos: 'Aisle', ladies: row <= 1 },
  ],
  right: [
    { id: `${row}C`, pos: 'Aisle', ladies: false },
    { id: `${row}D`, pos: 'Window', ladies: false },
  ],
}));

function hashStationPair(str) {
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

// Low, authentic Chennai Metro / EMU / MRTS fares!
export function generateChennaiTrainsForRoute(from, to) {
  if (!from || !to || from === to) return [];
  const seed = hashStationPair(`${from}::${to}`);
  const minsBase = 16 + (seed % 32);
  const deps = ['06:05', '07:20', '08:45', '10:30', '13:15', '17:10', '19:40'];

  const templates = [
    { prefix: 'CMRL', name: 'Chennai Metro Rapid (Demo)', isMetro: true, fareBase: 10 },
    { prefix: 'EMU-F', name: 'Suburban Fast EMU (Demo)', isMetro: false, fareBase: 5 },
    { prefix: 'MRTS', name: 'Chennai MRTS Link (Demo)', isMetro: false, fareBase: 5 },
    { prefix: 'EMU-O', name: 'Suburban City Local (Demo)', isMetro: false, fareBase: 5 },
  ];

  return templates.map((tpl, i) => {
    const dep = deps[(seed + i * 2) % deps.length];
    const dur = Math.max(12, minsBase + (tpl.isMetro ? -4 : 5) + i * 2);
    const metroFare = Math.min(35, Math.max(10, Math.round((tpl.fareBase + dur * 0.55) / 5) * 5));
    const emuFare = Math.min(10, Math.max(5, Math.round((5 + dur * 0.12) / 5) * 5));

    return {
      scheduleId: `${tpl.prefix}-${(seed % 900) + i}`,
      trainNumber: tpl.isMetro ? `M-${10 + (seed % 80)}` : `${40100 + ((seed + i * 17) % 890)}`,
      trainName: tpl.name,
      from,
      to,
      departure: dep,
      arrival: addMinutes(dep, dur),
      duration: `${dur}m`,
      days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
      classes: tpl.isMetro
        ? [
            { code: 'QR', label: 'Metro Standard', demoFare: metroFare, available: 60, status: 'Available' },
            { code: 'TP', label: 'Metro Fast Pass', demoFare: Math.min(45, metroFare + 10), available: 35, status: 'Available' },
          ]
        : [
            { code: '2S', label: 'Second Class EMU', demoFare: emuFare, available: 85, status: 'Available' },
            { code: 'FC', label: 'First Class EMU', demoFare: Math.min(35, emuFare + 20), available: 24, status: 'Available' },
            { code: 'AC', label: 'AC Coach (Demo)', demoFare: Math.min(45, emuFare + 30), available: 18, status: 'Available' },
          ],
      isGenerated: true,
    };
  });
}

export const INITIAL_TRAINS = [
  {
    scheduleId: 'TRN-201',
    trainNumber: 'CMRL-B1',
    trainName: 'Blue Line Airport Metro (Demo)',
    from: 'Chennai Central (CMRL/MAS)',
    to: 'Meenambakkam Airport (MAA)',
    departure: '06:10',
    arrival: '06:48',
    duration: '38m',
    days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    classes: [
      { code: 'QR', label: 'Metro Standard', demoFare: 25, available: 64, status: 'Available' },
      { code: 'TP', label: 'Metro Fast Pass', demoFare: 35, available: 32, status: 'Available' },
    ],
  },
  {
    scheduleId: 'TRN-202',
    trainNumber: '40105',
    trainName: 'Beach – Tambaram Fast EMU (Demo)',
    from: 'Chennai Beach (MSB)',
    to: 'Tambaram (TBM)',
    departure: '07:25',
    arrival: '08:15',
    duration: '50m',
    days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    classes: [
      { code: '2S', label: 'Second Class EMU', demoFare: 10, available: 90, status: 'Available' },
      { code: 'FC', label: 'First Class EMU', demoFare: 25, available: 24, status: 'Available' },
      { code: 'AC', label: 'AC Coach (Demo)', demoFare: 40, available: 18, status: 'Available' },
    ],
  },
  {
    scheduleId: 'TRN-203',
    trainNumber: '41012',
    trainName: 'MRTS Velachery Express (Demo)',
    from: 'Chennai Beach (MSB)',
    to: 'Velachery (VLCY)',
    departure: '08:00',
    arrival: '08:42',
    duration: '42m',
    days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    classes: [
      { code: '2S', label: 'Second Class', demoFare: 5, available: 75, status: 'Available' },
      { code: 'FC', label: 'First Class', demoFare: 20, available: 18, status: 'Available' },
    ],
  },
  {
    scheduleId: 'TRN-204',
    trainNumber: 'CMRL-G4',
    trainName: 'Green Line Metro Direct (Demo)',
    from: 'Koyambedu Metro',
    to: 'Guindy (GDY)',
    departure: '09:15',
    arrival: '09:38',
    duration: '23m',
    days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    classes: [
      { code: 'QR', label: 'Metro Standard', demoFare: 20, available: 56, status: 'Available' },
      { code: 'TP', label: 'Metro Fast Pass', demoFare: 30, available: 26, status: 'Available' },
    ],
  },
  {
    scheduleId: 'TRN-205',
    trainNumber: '43008',
    trainName: 'West Line Avadi Local (Demo)',
    from: 'Chennai Central (CMRL/MAS)',
    to: 'Avadi (AVD)',
    departure: '17:30',
    arrival: '18:18',
    duration: '48m',
    days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    classes: [
      { code: '2S', label: 'Second Class EMU', demoFare: 5, available: 88, status: 'Available' },
      { code: 'FC', label: 'First Class EMU', demoFare: 20, available: 20, status: 'Available' },
    ],
  },
];
