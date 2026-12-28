export const PARKING_LOCATIONS = [
  {
    locationId: 'LOC-CEN',
    name: 'Chennai Central & Metro Hub',
    city: 'Central Chennai',
    address: 'Gate 2, EVR Periyar Salai',
    features: ['CCTV', '24/7 Security', 'Covered Roof', 'EV Chargers'],
  },
  {
    locationId: 'LOC-CMBT',
    name: 'Koyambedu CMBT Plaza',
    city: 'West Chennai',
    address: 'Level B1 & B2, North Wing',
    features: ['CCTV', 'Automated Entry', '24/7 Access'],
  },
  {
    locationId: 'LOC-TNR',
    name: 'T. Nagar Pondy Bazaar Deck',
    city: 'Central Chennai',
    address: 'Sir Thyagaraya Road, Multi-Level',
    features: ['CCTV', 'Covered Roof', 'EV Chargers'],
  },
  {
    locationId: 'LOC-VLC',
    name: 'Velachery MRTS & Mall Hub',
    city: 'South Chennai',
    address: '100 Feet Bypass Road, Velachery',
    features: ['Covered Roof', 'EV Chargers', '24/7 Security'],
  },
  {
    locationId: 'LOC-ANR',
    name: 'Anna Nagar Tower Metro Deck',
    city: 'West Chennai',
    address: '2nd Avenue, Near Tower Park',
    features: ['CCTV', 'Metro Direct Walk', 'EV Chargers'],
  },
  {
    locationId: 'LOC-MAA',
    name: 'Chennai Airport T1/T2 Deck',
    city: 'South Chennai',
    address: 'GST Road, Meenambakkam',
    features: ['24/7 Security', 'Valet Demo', 'Covered Roof'],
  },
  {
    locationId: 'LOC-OMR',
    name: 'Sholinganallur OMR Tech Deck',
    city: 'OMR & ECR',
    address: 'Old Mahabalipuram Road Junction',
    features: ['EV Chargers', 'CCTV', '24/7 Access'],
  },
  {
    locationId: 'LOC-KCBT',
    name: 'Kilambakkam KCBT Terminus',
    city: 'South Chennai',
    address: 'GST Road, Kilambakkam',
    features: ['CCTV', '24/7 Security', 'High Capacity'],
  },
  {
    locationId: 'LOC-TBM',
    name: 'Tambaram Railway Hub',
    city: 'South Chennai',
    address: 'East Tambaram Station Road',
    features: ['CCTV', '24/7 Access'],
  },
  {
    locationId: 'LOC-ADY',
    name: 'Adyar / Thiruvanmiyur Hub',
    city: 'South Chennai',
    address: 'LB Road, Near Signal',
    features: ['Covered Roof', 'EV Chargers'],
  },
  {
    locationId: 'LOC-PRR',
    name: 'Porur DLF Junction Deck',
    city: 'West Chennai',
    address: 'Mount Poonamallee Road',
    features: ['CCTV', 'Covered Roof'],
  },
  {
    locationId: 'LOC-GDY',
    name: 'Guindy Metro Transit Deck',
    city: 'South Chennai',
    address: 'Inner Ring Road, Guindy',
    features: ['Metro Direct Walk', 'EV Chargers', 'CCTV'],
  },
];

export const VEHICLE_TYPES = [
  { type: 'Two-Wheeler', hourlyRate: 5, label: 'Bike / Scooter' },
  { type: 'Car', hourlyRate: 15, label: 'Hatchback / Sedan' },
  { type: 'SUV', hourlyRate: 25, label: 'SUV / Van' },
  { type: 'EV', hourlyRate: 20, label: 'Electric Vehicle (Charging)' },
];

export const TIME_WINDOWS = [
  '06:00 - 10:00',
  '08:00 - 12:00',
  '10:00 - 14:00',
  '12:00 - 16:00',
  '14:00 - 18:00',
  '18:00 - 22:00',
  'Full Day (24h)',
];

function createSlotsForLocation(locationId, prefix, counts) {
  const slots = [];
  Object.entries(counts).forEach(([vehicleType, total]) => {
    const rate = VEHICLE_TYPES.find((v) => v.type === vehicleType)?.hourlyRate || 50;
    const typeCode =
      vehicleType === 'Two-Wheeler' ? 'B' : vehicleType === 'Car' ? 'C' : vehicleType === 'SUV' ? 'S' : 'E';
    for (let i = 1; i <= total; i += 1) {
      const isOccupied = (i + prefix.charCodeAt(0) + prefix.charCodeAt(1)) % 4 === 0;
      slots.push({
        slotId: `${prefix}-${typeCode}${String(i).padStart(2, '0')}`,
        locationId,
        label: `${typeCode}${String(i).padStart(2, '0')}`,
        vehicleType,
        timeWindow: 'Flexible (All Day)',
        status: isOccupied ? 'Occupied' : 'Available',
        fee: rate,
      });
    }
  });
  return slots;
}

export const INITIAL_PARKING_SLOTS = [
  ...createSlotsForLocation('LOC-CEN', 'CN', { 'Two-Wheeler': 8, Car: 12, SUV: 6, EV: 4 }),
  ...createSlotsForLocation('LOC-CMBT', 'KY', { 'Two-Wheeler': 8, Car: 10, SUV: 6, EV: 4 }),
  ...createSlotsForLocation('LOC-TNR', 'TN', { 'Two-Wheeler': 8, Car: 10, SUV: 4, EV: 4 }),
  ...createSlotsForLocation('LOC-VLC', 'VL', { 'Two-Wheeler': 6, Car: 10, SUV: 4, EV: 4 }),
  ...createSlotsForLocation('LOC-ANR', 'AN', { 'Two-Wheeler': 6, Car: 8, SUV: 4, EV: 4 }),
  ...createSlotsForLocation('LOC-MAA', 'AP', { 'Two-Wheeler': 6, Car: 12, SUV: 6, EV: 4 }),
  ...createSlotsForLocation('LOC-OMR', 'OM', { 'Two-Wheeler': 8, Car: 10, SUV: 4, EV: 6 }),
  ...createSlotsForLocation('LOC-KCBT', 'KC', { 'Two-Wheeler': 8, Car: 10, SUV: 6, EV: 4 }),
  ...createSlotsForLocation('LOC-TBM', 'TB', { 'Two-Wheeler': 6, Car: 8, SUV: 4, EV: 2 }),
  ...createSlotsForLocation('LOC-ADY', 'AD', { 'Two-Wheeler': 6, Car: 8, SUV: 4, EV: 4 }),
  ...createSlotsForLocation('LOC-PRR', 'PR', { 'Two-Wheeler': 6, Car: 8, SUV: 4, EV: 4 }),
  ...createSlotsForLocation('LOC-GDY', 'GD', { 'Two-Wheeler': 6, Car: 10, SUV: 4, EV: 4 }),
];
