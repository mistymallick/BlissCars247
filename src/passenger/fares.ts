import {
  type FareScale,
  OFFER_CEILING,
  OFFER_FLOOR,
} from '../config/taxiFares';

const roundToTen = (amount: number) => Math.round(amount / 10) * 10;

// Base + distance + time from the admin scale, to the nearest PKR 10 and never
// below the category minimum.
export function suggestedFare(
  scale: FareScale,
  distanceMeters: number,
  durationSeconds: number,
): number {
  const fare =
    scale.base +
    (scale.perKm * distanceMeters) / 1000 +
    (scale.perMinute * durationSeconds) / 60;
  return Math.max(scale.minimum, roundToTen(fare));
}

export type OfferLimits = { min: number; max: number };

export function offerLimits(suggested: number): OfferLimits {
  return {
    min: roundToTen(suggested * OFFER_FLOOR),
    max: roundToTen(suggested * OFFER_CEILING),
  };
}
