import React, { useState } from 'react';
import { Image, StyleSheet, View } from 'react-native';
import { Text } from '../../components/Text';
import { useAuth } from '../../auth/AuthContext';
import { Button } from '../../components/Button';
import { Notice } from '../../components/Notice';
import { RoleCard } from '../../components/RoleCard';
import { Screen } from '../../components/Screen';
import { ROLE_ORDER, ROLES, type Role } from '../../config/roles';
import type { AuthScreenProps } from '../../navigation/types';
import { colors } from '../../theme/colors';
import { fonts } from '../../theme/typography';

const logo = require('../../assets/images/logo.png');

export function WelcomeScreen({ navigation }: AuthScreenProps<'Welcome'>) {
  const { state } = useAuth();
  const notice = state.status === 'signedOut' ? state.notice : undefined;
  const [role, setRole] = useState<Role>('passenger');

  return (
    <Screen
      footer={
        <>
          <Button
            title="Log in"
            onPress={() => navigation.navigate('Login', { role })}
          />
          <View style={styles.buttonGap} />
          <Button
            title="Create account"
            variant="outline"
            onPress={() => navigation.navigate('Signup', { role })}
          />
        </>
      }
    >
      <View style={styles.hero}>
        <Image
          accessibilityLabel="Blisscars247"
          source={logo}
          resizeMode="contain"
          style={styles.logo}
        />
        <Text style={styles.tagline}>One platform for every journey</Text>
        <Text style={styles.cities}>Islamabad and Rawalpindi</Text>
      </View>
      {notice ? <Notice tone="warning">{notice}</Notice> : null}

      <Text style={styles.sectionLabel}>How will you use Blisscars247?</Text>
      <View accessibilityRole="radiogroup">
        {ROLE_ORDER.map(option => (
          <RoleCard
            key={option}
            title={ROLES[option].label}
            description={ROLES[option].description}
            selected={option === role}
            onPress={() => setRole(option)}
          />
        ))}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: {
    alignItems: 'center',
    paddingTop: 24,
    paddingBottom: 32,
  },
  logo: {
    width: 220,
    height: 119,
  },
  tagline: {
    fontFamily: fonts.display,
    marginTop: 16,
    fontSize: 18,
    color: colors.secondary,
    textAlign: 'center',
  },
  cities: {
    marginTop: 4,
    fontSize: 13,
    color: colors.textMuted,
  },
  sectionLabel: {
    marginBottom: 12,
    fontSize: 15,
    color: colors.text,
  },
  buttonGap: {
    height: 12,
  },
});
