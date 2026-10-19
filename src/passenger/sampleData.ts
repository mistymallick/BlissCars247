import type { CategoryId } from '../config/taxiFares';
import { addDays, formatWeekdayDate } from '../utils/date';
import type {
  Booking,
  DriverOffer,
  PlaceStop,
  SavedPlace,
  WalletEntry,
} from './types';

// Coordinates from Google Places for the sample locations.
const PLACES = {
  lalkurti: { latitude: 33.5802222, longitude: 73.0567611 },
  blueArea: { latitude: 33.7181584, longitude: 73.071358 },
  centaurus: { latitude: 33.7077281, longitude: 73.0497919 },
  pims: { latitude: 33.7024554, longitude: 73.0541384 },
};

export type PassengerData = {
  name: string;
  savedPlaces: SavedPlace[];
  recentPlaces: PlaceStop[];
  walletBalance: number;
  walletEntries: WalletEntry[];
  bookings: Booking[];
};

// Illustrative data in line with the specification wireframes, dated relative
// to today. Replaced by the customer API.
export function samplePassengerData(today: Date): PassengerData {
  const day = (offset: number) => formatWeekdayDate(addDays(today, offset));

  return {
    name: 'Nadia Ahmed',
    savedPlaces: [
      {
        id: 'home',
        name: 'Home',
        label: 'Lalkurti, Rawalpindi',
        coordinate: PLACES.lalkurti,
      },
      {
        id: 'work',
        name: 'Work',
        label: 'Blue Area, Islamabad',
        coordinate: PLACES.blueArea,
      },
    ],
    recentPlaces: [
      {
        label: 'Centaurus Mall, F-8, Islamabad',
        coordinate: PLACES.centaurus,
      },
      { label: 'PIMS Hospital, G-8, Islamabad', coordinate: PLACES.pims },
    ],
    walletBalance: 2500,
    walletEntries: [
      {
        id: 'w1',
        label: 'Top-up from JazzCash',
        when: day(-2),
        amount: 3000,
      },
      {
        id: 'w2',
        label: 'Taxi: Saddar to Blue Area',
        when: day(-1),
        amount: -1450,
      },
      {
        id: 'w3',
        label: 'Refund: cancelled rental extra',
        when: day(-1),
        amount: 950,
      },
    ],
    bookings: [
      {
        id: 'b-wedding',
        service: 'wedding',
        title: 'Baraat · Blue Lagoon · 5 vehicles',
        when: day(9),
        status: 'awaitingBalance',
        amount: 97000,
        details: [
          { label: 'Advance paid', value: 'PKR 29,100' },
          { label: 'Balance due', value: '48 hours before the event' },
        ],
      },
      {
        id: 'b-rental',
        service: 'rental',
        title: 'Sedan · self-drive · Toyota Corolla ABC-123',
        when: `${day(3)} to ${day(5)}`,
        status: 'confirmed',
        amount: 36000,
        details: [
          { label: 'Includes', value: 'PKR 20,000 refundable deposit' },
        ],
      },
      {
        id: 'b-school',
        service: 'school',
        title: 'Ayesha Khan · Lalkurti to Roots College',
        when: 'Weekdays · 7:15 AM and 2:30 PM',
        status: 'activePlan',
        amount: 18000,
        amountNote: 'a month',
      },
      {
        id: 'b-taxi-1',
        service: 'taxi',
        title: 'Saddar to Blue Area',
        when: day(-1),
        status: 'completed',
        amount: 1450,
      },
      {
        id: 'b-taxi-2',
        service: 'taxi',
        title: 'Lalkurti to Centaurus Mall',
        when: day(-6),
        status: 'cancelled',
      },
    ],
  };
}

const DRIVERS: Record<CategoryId, Omit<DriverOffer, 'fare'>[]> = {
  economy: [
    {
      id: 'd1',
      name: 'Ali Khan',
      rating: 4.9,
      rides: 830,
      vehicle: 'Suzuki Cultus · White',
      plate: 'ABC-123',
      etaMinutes: 4,
    },
    {
      id: 'd2',
      name: 'Sara Malik',
      rating: 4.8,
      rides: 512,
      vehicle: 'Toyota Yaris · Grey',
      plate: 'LEB-4471',
      etaMinutes: 6,
    },
    {
      id: 'd3',
      name: 'Hamza Raza',
      rating: 4.9,
      rides: 1204,
      vehicle: 'Suzuki Swift · Red',
      plate: 'RIK-908',
      etaMinutes: 5,
    },
  ],
  comfort: [
    {
      id: 'd4',
      name: 'Ali Khan',
      rating: 4.9,
      rides: 830,
      vehicle: 'Toyota Corolla · White',
      plate: 'ABC-123',
      etaMinutes: 4,
    },
    {
      id: 'd5',
      name: 'Bilal Ahmed',
      rating: 4.7,
      rides: 356,
      vehicle: 'Honda Civic · Black',
      plate: 'ICT-2290',
      etaMinutes: 7,
    },
    {
      id: 'd6',
      name: 'Sara Malik',
      rating: 4.8,
      rides: 512,
      vehicle: 'Honda City · Grey',
      plate: 'LEB-4471',
      etaMinutes: 6,
    },
  ],
  xl: [
    {
      id: 'd7',
      name: 'Usman Tariq',
      rating: 4.8,
      rides: 640,
      vehicle: 'Toyota Innova · Silver',
      plate: 'RIA-5512',
      etaMinutes: 8,
    },
    {
      id: 'd8',
      name: 'Hamza Raza',
      rating: 4.9,
      rides: 1204,
      vehicle: 'Suzuki APV · White',
      plate: 'RIK-1410',
      etaMinutes: 9,
    },
  ],
};

// Replies to a taxi request, in the order they arrive: the first driver takes
// the rider's fare and the others counter a little higher.
export function sampleDriverOffers(
  category: CategoryId,
  fare: number,
): DriverOffer[] {
  const counters = [0, 50, 30];
  return DRIVERS[category].map((driver, index) => ({
    ...driver,
    fare: fare + (counters[index] ?? 0),
  }));
}
