import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet } from 'react-native';
import { Text } from './Text';
import { colors } from '../theme/colors';
import { fonts } from '../theme/typography';

type Props = {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'outline';
  disabled?: boolean;
  // Waiting on the action it started: shows a spinner and ignores presses.
  loading?: boolean;
};

export function Button({
  title,
  onPress,
  variant = 'primary',
  disabled = false,
  loading = false,
}: Props) {
  const outline = variant === 'outline';
  const inactive = disabled || loading;

  return (
    <Pressable
      accessibilityRole="button"
      // The spinner hides the title, so screen readers still get it.
      accessibilityLabel={loading ? title : undefined}
      accessibilityState={{ disabled: inactive, busy: loading }}
      disabled={inactive}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        outline ? styles.outline : styles.primary,
        pressed && styles.pressed,
        disabled && styles.disabled,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={outline ? colors.secondary : colors.white} />
      ) : (
        <Text style={[styles.label, outline && styles.outlineLabel]}>
          {title}
        </Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    height: 52,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  primary: {
    backgroundColor: colors.primary,
  },
  outline: {
    backgroundColor: colors.background,
    borderWidth: 1.5,
    borderColor: colors.secondary,
  },
  pressed: {
    opacity: 0.85,
  },
  disabled: {
    opacity: 0.45,
  },
  label: {
    fontFamily: fonts.display,
    color: colors.white,
    fontSize: 16,
  },
  outlineLabel: {
    color: colors.secondary,
  },
});
