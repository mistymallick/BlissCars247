import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { useAuth } from '../../auth/AuthContext';
import { AuthHeading } from '../../components/AuthHeading';
import { Button } from '../../components/Button';
import { FooterLink } from '../../components/FooterLink';
import { OtpInput } from '../../components/OtpInput';
import { Screen } from '../../components/Screen';
import type { AuthScreenProps } from '../../navigation/types';
import { colors } from '../../theme/colors';
import { formatPkMobile } from '../../utils/phone';

const CODE_LENGTH = 6;
const RESEND_SECONDS = 45;

export function OtpScreen({ navigation, route }: AuthScreenProps<'Otp'>) {
  const { role, phone, name, isNewAccount } = route.params;
  const { signIn } = useAuth();
  const [code, setCode] = useState('');
  const [secondsLeft, setSecondsLeft] = useState(RESEND_SECONDS);

  useEffect(() => {
    if (secondsLeft === 0) {
      return undefined;
    }
    const timer = setTimeout(() => setSecondsLeft(s => s - 1), 1000);
    return () => clearTimeout(timer);
  }, [secondsLeft]);

  // TODO: verify the code with the OTP API. Until then any six digits sign in.
  const verify = () => signIn({ role, phone, name, isNewAccount });

  return (
    <Screen
      onBack={() => navigation.goBack()}
      footer={
        <>
          <Button
            title="Verify"
            disabled={code.length < CODE_LENGTH}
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
      <OtpInput value={code} onChange={setCode} length={CODE_LENGTH} />
      {secondsLeft > 0 ? (
        <Text style={styles.resend}>
          Resend in 00:{String(secondsLeft).padStart(2, '0')}
        </Text>
      ) : (
        <Pressable
          accessibilityRole="button"
          hitSlop={8}
          onPress={() => setSecondsLeft(RESEND_SECONDS)}
        >
          <Text style={[styles.resend, styles.resendActive]}>Resend code</Text>
        </Pressable>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  resend: {
    marginTop: 20,
    fontSize: 14,
    color: colors.textMuted,
  },
  resendActive: {
    fontWeight: '700',
    color: colors.primary,
  },
});
