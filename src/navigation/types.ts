import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type {
  CompositeScreenProps,
  NavigatorScreenParams,
} from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { Role } from '../config/roles';

export type AuthStackParamList = {
  Welcome: undefined;
  Login: { role: Role };
  Signup: { role: Role };
  Otp: { role: Role; phone: string; name?: string; isNewAccount: boolean };
};

export type PassengerStackParamList = {
  PassengerHome: undefined;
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
