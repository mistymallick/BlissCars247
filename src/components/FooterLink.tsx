import React from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { colors } from '../theme/colors';

type Props = {
  prompt: string;
  action: string;
  onPress: () => void;
};

export function FooterLink({ prompt, action, onPress }: Props) {
  return (
    <Pressable
      accessibilityRole="link"
      hitSlop={8}
      onPress={onPress}
      style={styles.wrapper}
    >
      <Text style={styles.prompt}>
        {prompt} <Text style={styles.action}>{action}</Text>
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    alignItems: 'center',
    paddingTop: 16,
    paddingBottom: 4,
  },
  prompt: {
    fontSize: 14,
    color: colors.textMuted,
  },
  action: {
    fontWeight: '700',
    color: colors.primary,
  },
});
