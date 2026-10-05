import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { ROLES, type Role } from '../config/roles';
import { colors } from '../theme/colors';

type Props = {
  title: string;
  subtitle: string;
  role?: Role;
};

export function AuthHeading({ title, subtitle, role }: Props) {
  return (
    <View style={styles.wrapper}>
      {role ? (
        <View style={styles.pill}>
          <Text style={styles.pillText}>{ROLES[role].label} account</Text>
        </View>
      ) : null}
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
  pill: {
    alignSelf: 'flex-start',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 5,
    marginBottom: 14,
  },
  pillText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.primary,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: colors.secondary,
  },
  subtitle: {
    marginTop: 6,
    fontSize: 15,
    lineHeight: 21,
    color: colors.textMuted,
  },
});
