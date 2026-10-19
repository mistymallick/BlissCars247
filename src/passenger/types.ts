import type { LatLng } from 'react-native-maps';
import type { ServiceId } from '../config/driverRegistration';
import type { CategoryId } from '../config/taxiFares';
import type { Route } from '../services/googleMaps';

export type PlaceStop = { label: string; coordinate: LatLng };

export type SavedPlaceId = 'home' | 'work';
export type SavedPlace = PlaceStop & { id: SavedPlaceId; name: string };

export type PaymentMethodId =
  | 'cash'
  | 'wallet'
  | 'jazzcash'
  | 'easypaisa'
  | 'card';

// A driver's reply to a taxi request: the rider's fare or a counteroffer.
export type DriverOffer = {
  id: string;
  name: string;
  rating: number;
  rides: number;
  vehicle: string;
  plate: string;
  etaMinutes: number;
  fare: number;
};

export type TaxiTrip = {
  pickup: PlaceStop;
  destination: PlaceStop;
  route: Route;
  category: CategoryId;
  passengers: number;
  note: string;
  offer: number;
  payment: PaymentMethodId;
  // Shown to the driver at pickup; the trip cannot start without it.
  pin: string;
  driver?: DriverOffer;
};

export type BookingStatus =
  | 'searching'
  | 'driverAssigned'
  | 'completed'
  | 'cancelled'
  | 'confirmed'
  | 'quoteRequested'
  | 'pendingApproval'
  | 'awaitingBalance'
  | 'activePlan';

export type Booking = {
  id: string;
  service: ServiceId;
  title: string;
  when: string;
  status: BookingStatus;
  amount?: number;
  amountNote?: string;
  details?: { label: string; value: string }[];
  taxi?: TaxiTrip;
};

export type WalletEntry = {
  id: string;
  label: string;
  when: string;
  amount: number;
};

export type SupportCategory =
  | 'safety'
  | 'payment'
  | 'lostItem'
  | 'trip'
  | 'other';

export type SupportCase = {
  id: string;
  category: SupportCategory;
  message: string;
  bookingId?: string;
};
