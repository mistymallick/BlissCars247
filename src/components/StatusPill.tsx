import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from './Text';
import { colors } from '../theme/colors';

export type Tone = 'success' | 'warning' | 'error' | 'info' | 'neutral';

const TONES: Record<Tone, { ink: string; soft: string }> = {
  success: { ink: colors.successInk, soft: colors.successSoft },
  warning: { ink: colors.warningInk, soft: colors.warningSoft },
  error: { ink: colors.errorInk, soft: colors.errorSoft },
  info: { ink: colors.secondary, soft: colors.secondarySoft },
  neutral: { ink: colors.text, soft: colors.surface },
};

type Props = {
  label: string;
  tone?: Tone;
};

// Status is always spelled out in the label, never carried by colour alone.
export function StatusPill({ label, tone = 'neutral' }: Props) {
  const { ink, soft } = TONES[tone];
  return (
    <View style={[styles.pill, { backgroundColor: soft }]}>
      <View style={[styles.dot, { backgroundColor: ink }]} />
      <Text style={[styles.label, { color: ink }]}>{label}</Text>
    </View>
  );
}

export function toneColors(tone: Tone) {
  return TONES[tone];
}

const styles = StyleSheet.create({
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 6,
  },
  label: {
    fontSize: 12,
  },
});
