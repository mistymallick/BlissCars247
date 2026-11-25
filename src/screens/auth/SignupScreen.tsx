import React, { useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { Text } from '../../components/Text';
import { otpErrorMessage, requestOtp } from '../../auth/otp';
import { useAgreements } from '../../auth/useAgreements';
import { AgreementsConsent } from '../../components/AgreementsConsent';
import { AuthHeading } from '../../components/AuthHeading';
import { Button } from '../../components/Button';
import { FooterLink } from '../../components/FooterLink';
import { Notice } from '../../components/Notice';
import { PhoneField } from '../../components/PhoneField';
import { Screen } from '../../components/Screen';
import { TextField } from '../../components/TextField';
import { appForRole, ROLES } from '../../config/roles';
import type { AuthScreenProps } from '../../navigation/types';
import { colors } from '../../theme/colors';
import { normalizePkMobile } from '../../utils/phone';

type Errors = {
  name?: string;
  phone?: string;
  agreement?: string;
  // Not tied to one field, e.g. the code could not be sent.
  form?: string;
};

export function SignupScreen({ navigation, route }: AuthScreenProps<'Signup'>) {
  const { role, notice } = route.params;
  const app = appForRole(role);
  const copy = ROLES[role];
  const terms = useAgreements(app);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState(route.params.phone ?? '');
  const [agreed, setAgreed] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    if (terms.status !== 'ready') {
      return;
    }
    const trimmedName = name.trim();
    const national = normalizePkMobile(phone);
    const next: Errors = {};
    if (trimmedName.length < 2) {
      next.name = 'Enter your full name.';
    }
    if (!national) {
      next.phone = 'Enter a valid Pakistani mobile number, e.g. 0300 1234567.';
    }
    if (!agreed) {
      next.agreement = 'Please accept to continue.';
    }
    setErrors(next);
    if (!national || Object.keys(next).length > 0) {
      return;
    }

    setBusy(true);
    try {
      const ticket = await requestOtp(app, national);
      navigation.navigate(
        'Otp',
        ticket.registered
          ? {
              role,
              phone: national,
              mode: 'login',
              resendAt: ticket.resendAt,
              debugCode: ticket.debugCode,
              notice:
                'This number already has an account. Enter the code to log in.',
            }
          : {
              role,
              phone: national,
              mode: 'register',
              name: trimmedName,
              agreementIds: terms.agreements.map(agreement => agreement.id),
              resendAt: ticket.resendAt,
              debugCode: ticket.debugCode,
            },
      );
    } catch (failure) {
      setErrors({ form: otpErrorMessage(failure) });
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen
      onBack={() => navigation.goBack()}
      footer={
        <>
          {errors.form ? <Notice tone="error">{errors.form}</Notice> : null}
          <Button
            title="Continue"
            loading={busy}
            disabled={terms.status !== 'ready'}
            onPress={submit}
          />
          <FooterLink
            prompt="Already have an account?"
            action="Log in"
            onPress={() => navigation.replace('Login', { role })}
          />
        </>
      }
    >
      <AuthHeading
        role={role}
        title={copy.signupTitle}
        subtitle={copy.signupSubtitle}
      />
      {notice ? <Notice>{notice}</Notice> : null}
      <TextField
        label="Full name"
        placeholder="As on your CNIC"
        autoCapitalize="words"
        autoComplete="name"
        textContentType="name"
        returnKeyType="next"
        value={name}
        error={errors.name}
        onChangeText={text => {
          setName(text);
          setErrors(prev => ({ ...prev, name: undefined }));
        }}
      />
      <PhoneField
        returnKeyType="done"
        value={phone}
        error={errors.phone}
        onChangeText={text => {
          setPhone(text);
          setErrors(prev => ({ ...prev, phone: undefined, form: undefined }));
        }}
      />
      {copy.signupNote ? (
        <View style={styles.note}>
          <Text style={styles.noteText}>{copy.signupNote}</Text>
        </View>
      ) : null}

      {terms.status === 'loading' ? (
        <ActivityIndicator
          accessibilityLabel="Loading the terms"
          color={colors.primary}
          style={styles.loading}
        />
      ) : null}
      {terms.status === 'failed' ? (
        <>
          <Notice tone="error">
            We could not load the terms. {terms.error}
          </Notice>
          <Button title="Try again" variant="outline" onPress={terms.reload} />
        </>
      ) : null}
      {terms.status === 'ready' ? (
        <AgreementsConsent
          agreements={terms.agreements}
          checked={agreed}
          error={errors.agreement}
          onChange={value => {
            setAgreed(value);
            setErrors(prev => ({ ...prev, agreement: undefined }));
          }}
        />
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  note: {
    backgroundColor: colors.surface,
    borderLeftWidth: 3,
    borderLeftColor: colors.secondary,
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
  },
  noteText: {
    fontSize: 13,
    lineHeight: 19,
    color: colors.text,
  },
  loading: {
    marginVertical: 16,
  },
});
