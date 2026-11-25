import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from './Text';
import { colors } from '../theme/colors';
import { Icon, type IconName } from './Icon';

export type PlaceChip = {
  key: string;
  label: string;
  icon: IconName;
  onPress: () => void;
};

// One-tap places under a location field: current location, home, work.
export function PlaceChips({ chips }: { chips: PlaceChip[] }) {
  return (
    <View style={styles.row}>
      {chips.map(chip => (
        <Pressable
          key={chip.key}
          accessibilityRole="button"
          accessibilityLabel={chip.label}
          onPress={chip.onPress}
          style={({ pressed }) => [styles.chip, pressed && styles.pressed]}
        >
          <Icon name={chip.icon} size={16} color={colors.secondary} />
          <Text style={styles.label}>{chip.label}</Text>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: -4,
    marginBottom: 16,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 1.5,
    borderColor: colors.borderStrong,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 7,
    backgroundColor: colors.background,
  },
  pressed: {
    backgroundColor: colors.surface,
  },
  label: {
    fontSize: 13,
    color: colors.text,
  },
});
