import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import { Text } from '../../components/Text';
import { login, register } from '../../api/auth';
import { errorMessage, isApiError } from '../../api/errors';
import { useAuth } from '../../auth/AuthContext';
import { forgetOtp, otpErrorMessage, requestOtp, toE164 } from '../../auth/otp';
import { AuthHeading } from '../../components/AuthHeading';
import { Button } from '../../components/Button';
import { FooterLink } from '../../components/FooterLink';
import { Notice } from '../../components/Notice';
import { OtpInput } from '../../components/OtpInput';
import { Screen } from '../../components/Screen';
import { appForRole } from '../../config/roles';
import type { AuthScreenProps } from '../../navigation/types';
import { colors } from '../../theme/colors';
import { formatPkMobile } from '../../utils/phone';

const CODE_LENGTH = 6;

const twoDigits = (value: number) => String(value).padStart(2, '0');

// The current time, ticking each second until `until` has passed.
function useNowUntil(until: number): number {
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    if (now >= until) {
      return undefined;
    }
    const timer = setTimeout(
      () => setNow(Date.now()),
      Math.min(1000, until - now),
    );
    return () => clearTimeout(timer);
  }, [now, until]);
  return now;
}

export function OtpScreen({ navigation, route }: AuthScreenProps<'Otp'>) {
  const { role, phone, name, agreementIds } = route.params;
  const app = appForRole(role);
  const { signIn } = useAuth();
  const [mode, setMode] = useState(route.params.mode);
  const [code, setCode] = useState('');
  const [resendAt, setResendAt] = useState(route.params.resendAt);
  const [debugCode, setDebugCode] = useState(route.params.debugCode);
  const [notice, setNotice] = useState(route.params.notice);
  const [error, setError] = useState<string>();
  const [busy, setBusy] = useState<'verify' | 'resend' | null>(null);
  const now = useNowUntil(resendAt);
  const secondsLeft = Math.max(0, Math.ceil((resendAt - now) / 1000));

  const backToSignup = (message: string) =>
    navigation.replace('Signup', { role, phone, notice: message });

  // Codes are branched on, never messages: see the API error table.
  const showFailure = (failure: unknown) => {
    if (isApiError(failure)) {
      switch (failure.code) {
        case 'otp_invalid': {
          const left = Number(failure.meta.attempts_remaining);
          setError(
            Number.isFinite(left)
              ? `${failure.message} ${left} ${
                  left === 1 ? 'attempt' : 'attempts'
                } left.`
              : failure.message,
          );
          return;
        }
        case 'otp_attempts_exceeded':
        case 'otp_expired':
          // The server's message already says to request a new code.
          forgetOtp();
          setError(failure.message);
          return;
        case 'account_exists':
          setMode('login');
          setNotice(
            'This number already has an account. Enter the code to log in.',
          );
          return;
        case 'account_not_found':
          backToSignup(
            'There is no account with this number yet. Create one to continue.',
          );
          return;
        case 'agreements_required':
        case 'agreement_not_current':
          backToSignup(
            'Our terms have changed. Please read and accept them again.',
          );
          return;
      }
    }
    setError(errorMessage(failure));
  };

  const verify = async () => {
    setBusy('verify');
    setError(undefined);
    setNotice(undefined);
    try {
      const result =
        mode === 'register'
          ? await register(app, {
              phone: toE164(phone),
              code,
              name,
              acceptedAgreementIds: agreementIds ?? [],
            })
          : await login(app, toE164(phone), code);
      forgetOtp();
      // Signed in: the navigator swaps this stack for the app.
      await signIn(role, result);
    } catch (failure) {
      setBusy(null);
      setCode('');
      showFailure(failure);
    }
  };

  const resend = async () => {
    setBusy('resend');
    setError(undefined);
    setNotice(undefined);
    try {
      const ticket = await requestOtp(app, phone, { fresh: true });
      setResendAt(ticket.resendAt);
      setDebugCode(ticket.debugCode);
      setCode('');
      setNotice('We sent a new code.');
    } catch (failure) {
      if (isApiError(failure, 'otp_resend_too_soon') && failure.retryAfter) {
        setResendAt(Date.now() + failure.retryAfter * 1000);
      }
      setError(otpErrorMessage(failure));
    } finally {
      setBusy(null);
    }
  };

  return (
    <Screen
      onBack={() => navigation.goBack()}
      footer={
        <>
          <Button
            title="Verify"
            loading={busy === 'verify'}
            disabled={code.length < CODE_LENGTH || busy === 'resend'}
            onPress={verify}
          />
          <FooterLink
            prompt="Wrong number?"
            action="Change it"
            onPress={() => navigation.goBack()}
          />
        </>
      }
    >
      <AuthHeading
        role={role}
        title="Verify your number"
        subtitle={`Enter the six-digit code sent to ${formatPkMobile(phone)}`}
      />
      {notice ? <Notice>{notice}</Notice> : null}
      {debugCode ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Fill in the staging code"
          onPress={() => setCode(debugCode)}
        >
          <Notice tone="warning">
            Staging code: {debugCode}. Tap to fill it in.
          </Notice>
        </Pressable>
      ) : null}
      <OtpInput
        value={code}
        onChange={value => {
          setCode(value);
          setError(undefined);
        }}
        length={CODE_LENGTH}
      />
      {error ? (
        <Text accessibilityLiveRegion="polite" style={styles.error}>
          {error}
        </Text>
      ) : null}
      {secondsLeft > 0 ? (
        <Text style={styles.resend}>
          Resend in {twoDigits(Math.floor(secondsLeft / 60))}:
          {twoDigits(secondsLeft % 60)}
        </Text>
      ) : (
        <Pressable
          accessibilityRole="button"
          disabled={busy !== null}
          hitSlop={8}
          onPress={resend}
        >
          <Text style={[styles.resend, styles.resendActive]}>
            {busy === 'resend' ? 'Sending…' : 'Resend code'}
          </Text>
        </Pressable>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  error: {
    marginTop: 12,
    fontSize: 13,
    lineHeight: 19,
    color: colors.error,
  },
  resend: {
    marginTop: 20,
    fontSize: 14,
    color: colors.textMuted,
  },
  resendActive: {
    color: colors.primary,
  },
});
