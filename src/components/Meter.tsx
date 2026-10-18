import React from 'react';
import { StyleSheet, View } from 'react-native';
import { type Tone, toneColors } from './StatusPill';

type Props = {
  // 0 to 1.
  value: number;
  tone?: Tone;
  accessibilityLabel: string;
};

// Progress against a limit. The track is a light step of the fill's hue.
export function Meter({ value, tone = 'info', accessibilityLabel }: Props) {
  const { ink, soft } = toneColors(tone);
  const clamped = Math.max(0, Math.min(1, value));
  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={accessibilityLabel}
      accessibilityValue={{ min: 0, max: 100, now: Math.round(clamped * 100) }}
      style={[styles.track, { backgroundColor: soft }]}
    >
      <View
        style={[
          styles.fill,
          { width: `${clamped * 100}%`, backgroundColor: ink },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    height: 8,
    borderRadius: 4,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: 4,
  },
});
