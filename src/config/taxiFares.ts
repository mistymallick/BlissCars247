// Everyday Taxi fare scale. Operations sets the real values in the admin
// portal; the numbers below are examples until then.

export type CategoryId = 'economy' | 'comfort' | 'xl';

export type FareScale = {
  base: number;
  perKm: number;
  perMinute: number;
  minimum: number;
};

export type TaxiCategory = {
  id: CategoryId;
  label: string;
  seats: number;
  description: string;
  scale: FareScale;
};

export const TAXI_CATEGORIES: TaxiCategory[] = [
  {
    id: 'economy',
    label: 'Economy',
    seats: 4,
    description: 'Suzuki Cultus, Toyota Yaris and similar',
    scale: { base: 300, perKm: 52, perMinute: 8, minimum: 400 },
  },
  {
    id: 'comfort',
    label: 'Comfort',
    seats: 4,
    description: 'Toyota Corolla, Honda Civic and similar',
    scale: { base: 400, perKm: 65, perMinute: 10, minimum: 550 },
  },
  {
    id: 'xl',
    label: 'XL',
    seats: 6,
    description: 'Seven-seaters for groups and luggage',
    scale: { base: 500, perKm: 80, perMinute: 12, minimum: 700 },
  },
];

// A rider's offer must stay within this share of the suggested fare. The
// exact floor and ceiling are still an open decision for the client.
export const OFFER_FLOOR = 0.85;
export const OFFER_CEILING = 1.5;
export const OFFER_STEP = 100;

// Cancelling after choosing a driver: free for this long, then a fee.
export const FREE_CANCEL_MINUTES = 2;
export const CANCELLATION_FEE = 100;
