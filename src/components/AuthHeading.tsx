import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from './Text';
import { ROLES, type Role } from '../config/roles';
import { colors } from '../theme/colors';
import { fonts } from '../theme/typography';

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
    color: colors.primary,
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
