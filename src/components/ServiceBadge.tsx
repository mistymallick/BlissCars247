import React from 'react';
import { StyleSheet, View } from 'react-native';
import type { ServiceId } from '../config/driverRegistration';
import { colors } from '../theme/colors';
import { Icon, type IconName } from './Icon';

export const SERVICE_ICONS: Record<ServiceId, IconName> = {
  taxi: 'taxi',
  rental: 'rental',
  corporate: 'corporate',
  school: 'school',
  wedding: 'wedding',
  events: 'events',
};

// A service's icon in a soft circle.
export function ServiceBadge({
  service,
  size = 40,
}: {
  service: ServiceId;
  size?: number;
}) {
  return (
    <View
      style={[
        styles.badge,
        { width: size, height: size, borderRadius: size / 2 },
      ]}
    >
      <Icon
        name={SERVICE_ICONS[service]}
        size={Math.round(size * 0.5)}
        color={colors.secondary}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.secondarySoft,
  },
});
