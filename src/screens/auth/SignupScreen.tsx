import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { AgreementCheckbox } from '../../components/AgreementCheckbox';
import { AuthHeading } from '../../components/AuthHeading';
import { Button } from '../../components/Button';
import { FooterLink } from '../../components/FooterLink';
import { Screen } from '../../components/Screen';
import { TextField } from '../../components/TextField';
import { ROLES } from '../../config/roles';
import type { AuthScreenProps } from '../../navigation/types';
import { colors } from '../../theme/colors';
import { normalizePkMobile, PK_COUNTRY_CODE } from '../../utils/phone';

type Errors = {
  name?: string;
  phone?: string;
  agreement?: string;
};

export function SignupScreen({ navigation, route }: AuthScreenProps<'Signup'>) {
  const { role } = route.params;
  const copy = ROLES[role];
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [agreed, setAgreed] = useState(false);
  const [errors, setErrors] = useState<Errors>({});

  const submit = () => {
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
    navigation.navigate('Otp', {
      role,
      phone: national,
      name: trimmedName,
      isNewAccount: true,
    });
  };

  return (
    <Screen
      onBack={() => navigation.goBack()}
      footer={
        <>
          <Button title="Continue" onPress={submit} />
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
        error={errors.phone}
        onChangeText={text => {
          setPhone(text);
          setErrors(prev => ({ ...prev, phone: undefined }));
        }}
      />
      {copy.signupNote ? (
        <View style={styles.note}>
          <Text style={styles.noteText}>{copy.signupNote}</Text>
        </View>
      ) : null}
      <AgreementCheckbox
        label={copy.agreement}
        checked={agreed}
        error={errors.agreement}
        onChange={value => {
          setAgreed(value);
          setErrors(prev => ({ ...prev, agreement: undefined }));
        }}
      />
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
});
