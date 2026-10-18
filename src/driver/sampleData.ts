import type { DisciplineStep } from '../config/codeOfConduct';
import type {
  District,
  PayoutMethod,
  ServiceId,
} from '../config/driverRegistration';
import { addDays, addMonths, formatWeekdayDate, monthKey } from '../utils/date';
import type { DriverDocument } from './documents';
import type { Job } from './jobs';
import type { MonthStats } from './scorecard';

export type Warning = {
  id: string;
  step: DisciplineStep;
  rule: string;
  reason: string;
  issuedOn: Date;
};

export type StatementLine = { label: string; amount: number };

export type RecentJob = {
  id: string;
  service: ServiceId;
  when: string;
  title: string;
  amount?: number;
  note: string;
};

export type DriverData = {
  name: string;
  joinedOn: Date;
  vehicle: { model: string; colour: string; plate: string };
  services: ServiceId[];
  districts: District[];
  payout: { method: PayoutMethod; account: string };
  today: { earnings: number; jobs: number; onlineMinutes: number };
  week: { rides: number; complaints: number };
  // This month to date first, then completed months, newest first.
  months: MonthStats[];
  jobs: Job[];
  statement: StatementLine[];
  recentJobs: RecentJob[];
  documents: DriverDocument[];
  warnings: Warning[];
};

// Coordinates from Google Places for the sample locations.
const PLACES = {
  lalkurti: { latitude: 33.5802222, longitude: 73.0567611 },
  f8Markaz: { latitude: 33.7115769, longitude: 73.0397898 },
  saddar: { latitude: 33.5968788, longitude: 73.0528412 },
  airport: { latitude: 33.5564864, longitude: 72.8340621 },
  rootsCollege: { latitude: 33.6430052, longitude: 73.0684616 },
  blueLagoon: { latitude: 33.5885625, longitude: 73.0545625 },
  i8Markaz: { latitude: 33.6676974, longitude: 73.0752068 },
};

