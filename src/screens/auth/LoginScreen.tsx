import React, { useState } from 'react';
import { StyleSheet } from 'react-native';
import { Text } from '../../components/Text';
import { otpErrorMessage, requestOtp } from '../../auth/otp';
import { AuthHeading } from '../../components/AuthHeading';
import { Button } from '../../components/Button';
import { FooterLink } from '../../components/FooterLink';
import { Notice } from '../../components/Notice';
import { PhoneField } from '../../components/PhoneField';
import { Screen } from '../../components/Screen';
import { appForRole, ROLES } from '../../config/roles';
import type { AuthScreenProps } from '../../navigation/types';
import { colors } from '../../theme/colors';
import { normalizePkMobile } from '../../utils/phone';

export function LoginScreen({ navigation, route }: AuthScreenProps<'Login'>) {
  const { role, notice } = route.params;
  const copy = ROLES[role];
  const [phone, setPhone] = useState(route.params.phone ?? '');
  const [error, setError] = useState<string>();
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    const national = normalizePkMobile(phone);
    if (!national) {
      setError('Enter a valid Pakistani mobile number, e.g. 0300 1234567.');
      return;
    }
    setBusy(true);
    try {
      const ticket = await requestOtp(appForRole(role), national);
      if (ticket.registered) {
        navigation.navigate('Otp', {
          role,
          phone: national,
          mode: 'login',
          resendAt: ticket.resendAt,
          debugCode: ticket.debugCode,
        });
      } else {
        // The code is already on its way, and sign-up reuses it.
        navigation.replace('Signup', {
          role,
          phone: national,
          notice:
            'There is no account with this number yet. Create one to continue.',
        });
      }
    } catch (failure) {
      setError(otpErrorMessage(failure));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen
      onBack={() => navigation.goBack()}
      footer={
        <>
          <Button title="Continue" loading={busy} onPress={submit} />
          <FooterLink
            prompt="New to Blisscars247?"
            action="Create account"
            onPress={() => navigation.replace('Signup', { role })}
          />
        </>
      }
    >
      <AuthHeading
        role={role}
        title={copy.loginTitle}
        subtitle={copy.loginSubtitle}
      />
      {notice ? <Notice>{notice}</Notice> : null}
      <PhoneField
        returnKeyType="done"
        value={phone}
        error={error}
        onChangeText={text => {
          setPhone(text);
          setError(undefined);
        }}
        onSubmitEditing={submit}
      />
      <Text style={styles.note}>
        We will send a one-time code by SMS to verify this number.
      </Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  note: {
    marginTop: 4,
    fontSize: 13,
    lineHeight: 19,
    color: colors.textMuted,
  },
});
