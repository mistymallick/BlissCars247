import React from 'react';
import { StyleSheet, View } from 'react-native';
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
import { colors } from '../theme/colors';
import type { DriverAppStackParamList, DriverTabParamList } from './types';

const Tab = createBottomTabNavigator<DriverTabParamList>();
const Stack = createNativeStackNavigator<DriverAppStackParamList>();

// Text tabs as in the wireframes, with a bar marking the active one.
const renderIndicator = ({ focused }: { focused: boolean }) => (
  <View style={[styles.indicator, focused && styles.indicatorActive]} />
);

function DriverTabs() {
  const { driver, online, responses } = useDriverApp();
  const pending = awaitingResponse(
    inboxJobs(driver.jobs, { online, services: driver.services, responses }),
    responses,
  );

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarLabelStyle: styles.label,
        tabBarIcon: renderIndicator,
        tabBarStyle: styles.bar,
        tabBarBadgeStyle: styles.badge,
      }}
    >
      <Tab.Screen
        name="DriverHome"
        component={DriverHomeScreen}
        options={{ title: 'Home' }}
      />
      <Tab.Screen
        name="DriverJobs"
        component={JobsScreen}
        options={{ title: 'Jobs', tabBarBadge: pending || undefined }}
      />
      <Tab.Screen
        name="DriverEarnings"
        component={EarningsScreen}
        options={{ title: 'Earnings' }}
      />
      <Tab.Screen
        name="DriverProfile"
        component={DriverProfileScreen}
        options={{ title: 'Profile' }}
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

const styles = StyleSheet.create({
  bar: {
    borderTopColor: colors.borderStrong,
    backgroundColor: colors.background,
  },
  label: {
    fontSize: 12,
    fontWeight: '700',
  },
  indicator: {
    width: 22,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'transparent',
  },
  indicatorActive: {
    backgroundColor: colors.primary,
  },
  badge: {
    backgroundColor: colors.primary,
    color: colors.white,
    fontSize: 11,
  },
});
