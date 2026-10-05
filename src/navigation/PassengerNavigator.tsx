import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { PassengerHomeScreen } from '../screens/passenger/PassengerHomeScreen';
import type { PassengerStackParamList } from './types';

const Stack = createNativeStackNavigator<PassengerStackParamList>();

export function PassengerNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="PassengerHome" component={PassengerHomeScreen} />
    </Stack.Navigator>
  );
}
