import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type {
  CompositeScreenProps,
  NavigatorScreenParams,
} from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { Role } from '../config/roles';
import type { RequestServiceId } from '../config/serviceRequests';
import type { SavedPlaceId, SupportCategory } from '../passenger/types';

// `phone` is the 10-digit national number; `notice` explains why the user
// was sent to a screen.
export type AuthStackParamList = {
  Welcome: undefined;
  Login: { role: Role; phone?: string; notice?: string };
  Signup: { role: Role; phone?: string; notice?: string };
  Otp: {
    role: Role;
    phone: string;
    mode: 'login' | 'register';
    // Registration only.
    name?: string;
    agreementIds?: number[];
    // When the code may be resent, in ms since the epoch.
    resendAt: number;
    debugCode?: string;
    notice?: string;
  };
};

// Passengers: four tabs, with booking and help screens pushed over them.
export type PassengerTabParamList = {
  PassengerHome: undefined;
  PassengerBookings: undefined;
  PassengerWallet: undefined;
  PassengerProfile: undefined;
};

export type PassengerStackParamList = {
  PassengerTabs: NavigatorScreenParams<PassengerTabParamList> | undefined;
  TaxiRoute: { destination?: SavedPlaceId } | undefined;
  TaxiOffer: undefined;
  TaxiMatching: { bookingId: string };
  TaxiTrip: { bookingId: string };
  ServiceRequest: { service: RequestServiceId };
  HelpSafety: undefined;
  SupportRequest: { category?: SupportCategory } | undefined;
  EditProfile: undefined;
};

export type DriverStackParamList = {
  RegistrationPersonal: undefined;
  RegistrationLicence: undefined;
  RegistrationReferences: undefined;
  RegistrationVehicle: undefined;
  RegistrationDocuments: undefined;
  VerificationStatus: undefined;
};

export type AuthScreenProps<T extends keyof AuthStackParamList> =
  NativeStackScreenProps<AuthStackParamList, T>;

export type DriverScreenProps<T extends keyof DriverStackParamList> =
  NativeStackScreenProps<DriverStackParamList, T>;

// Approved drivers: four tabs, with detail screens pushed over them.
export type DriverTabParamList = {
  DriverHome: undefined;
  DriverJobs: undefined;
  DriverEarnings: undefined;
  DriverProfile: undefined;
};

export type DriverAppStackParamList = {
  DriverTabs: NavigatorScreenParams<DriverTabParamList> | undefined;
  JobDetail: { jobId: string };
  Performance: undefined;
  Documents: undefined;
  Warnings: undefined;
  CodeOfConduct: undefined;
};

export type DriverTabScreenProps<T extends keyof DriverTabParamList> =
  CompositeScreenProps<
    BottomTabScreenProps<DriverTabParamList, T>,
    NativeStackScreenProps<DriverAppStackParamList>
  >;

export type DriverAppScreenProps<T extends keyof DriverAppStackParamList> =
  NativeStackScreenProps<DriverAppStackParamList, T>;

export type PassengerTabScreenProps<T extends keyof PassengerTabParamList> =
  CompositeScreenProps<
    BottomTabScreenProps<PassengerTabParamList, T>,
    NativeStackScreenProps<PassengerStackParamList>
  >;

export type PassengerScreenProps<T extends keyof PassengerStackParamList> =
  NativeStackScreenProps<PassengerStackParamList, T>;
