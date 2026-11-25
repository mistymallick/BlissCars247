import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from './Text';
import { colors } from '../theme/colors';
import { fonts } from '../theme/typography';

type Props = {
  step: number;
  total: number;
  title: string;
  subtitle: string;
};

export function StepHeading({ step, total, title, subtitle }: Props) {
  return (
    <View style={styles.wrapper}>
      <Text style={styles.step}>
        Step {step} of {total}
      </Text>
      <View style={styles.bar}>
        {Array.from({ length: total }, (_, index) => (
          <View
            key={index}
            style={[styles.segment, index < step && styles.segmentDone]}
          />
        ))}
      </View>
      <Text accessibilityRole="header" style={styles.title}>
        {title}
      </Text>
      <Text style={styles.subtitle}>{subtitle}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    marginBottom: 24,
  },
  step: {
    fontSize: 12,
    color: colors.primary,
  },
  bar: {
    flexDirection: 'row',
    marginTop: 8,
    marginBottom: 16,
  },
  segment: {
    flex: 1,
    height: 4,
    borderRadius: 2,
    marginRight: 4,
    backgroundColor: colors.borderStrong,
  },
  segmentDone: {
    backgroundColor: colors.primary,
  },
  title: {
    fontFamily: fonts.display,
    fontSize: 28,
    color: colors.secondary,
  },
  subtitle: {
    marginTop: 6,
    fontSize: 15,
    lineHeight: 21,
    color: colors.textMuted,
  },
});
