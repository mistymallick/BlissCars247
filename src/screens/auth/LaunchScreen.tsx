import React from 'react';
import { ActivityIndicator, Image, StyleSheet, View } from 'react-native';
import { useAuth } from '../../auth/AuthContext';
import { Button } from '../../components/Button';
import { FooterLink } from '../../components/FooterLink';
import { Notice } from '../../components/Notice';
import { Screen } from '../../components/Screen';
import { colors } from '../../theme/colors';

const logo = require('../../assets/images/logo.png');

// While the saved session is checked, or when the server could not be
// reached to check it.
export function LaunchScreen() {
  const { state, retry, signOut } = useAuth();
  const error = state.status === 'unreachable' ? state.error : undefined;

  return (
    <Screen
      footer={
        error ? (
          <>
            <Button title="Try again" onPress={retry} />
            <FooterLink
              prompt="Want to use another account?"
              action="Sign out"
              onPress={() => signOut()}
            />
          </>
        ) : undefined
      }
    >
      <View style={styles.center}>
        <Image
          accessibilityLabel="Blisscars247"
          source={logo}
          resizeMode="contain"
          style={styles.logo}
        />
        {error ? (
          <Notice tone="error">{error}</Notice>
        ) : (
          <ActivityIndicator
            accessibilityLabel="Loading"
            color={colors.primary}
            size="large"
          />
        )}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'stretch',
  },
  logo: {
    width: 220,
    height: 119,
    alignSelf: 'center',
    marginBottom: 32,
  },
});
