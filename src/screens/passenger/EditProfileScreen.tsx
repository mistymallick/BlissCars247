import React, { useState } from 'react';
import { errorMessage, isApiError } from '../../api/errors';
import { updateCustomerProfile } from '../../api/profile';
import { useAuth } from '../../auth/AuthContext';
import { AuthHeading } from '../../components/AuthHeading';
import { Button } from '../../components/Button';
import { Notice } from '../../components/Notice';
import { Screen } from '../../components/Screen';
import { TextField } from '../../components/TextField';
import type { PassengerScreenProps } from '../../navigation/types';

type Errors = { name?: string; email?: string; form?: string };

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Name and email. The phone number cannot be changed here yet.
export function EditProfileScreen({
  navigation,
}: PassengerScreenProps<'EditProfile'>) {
  const { session, setAccount } = useAuth();
  const account = session?.account.type === 'customer' ? session.account : null;
  const [name, setName] = useState(account?.name ?? '');
  const [email, setEmail] = useState(account?.email ?? '');
  const [errors, setErrors] = useState<Errors>({});
  const [saving, setSaving] = useState(false);

  const save = async () => {
    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const next: Errors = {};
    if (trimmedName.length < 2) {
      next.name = 'Enter your full name.';
    }
    if (trimmedEmail && !EMAIL.test(trimmedEmail)) {
      next.email = 'Enter a valid email address, or leave it blank.';
    }
    setErrors(next);
    if (Object.keys(next).length > 0) {
      return;
    }

    setSaving(true);
    try {
      setAccount(
        await updateCustomerProfile({
          name: trimmedName,
          email: trimmedEmail || null,
        }),
      );
      navigation.goBack();
    } catch (failure) {
      setSaving(false);
      setErrors(
        isApiError(failure) && failure.isValidation
          ? {
              name: failure.fieldError('name'),
              email: failure.fieldError('email'),
            }
          : { form: errorMessage(failure) },
      );
    }
  };

  return (
    <Screen
      onBack={() => navigation.goBack()}
      footer={
        <>
          {errors.form ? <Notice tone="error">{errors.form}</Notice> : null}
          <Button title="Save" loading={saving} onPress={save} />
        </>
      }
    >
      <AuthHeading
        title="Edit profile"
        subtitle="Your name and email for bookings and receipts"
      />
      <TextField
        label="Full name"
        autoCapitalize="words"
        autoComplete="name"
        textContentType="name"
        value={name}
        error={errors.name}
        onChangeText={text => {
          setName(text);
          setErrors(prev => ({ ...prev, name: undefined }));
        }}
      />
      <TextField
        label="Email (optional)"
        placeholder="For receipts"
        keyboardType="email-address"
        autoCapitalize="none"
        autoComplete="email"
        textContentType="emailAddress"
        autoCorrect={false}
        value={email}
        error={errors.email}
        onChangeText={text => {
          setEmail(text);
          setErrors(prev => ({ ...prev, email: undefined }));
        }}
      />
    </Screen>
  );
}
