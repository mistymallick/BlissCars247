import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors } from '../theme/colors';

type Props = {
  label: string;
  value: string;
  // Bolder, larger value for a total line.
  strong?: boolean;
  last?: boolean;
};

export function DetailRow({
  label,
  value,
  strong = false,
  last = false,
}: Props) {
  return (
    <View style={[styles.row, last && styles.last]}>
      <Text style={[styles.label, strong && styles.labelStrong]}>{label}</Text>
      <Text style={[styles.value, strong && styles.valueStrong]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingVertical: 11,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderStrong,
  },
  last: {
    borderBottomWidth: 0,
    paddingBottom: 0,
  },
  label: {
    flex: 1,
    marginRight: 12,
    fontSize: 14,
    color: colors.textMuted,
  },
  labelStrong: {
    fontWeight: '700',
    color: colors.text,
  },
  value: {
    flexShrink: 1,
    maxWidth: '62%',
    textAlign: 'right',
    fontSize: 14,
    fontWeight: '700',
    color: colors.text,
  },
  valueStrong: {
    fontSize: 16,
    color: colors.secondary,
  },
});
