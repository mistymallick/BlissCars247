import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
} from 'react';
import type { LatLng } from 'react-native-maps';
import { useAuth } from '../auth/AuthContext';
import type { ServiceId } from '../config/driverRegistration';
import type { Route } from '../services/googleMaps';
import { normalizePkMobile } from '../utils/phone';
import { type PassengerData, samplePassengerData } from './sampleData';
import type {
  Booking,
  BookingStatus,
  DriverOffer,
  PaymentMethodId,
  PlaceStop,
  SupportCase,
  SupportCategory,
  TaxiTrip,
} from './types';

// The taxi request being put together across the booking screens.
export type TaxiDraft = {
  pickup?: PlaceStop;
  destination?: PlaceStop;
  route?: Route;
};

type PassengerAppValue = {
  data: PassengerData;
  name: string;
  phone: string;
  currentLocation?: LatLng;
  setCurrentLocation: (location: LatLng) => void;
  draft: TaxiDraft;
  updateDraft: (patch: Partial<TaxiDraft>) => void;
  paymentMethod: PaymentMethodId;
  setPaymentMethod: (method: PaymentMethodId) => void;
  bookings: Booking[];
  requestTaxi: (trip: Omit<TaxiTrip, 'pin'>) => string;
  acceptOffer: (bookingId: string, offer: DriverOffer) => void;
  cancelBooking: (bookingId: string) => void;
  addRequest: (request: {
    service: ServiceId;
    title: string;
    when: string;
    status: BookingStatus;
    details: { label: string; value: string }[];
  }) => string;
  supportCases: SupportCase[];
  createSupportCase: (
    category: SupportCategory,
    message: string,
    bookingId?: string,
  ) => SupportCase;
};

const PassengerAppContext = createContext<PassengerAppValue | null>(null);

// "Lalkurti, Rawalpindi, Pakistan" -> "Lalkurti".
const shortName = (label: string) => label.split(',')[0].trim();

const newPin = () => String(Math.floor(Math.random() * 10000)).padStart(4, '0');

// Passenger state lives in memory only until the customer API exists.
export function PassengerAppProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const { session } = useAuth();
  const [data] = useState(() => samplePassengerData(new Date()));
  const [currentLocation, setCurrentLocation] = useState<LatLng>();
  const [draft, setDraft] = useState<TaxiDraft>({});
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodId>('cash');
  const [bookings, setBookings] = useState<Booking[]>(data.bookings);
  const [supportCases, setSupportCases] = useState<SupportCase[]>([]);
  const counter = useRef(0);
  const nextNumber = () => ++counter.current;

  const updateDraft = useCallback(
    (patch: Partial<TaxiDraft>) => setDraft(prev => ({ ...prev, ...patch })),
    [],
  );

  const changeBooking = useCallback(
    (bookingId: string, change: (booking: Booking) => Booking) =>
      setBookings(prev =>
        prev.map(booking =>
          booking.id === bookingId ? change(booking) : booking,
        ),
      ),
    [],
  );

  // TODO: send requests, selections and cases to the customer API.
  const requestTaxi = useCallback((trip: Omit<TaxiTrip, 'pin'>) => {
    const id = `taxi-${nextNumber()}`;
    const booking: Booking = {
      id,
      service: 'taxi',
      title: `${shortName(trip.pickup.label)} to ${shortName(
        trip.destination.label,
      )}`,
      when: 'Now',
      status: 'searching',
      amount: trip.offer,
      taxi: { ...trip, pin: newPin() },
    };
    setBookings(prev => [booking, ...prev]);
    return id;
  }, []);

  const acceptOffer = useCallback(
    (bookingId: string, offer: DriverOffer) =>
      changeBooking(bookingId, booking => ({
        ...booking,
        status: 'driverAssigned',
        amount: offer.fare,
        taxi: booking.taxi && { ...booking.taxi, driver: offer },
      })),
    [changeBooking],
  );

  const cancelBooking = useCallback(
    (bookingId: string) =>
      changeBooking(bookingId, booking => ({
        ...booking,
        status: 'cancelled',
      })),
    [changeBooking],
  );

  const addRequest = useCallback<PassengerAppValue['addRequest']>(request => {
    const id = `${request.service}-${nextNumber()}`;
    setBookings(prev => [{ id, ...request }, ...prev]);
    return id;
  }, []);

  const createSupportCase = useCallback(
    (category: SupportCategory, message: string, bookingId?: string) => {
      const created: SupportCase = {
        id: `BC-${1000 + nextNumber()}`,
        category,
        message,
        bookingId,
      };
      setSupportCases(prev => [created, ...prev]);
      return created;
    },
    [],
  );

  const value = useMemo(
    () => ({
      data,
      name: session?.account.name || data.name,
      phone: normalizePkMobile(session?.account.phone ?? '') ?? '',
      currentLocation,
      setCurrentLocation,
      draft,
      updateDraft,
      paymentMethod,
      setPaymentMethod,
      bookings,
      requestTaxi,
      acceptOffer,
      cancelBooking,
      addRequest,
      supportCases,
      createSupportCase,
    }),
    [
      data,
      session?.account.name,
      session?.account.phone,
      currentLocation,
      draft,
      updateDraft,
      paymentMethod,
      bookings,
      requestTaxi,
      acceptOffer,
      cancelBooking,
      addRequest,
      supportCases,
      createSupportCase,
    ],
  );

  return (
    <PassengerAppContext.Provider value={value}>
      {children}
    </PassengerAppContext.Provider>
  );
}

export function usePassengerApp(): PassengerAppValue {
  const value = useContext(PassengerAppContext);
  if (!value) {
    throw new Error('usePassengerApp must be used inside PassengerAppProvider');
  }
  return value;
}

// Upcoming or in progress, as opposed to completed or cancelled.
export function isActiveBooking(booking: Booking): boolean {
  return booking.status !== 'completed' && booking.status !== 'cancelled';
}

// A taxi still being matched or on its way.
export function isLiveTaxi(booking: Booking): boolean {
  return (
    booking.service === 'taxi' &&
    (booking.status === 'searching' || booking.status === 'driverAssigned')
  );
}
