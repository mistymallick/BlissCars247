import React from 'react';
import type { BottomTabNavigationOptions } from '@react-navigation/bottom-tabs';
import { Icon, type IconName } from '../components/Icon';
import { colors } from '../theme/colors';
import { fonts } from '../theme/typography';

// Tab bar look shared by the passenger and driver apps.
export const tabBarScreenOptions: BottomTabNavigationOptions = {
  headerShown: false,
  tabBarActiveTintColor: colors.primary,
  tabBarInactiveTintColor: colors.textMuted,
  tabBarLabelStyle: { fontSize: 12, fontFamily: fonts.body },
  tabBarStyle: {
    borderTopColor: colors.borderStrong,
    backgroundColor: colors.background,
  },
  tabBarBadgeStyle: {
    backgroundColor: colors.primary,
    color: colors.white,
    fontSize: 11,
  },
};

// The active tab's icon is drawn with a heavier stroke as well as the colour.
export function tabIcon(name: IconName) {
  return ({ focused, color }: { focused: boolean; color: string }) => (
    <Icon
      name={name}
      color={color}
      size={24}
      strokeWidth={focused ? 2.4 : 1.8}
    />
  );
}
