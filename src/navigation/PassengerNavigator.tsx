import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import {
  isLiveTaxi,
  PassengerAppProvider,
  usePassengerApp,
} from '../passenger/PassengerAppContext';
import { BookingsScreen } from '../screens/passenger/BookingsScreen';
import { EditProfileScreen } from '../screens/passenger/EditProfileScreen';
import { HelpSafetyScreen } from '../screens/passenger/HelpSafetyScreen';
import { PassengerHomeScreen } from '../screens/passenger/PassengerHomeScreen';
import { PassengerProfileScreen } from '../screens/passenger/PassengerProfileScreen';
import { ServiceRequestScreen } from '../screens/passenger/ServiceRequestScreen';
import { SupportRequestScreen } from '../screens/passenger/SupportRequestScreen';
import { TaxiMatchingScreen } from '../screens/passenger/TaxiMatchingScreen';
import { TaxiOfferScreen } from '../screens/passenger/TaxiOfferScreen';
import { TaxiRouteScreen } from '../screens/passenger/TaxiRouteScreen';
import { TaxiTripScreen } from '../screens/passenger/TaxiTripScreen';
import { WalletScreen } from '../screens/passenger/WalletScreen';
import { tabBarScreenOptions, tabIcon } from './tabBar';
import type { PassengerStackParamList, PassengerTabParamList } from './types';

const Tab = createBottomTabNavigator<PassengerTabParamList>();
const Stack = createNativeStackNavigator<PassengerStackParamList>();

const homeIcon = tabIcon('home');
const bookingsIcon = tabIcon('bookings');
const walletIcon = tabIcon('wallet');
const profileIcon = tabIcon('profile');

function PassengerTabs() {
  const { bookings } = usePassengerApp();
  const live = bookings.filter(isLiveTaxi).length;

  return (
    <Tab.Navigator screenOptions={tabBarScreenOptions}>
      <Tab.Screen
        name="PassengerHome"
        component={PassengerHomeScreen}
        options={{ title: 'Home', tabBarIcon: homeIcon }}
      />
      <Tab.Screen
        name="PassengerBookings"
        component={BookingsScreen}
        options={{
          title: 'Bookings',
          tabBarIcon: bookingsIcon,
          tabBarBadge: live || undefined,
        }}
      />
      <Tab.Screen
        name="PassengerWallet"
        component={WalletScreen}
        options={{ title: 'Wallet', tabBarIcon: walletIcon }}
      />
      <Tab.Screen
        name="PassengerProfile"
        component={PassengerProfileScreen}
        options={{ title: 'Profile', tabBarIcon: profileIcon }}
      />
    </Tab.Navigator>
  );
}

export function PassengerNavigator() {
  return (
    <PassengerAppProvider>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="PassengerTabs" component={PassengerTabs} />
        <Stack.Screen name="TaxiRoute" component={TaxiRouteScreen} />
        <Stack.Screen name="TaxiOffer" component={TaxiOfferScreen} />
        <Stack.Screen name="TaxiMatching" component={TaxiMatchingScreen} />
        <Stack.Screen name="TaxiTrip" component={TaxiTripScreen} />
        <Stack.Screen name="ServiceRequest" component={ServiceRequestScreen} />
        <Stack.Screen name="HelpSafety" component={HelpSafetyScreen} />
        <Stack.Screen name="SupportRequest" component={SupportRequestScreen} />
        <Stack.Screen name="EditProfile" component={EditProfileScreen} />
      </Stack.Navigator>
    </PassengerAppProvider>
  );
}
