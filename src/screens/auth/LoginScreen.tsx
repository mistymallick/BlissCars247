import React, { useState } from 'react';
import { StyleSheet, Text } from 'react-native';
import { AuthHeading } from '../../components/AuthHeading';
import { Button } from '../../components/Button';
import { FooterLink } from '../../components/FooterLink';
import { Screen } from '../../components/Screen';
import { TextField } from '../../components/TextField';
import { ROLES } from '../../config/roles';
import type { AuthScreenProps } from '../../navigation/types';
import { colors } from '../../theme/colors';
import { normalizePkMobile, PK_COUNTRY_CODE } from '../../utils/phone';

export function LoginScreen({ navigation, route }: AuthScreenProps<'Login'>) {
  const { role } = route.params;
  const copy = ROLES[role];
  const [phone, setPhone] = useState('');
  const [error, setError] = useState<string>();

  const submit = () => {
    const national = normalizePkMobile(phone);
    if (!national) {
      setError('Enter a valid Pakistani mobile number, e.g. 0300 1234567.');
      return;
    }
    navigation.navigate('Otp', { role, phone: national, isNewAccount: false });
  };

  return (
    <Screen
      onBack={() => navigation.goBack()}
      footer={
        <>
          <Button title="Continue" onPress={submit} />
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
      <TextField
        label="Country code"
        value={`${PK_COUNTRY_CODE} Pakistan`}
        editable={false}
      />
      <TextField
        label="Mobile number"
        placeholder="03XX XXX XXXX"
        keyboardType="phone-pad"
        autoComplete="tel"
        textContentType="telephoneNumber"
        maxLength={16}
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
