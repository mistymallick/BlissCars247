import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { DriverAppProvider, useDriverApp } from '../driver/DriverAppContext';
import { awaitingResponse, inboxJobs } from '../driver/jobs';
import { CodeOfConductScreen } from '../screens/driver/CodeOfConductScreen';
import { DocumentRenewalsScreen } from '../screens/driver/DocumentRenewalsScreen';
import { DriverHomeScreen } from '../screens/driver/DriverHomeScreen';
import { DriverProfileScreen } from '../screens/driver/DriverProfileScreen';
import { EarningsScreen } from '../screens/driver/EarningsScreen';
import { JobDetailScreen } from '../screens/driver/JobDetailScreen';
import { JobsScreen } from '../screens/driver/JobsScreen';
import { PerformanceScreen } from '../screens/driver/PerformanceScreen';
import { WarningsScreen } from '../screens/driver/WarningsScreen';
import { tabBarScreenOptions, tabIcon } from './tabBar';
import type { DriverAppStackParamList, DriverTabParamList } from './types';

const Tab = createBottomTabNavigator<DriverTabParamList>();
const Stack = createNativeStackNavigator<DriverAppStackParamList>();

const homeIcon = tabIcon('home');
const jobsIcon = tabIcon('jobs');
const earningsIcon = tabIcon('wallet');
const profileIcon = tabIcon('profile');

function DriverTabs() {
  const { driver, online, responses } = useDriverApp();
  const pending = awaitingResponse(
    inboxJobs(driver.jobs, { online, services: driver.services, responses }),
    responses,
  );

  return (
    <Tab.Navigator screenOptions={tabBarScreenOptions}>
      <Tab.Screen
        name="DriverHome"
        component={DriverHomeScreen}
        options={{ title: 'Home', tabBarIcon: homeIcon }}
      />
      <Tab.Screen
        name="DriverJobs"
        component={JobsScreen}
        options={{
          title: 'Jobs',
          tabBarIcon: jobsIcon,
          tabBarBadge: pending || undefined,
        }}
      />
      <Tab.Screen
        name="DriverEarnings"
        component={EarningsScreen}
        options={{ title: 'Earnings', tabBarIcon: earningsIcon }}
      />
      <Tab.Screen
        name="DriverProfile"
        component={DriverProfileScreen}
        options={{ title: 'Profile', tabBarIcon: profileIcon }}
      />
    </Tab.Navigator>
  );
}

export function DriverAppNavigator() {
  return (
    <DriverAppProvider>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="DriverTabs" component={DriverTabs} />
        <Stack.Screen name="JobDetail" component={JobDetailScreen} />
        <Stack.Screen name="Performance" component={PerformanceScreen} />
        <Stack.Screen name="Documents" component={DocumentRenewalsScreen} />
        <Stack.Screen name="Warnings" component={WarningsScreen} />
        <Stack.Screen name="CodeOfConduct" component={CodeOfConductScreen} />
      </Stack.Navigator>
    </DriverAppProvider>
  );
}
