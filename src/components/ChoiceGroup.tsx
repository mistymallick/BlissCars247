import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { Option } from '../config/driverRegistration';
import { colors } from '../theme/colors';

type Props<T extends string> = {
  label: string;
  options: Option<T>[];
  selected: T[];
  onSelect: (id: T) => void;
  multiple?: boolean;
  error?: string;
};

export function ChoiceGroup<T extends string>({
  label,
  options,
  selected,
  onSelect,
  multiple = false,
  error,
}: Props<T>) {
  return (
    <View style={styles.wrapper}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.row}>
        {options.map(option => {
          const active = selected.includes(option.id);
          return (
            <Pressable
              key={option.id}
              accessibilityRole={multiple ? 'checkbox' : 'radio'}
              accessibilityLabel={`${label}: ${option.label}`}
              accessibilityState={
                multiple ? { checked: active } : { selected: active }
              }
              onPress={() => onSelect(option.id)}
              style={[styles.chip, active && styles.chipActive]}
            >
              <Text style={[styles.chipText, active && styles.chipTextActive]}>
                {option.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    marginBottom: 12,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 8,
  },
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  chip: {
    borderWidth: 1.5,
    borderColor: colors.borderStrong,
    borderRadius: 999,
    backgroundColor: colors.background,
    paddingHorizontal: 16,
    paddingVertical: 9,
    marginRight: 8,
    marginBottom: 8,
  },
  chipActive: {
    borderColor: colors.primary,
    backgroundColor: colors.primary,
  },
  chipText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text,
  },
  chipTextActive: {
    color: colors.white,
  },
  error: {
    marginLeft: 4,
    fontSize: 12,
    color: colors.error,
  },
});