// Illustrative data in line with the specification wireframes, dated relative
// to today so it stays current. Replaced by the driver API.
export function sampleDriverData(today: Date): DriverData {
  const month = (offset: number) => monthKey(addMonths(today, offset));
  const day = (offset: number) => formatWeekdayDate(addDays(today, offset));

  return {
    name: 'Ali Khan',
    joinedOn: new Date(today.getFullYear(), today.getMonth() - 5, 4),
    vehicle: { model: 'Toyota Corolla', colour: 'White', plate: 'ABC-123' },
    services: ['taxi', 'rental', 'school', 'wedding', 'events'],
    districts: ['ict', 'rawalpindi'],
    payout: { method: 'jazzcash', account: '0300 ••• 4567' },
    today: { earnings: 4250, jobs: 4, onlineMinutes: 220 },
    week: { rides: 31, complaints: 0 },
    months: [
      {
        month: month(0),
        rides: 112,
        onTimeRides: 104,
        complaints: 1,
        acceptedRides: 115,
        driverCancellations: 2,
        fuelEfficiency: 13.2,
        fuelBenchmark: 14,
        rating: 4.9,
      },
      {
        month: month(-1),
        rides: 240,
        onTimeRides: 229,
        complaints: 2,
        acceptedRides: 246,
        driverCancellations: 9,
        fuelEfficiency: 12,
        fuelBenchmark: 14,
        rating: 4.7,
      },
      {
        month: month(-2),
        rides: 231,
        onTimeRides: 222,
        complaints: 1,
        acceptedRides: 236,
        driverCancellations: 5,
        fuelEfficiency: 13.6,
        fuelBenchmark: 14,
        rating: 4.4,
      },
      {
        month: month(-3),
        rides: 205,
        onTimeRides: 189,
        complaints: 3,
        acceptedRides: 212,
        driverCancellations: 6,
        fuelEfficiency: 13,
        fuelBenchmark: 14,
        rating: 4.6,
      },
    ],
    jobs: [
      {
        id: 'taxi-1',
        service: 'taxi',
        kind: 'offer',
        title: 'Lalkurti to F-8 Islamabad',
        when: 'Now',
        summary: '18 km · 29 min · pickup 3 km away',
        pay: 1450,
        payLabel: 'Rider offer',
        details: [
          { label: 'Rider', value: 'Nadia Ahmed · 4.8 rating' },
          { label: 'Pickup', value: 'Lalkurti, Rawalpindi · 3 km away' },
          { label: 'Destination', value: 'F-8 Islamabad' },
          { label: 'Trip', value: '18 km · 29 min' },
          { label: 'Passengers', value: '2 · main entrance' },
          { label: 'Payment', value: 'Cash' },
        ],
        stops: [
          { label: 'Pickup: Lalkurti', coordinate: PLACES.lalkurti },
          { label: 'Drop-off: F-8 Markaz', coordinate: PLACES.f8Markaz },
        ],
        responseSeconds: 45,
        fareLimits: { min: 1250, max: 1750 },
      },
      {
        id: 'taxi-2',
        service: 'taxi',
        kind: 'offer',
        title: 'Saddar to Islamabad International Airport',
        when: 'Now',
        summary: '31 km · 38 min · pickup 2 km away',
        pay: 2600,
        payLabel: 'Rider offer',
        details: [
          { label: 'Rider', value: 'Hamza Raza · 4.7 rating' },
          { label: 'Pickup', value: 'Saddar, Rawalpindi · 2 km away' },
          { label: 'Destination', value: 'Islamabad International Airport' },
          { label: 'Trip', value: '31 km · 38 min' },
          { label: 'Passengers', value: '1 · 2 suitcases' },
          { label: 'Payment', value: 'JazzCash' },
        ],
        stops: [
          { label: 'Pickup: Saddar', coordinate: PLACES.saddar },
          {
            label: 'Drop-off: Islamabad International Airport',
            coordinate: PLACES.airport,
          },
        ],
        responseSeconds: 60,
        fareLimits: { min: 2300, max: 3000 },
      },
      {
        id: 'rental-1',
        service: 'rental',
        kind: 'assignment',
        title: 'Rental with driver · Toyota Corolla',
        when: `${day(3)} · 10:00 AM`,
        summary: 'Airport arrival gate · 8 hours · 100 km',
        pay: 5000,
        payLabel: 'Driver pay',
        details: [
          { label: 'Customer', value: 'Nadia Ahmed · 3 passengers' },
          { label: 'Vehicle', value: 'Toyota Corolla · ABC-123' },
          { label: 'Meeting point', value: 'Airport arrival gate' },
          { label: 'Booked duty', value: '8 hours · 100 km included' },
          { label: 'Owner', value: 'Accepted' },
        ],
        stops: [
          {
            label: 'Meeting point: airport arrival gate',
            coordinate: PLACES.airport,
          },
        ],
        note: 'The booking is confirmed once the owner and you have both accepted. Any extra time or distance must be quoted and approved before it is charged.',
      },
      {
        id: 'school-1',
        service: 'school',
        kind: 'scheduled',
        title: 'Lalkurti to Roots College',
        when: 'Tomorrow · 7:15 AM',
        summary: '8 children · attendant Sara Malik',
        pay: 42000,
        payLabel: 'Monthly route pay',
        details: [
          { label: 'Route', value: 'Lalkurti to Roots College' },
          { label: 'Children', value: '8 on manifest' },
          { label: 'Attendant', value: 'Sara Malik' },
          { label: 'First pickup', value: '7:15 AM' },
          { label: 'Return pickup', value: '2:30 PM' },
        ],
        stops: [
          { label: 'First pickup: Lalkurti', coordinate: PLACES.lalkurti },
          { label: 'Roots College', coordinate: PLACES.rootsCollege },
        ],
        note: 'Route changes need control room approval. Wait up to five minutes at each stop, and never hand a child to an unnamed person.',
      },
      {
        id: 'wedding-1',
        service: 'wedding',
        kind: 'assignment',
        title: 'Baraat · Blue Lagoon',
        when: `${day(5)} · report 4:30 PM`,
        summary: 'Premium sedan · 5:00 PM to 11:00 PM',
        pay: 9000,
        payLabel: 'Driver pay',
        details: [
          { label: 'Function', value: 'Baraat' },
          { label: 'Venue', value: 'Blue Lagoon' },
          { label: 'Report time', value: '4:30 PM' },
          { label: 'Vehicle', value: 'Premium sedan (fleet)' },
          { label: 'Dress code', value: 'Black suit' },
          { label: 'Coordinator', value: 'Ahmed · on site' },
        ],
        stops: [{ label: 'Venue: Blue Lagoon', coordinate: PLACES.blueLagoon }],
        note: 'Before marking ready: vehicle cleaned and inspected, decoration approved, coordinator briefed.',
      },
      {
        id: 'events-1',
        service: 'events',
        kind: 'assignment',
        title: 'Corporate conference · Sedan 2 of 3',
        when: `${day(7)} · 7:30 AM`,
        summary: 'Pickup I-8 · return 6:00 to 8:00 PM',
        pay: 6500,
        payLabel: 'Driver pay',
        details: [
          { label: 'Event', value: 'Corporate conference' },
          { label: 'Your vehicle', value: 'Sedan 2 of 3' },
          { label: 'Pickup point', value: 'I-8 · 7:30 AM' },
          { label: 'Return window', value: '6:00 to 8:00 PM' },
          { label: 'Coordinator', value: 'Operations desk' },
        ],
        stops: [{ label: 'Pickup: I-8 Markaz', coordinate: PLACES.i8Markaz }],
        note: 'Passenger capacity must be respected.',
      },
      {
        id: 'corporate-1',
        service: 'corporate',
        kind: 'scheduled',
        title: 'I-8 to Blue Area · Acme Ltd.',
        when: 'Tomorrow · 7:00 AM',
        summary: '8 employees · 3 stops',
        pay: 3500,
        payLabel: 'Shift pay',
        details: [],
      },
    ],
    statement: [
      { label: 'Taxi fares, after platform fee', amount: 14500 },
      { label: 'Rental duty', amount: 5000 },
      { label: 'Platform fee on cash trips', amount: -650 },
      { label: 'Fuel card, partner station', amount: -550 },
    ],
    recentJobs: [
      {
        id: 'r1',
        service: 'taxi',
        when: 'Today',
        title: 'Blue Area to G-9 Markaz',
        amount: 1250,
        note: 'Fare PKR 1,450 less PKR 200 platform fee',
      },
      {
        id: 'r2',
        service: 'school',
        when: 'Yesterday',
        title: 'Lalkurti to Roots College',
        note: 'Paid with monthly route pay',
      },
      {
        id: 'r3',
        service: 'events',
        when: day(-2),
        title: 'Corporate dinner, F-9 Park',
        amount: 5000,
        note: 'Driver pay',
      },
      {
        id: 'r4',
        service: 'rental',
        when: day(-3),
        title: 'Rental with driver · 8 hours',
        amount: 5000,
        note: 'Driver pay',
      },
    ],
    documents: [
      {
        id: 'licence',
        label: 'Driving licence (LTV)',
        kind: 'expiry',
        date: addDays(today, 60),
      },
      {
        id: 'insurance',
        label: 'Vehicle insurance',
        kind: 'expiry',
        date: addDays(today, 45),
      },
      {
        id: 'police',
        label: 'Police character certificate',
        kind: 'review',
        date: addDays(today, 20),
      },
      {
        id: 'cng',
        label: 'CNG cylinder inspection',
        kind: 'expiry',
        date: addDays(today, 95),
      },
      {
        id: 'routePermitIct',
        label: 'Route permit (ICT)',
        kind: 'expiry',
        date: addDays(today, 145),
      },
      {
        id: 'routePermitRawalpindi',
        label: 'Route permit (Rawalpindi)',
        kind: 'expiry',
        date: addDays(today, 145),
      },
      {
        id: 'fitness',
        label: 'Fitness certificate',
        kind: 'expiry',
        date: addDays(today, 210),
      },
      {
        id: 'tokenTax',
        label: 'Token tax',
        kind: 'expiry',
        date: addDays(today, 255),
      },
    ],
    warnings: [
      {
        id: 'w1',
        step: 'verbal',
        rule: 'Punctuality',
        reason:
          'Arrived 12 minutes late to a booked pickup without messaging the passenger before the booked time.',
        issuedOn: addDays(today, -36),
      },
    ],
  };
}
