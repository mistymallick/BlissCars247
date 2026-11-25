import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useAuth } from '../auth/AuthContext';
import {
  DriverRegistrationProvider,
  useDriverRegistration,
} from '../driver/RegistrationContext';
import { DocumentsScreen } from '../screens/driver/registration/DocumentsScreen';
import { LicenceScreen } from '../screens/driver/registration/LicenceScreen';
import { PersonalDetailsScreen } from '../screens/driver/registration/PersonalDetailsScreen';
import { ReferencesScreen } from '../screens/driver/registration/ReferencesScreen';
import { VehicleScreen } from '../screens/driver/registration/VehicleScreen';
import { VerificationStatusScreen } from '../screens/driver/VerificationStatusScreen';
import { DriverAppNavigator } from './DriverAppNavigator';
import type { DriverStackParamList } from './types';

const Stack = createNativeStackNavigator<DriverStackParamList>();

// Drivers fill in the registration steps, then wait on the status screen.
function DriverStack() {
  const { submitted } = useDriverRegistration();

  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {submitted ? (
        <Stack.Screen
          name="VerificationStatus"
          component={VerificationStatusScreen}
        />
      ) : (
        <>
          <Stack.Screen
            name="RegistrationPersonal"
            component={PersonalDetailsScreen}
          />
          <Stack.Screen name="RegistrationLicence" component={LicenceScreen} />
          <Stack.Screen
            name="RegistrationReferences"
            component={ReferencesScreen}
          />
          <Stack.Screen name="RegistrationVehicle" component={VehicleScreen} />
          <Stack.Screen
            name="RegistrationDocuments"
            component={DocumentsScreen}
          />
        </>
      )}
    </Stack.Navigator>
  );
}

// Approved drivers get the driver app. Everyone else registers, or waits on
// the status screen once their profile is complete.
export function DriverNavigator() {
  const { session } = useAuth();
  const account = session?.account;

  if (account?.type === 'driver' && account.status === 'approved') {
    return <DriverAppNavigator />;
  }
  return (
    <DriverRegistrationProvider>
      <DriverStack />
    </DriverRegistrationProvider>
  );
}
