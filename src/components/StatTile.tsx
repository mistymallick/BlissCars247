import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors } from '../theme/colors';

type Props = {
  label: string;
  value: string;
  note?: string;
};

export function StatTile({ label, value, note }: Props) {
  return (
    <View style={styles.tile}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>{value}</Text>
      {note ? <Text style={styles.note}>{note}</Text> : null}
    </View>
  );
}

// Lays tiles out side by side with an even gap.
export function StatRow({ children }: { children: React.ReactNode }) {
  return <View style={styles.row}>{children}</View>;
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 12,
  },
  tile: {
    flex: 1,
    borderWidth: 1.5,
    borderColor: colors.borderStrong,
    borderRadius: 14,
    backgroundColor: colors.surface,
    padding: 14,
  },
  label: {
    fontSize: 12,
    color: colors.textMuted,
  },
  value: {
    marginTop: 4,
    fontSize: 20,
    fontWeight: '700',
    color: colors.secondary,
  },
  note: {
    marginTop: 2,
    fontSize: 12,
    color: colors.textMuted,
  },
});
