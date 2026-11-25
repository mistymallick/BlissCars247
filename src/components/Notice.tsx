import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from './Text';
import { colors } from '../theme/colors';
import { type Tone, toneColors } from './StatusPill';

type Props = {
  children: React.ReactNode;
  tone?: Tone;
};

// A highlighted explanation: a coloured edge on a light step of the same hue.
export function Notice({ children, tone = 'info' }: Props) {
  const { ink, soft } = toneColors(tone);
  return (
    <View
      style={[styles.notice, { backgroundColor: soft, borderLeftColor: ink }]}
    >
      <Text style={styles.text}>{children}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  notice: {
    borderLeftWidth: 3,
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
  },
  text: {
    fontSize: 13,
    lineHeight: 19,
    color: colors.text,
  },
});
