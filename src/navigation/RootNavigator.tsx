import React from 'react';
import { useAuth } from '../auth/AuthContext';
import { AuthNavigator } from './AuthNavigator';
import { DriverNavigator } from './DriverNavigator';
import { PassengerNavigator } from './PassengerNavigator';

// Signed-out users get the auth flow; signed-in users get their role's stack.
export function RootNavigator() {
  const { session } = useAuth();

  if (!session) {
    return <AuthNavigator />;
  }
  return session.role === 'driver' ? (
    <DriverNavigator />
  ) : (
    <PassengerNavigator />
  );
}
