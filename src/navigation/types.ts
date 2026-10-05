import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { Role } from '../config/roles';

export type AuthStackParamList = {
  Welcome: undefined;
  Login: { role: Role };
  Signup: { role: Role };
  Otp: { role: Role; phone: string; name?: string };
};

export type PassengerStackParamList = {
  PassengerHome: undefined;
};

export type DriverStackParamList = {
  DriverHome: undefined;
};

export type AuthScreenProps<T extends keyof AuthStackParamList> =
  NativeStackScreenProps<AuthStackParamList, T>;
