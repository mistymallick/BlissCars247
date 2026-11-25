import React from 'react';
import { useAuth } from '../auth/AuthContext';
import { AgreementsUpdateScreen } from '../screens/auth/AgreementsUpdateScreen';
import { LaunchScreen } from '../screens/auth/LaunchScreen';
import { AuthNavigator } from './AuthNavigator';
import { DriverNavigator } from './DriverNavigator';
import { PassengerNavigator } from './PassengerNavigator';

// Signed-out users get the auth flow; signed-in users get their role's stack,
// once any updated legal documents are accepted.
export function RootNavigator() {
  const { state } = useAuth();

  switch (state.status) {
    case 'restoring':
    case 'unreachable':
      return <LaunchScreen />;
    case 'signedOut':
      return <AuthNavigator />;
    case 'signedIn':
      if (state.session.pendingAgreements.length > 0) {
        return <AgreementsUpdateScreen />;
      }
      return state.session.role === 'driver' ? (
        <DriverNavigator />
      ) : (
        <PassengerNavigator />
      );
  }
}
