import React from 'react';
import { Alert } from 'react-native';
import { useAuth } from '../auth/AuthContext';
import { Button } from './Button';
import { FooterLink } from './FooterLink';

// Sign out of this phone, or of every phone signed in to the account.
export function SignOutFooter() {
  const { signOut } = useAuth();

  const confirmEverywhere = () =>
    Alert.alert(
      'Sign out everywhere?',
      'You will be signed out of Blisscars247 on every phone, including this one.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Sign out',
          style: 'destructive',
          onPress: () => signOut({ everywhere: true }),
        },
      ],
    );

  return (
    <>
      <Button title="Sign out" variant="outline" onPress={() => signOut()} />
      <FooterLink
        prompt="Lost a phone?"
        action="Sign out everywhere"
        onPress={confirmEverywhere}
      />
    </>
  );
}
