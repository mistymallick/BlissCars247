import React from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { useAuth } from '../auth/AuthContext';
import { colors } from '../theme/colors';
import { formatPkMobile } from '../utils/phone';
import { Button } from './Button';
import { Screen } from './Screen';

const logo = require('../assets/images/logo.png');

type Props = {
  title: string;
  message: string;
};

// Stand-in landing screen until each role's real home is built.
export function HomePlaceholder({ title, message }: Props) {
  const { session, signOut } = useAuth();

  return (
    <Screen
      footer={<Button title="Sign out" variant="outline" onPress={signOut} />}
    >
      <View style={styles.center}>
        <Image
          accessibilityLabel="Blisscars247"
          source={logo}
          resizeMode="contain"
          style={styles.logo}
        />
        <Text accessibilityRole="header" style={styles.title}>
          {title}
        </Text>
        {session ? (
          <Text style={styles.account}>
            Signed in as {session.name ? `${session.name}, ` : ''}
            {formatPkMobile(session.phone)}
          </Text>
        ) : null}
        <Text style={styles.message}>{message}</Text>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logo: {
    width: 160,
    height: 86,
  },
  title: {
    marginTop: 24,
    fontSize: 24,
    fontWeight: '700',
    color: colors.secondary,
  },
  account: {
    marginTop: 8,
    fontSize: 14,
    color: colors.text,
    textAlign: 'center',
  },
  message: {
    marginTop: 8,
    fontSize: 14,
    lineHeight: 20,
    color: colors.textMuted,
    textAlign: 'center',
  },
});
