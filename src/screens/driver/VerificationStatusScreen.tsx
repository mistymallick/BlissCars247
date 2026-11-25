import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from '../../components/Text';
import { useAuth } from '../../auth/AuthContext';
import { AuthHeading } from '../../components/AuthHeading';
import { Button } from '../../components/Button';
import { Notice } from '../../components/Notice';
import { Screen } from '../../components/Screen';
import { SectionTitle } from '../../components/SectionTitle';
import { useDriverRegistration } from '../../driver/RegistrationContext';
import { colors } from '../../theme/colors';
import { fonts } from '../../theme/typography';

const STAGES = ['Submitted', 'Checked', 'Approved'];

const NEXT_STEPS = [
  'We verify your CNIC, licence and police certificate, and call both references.',
  'You complete training: route test, fare chart, booking process and the code of conduct.',
  'You drive 3 to 5 supervised rides, then start a 30-day probation period.',
];

export function VerificationStatusScreen() {
  const { signOut } = useAuth();
  const { draft, driver } = useDriverRegistration();
  const rejected = driver?.status === 'rejected';

  const checks = [
    { label: 'Identity', status: 'Received' },
    {
      label: 'Vehicle',
      status: draft.ownsVehicle ? 'Received' : 'Fleet vehicle',
    },
    { label: 'Safety training', status: 'Pending' },
  ];

  return (
    <Screen
      footer={
        <Button title="Sign out" variant="outline" onPress={() => signOut()} />
      }
    >
      <AuthHeading
        title="Verification status"
        subtitle="Your registration was submitted. You can go online once every check is approved."
      />
      {rejected ? (
        <Notice tone="error">
          Your registration was not approved.
          {driver?.status_reason ? ` ${driver.status_reason}` : ''} Contact
          Blisscars247 support to find out what to do next.
        </Notice>
      ) : null}
      <View style={styles.stages}>
        {STAGES.map((stage, index) => (
          <View key={stage} style={styles.stage}>
            <View style={[styles.dot, index === 0 && styles.dotDone]} />
            <Text style={styles.stageLabel}>{stage}</Text>
          </View>
        ))}
      </View>

      {checks.map(check => (
        <View key={check.label} style={styles.row}>
          <Text style={styles.rowLabel}>{check.label}</Text>
          <Text style={styles.rowStatus}>{check.status}</Text>
        </View>
      ))}

      <SectionTitle title="What happens next" />
      {NEXT_STEPS.map((step, index) => (
        <Text key={step} style={styles.next}>
          {index + 1}. {step}
        </Text>
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  stages: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  stage: {
    alignItems: 'center',
  },
  dot: {
    width: 14,
    height: 14,
    borderRadius: 7,
    borderWidth: 2,
    borderColor: colors.borderStrong,
    backgroundColor: colors.background,
    marginBottom: 6,
  },
  dotDone: {
    borderColor: colors.primary,
    backgroundColor: colors.primary,
  },
  stageLabel: {
    fontSize: 12,
    color: colors.textMuted,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderStrong,
  },
  rowLabel: {
    fontSize: 15,
    color: colors.textMuted,
  },
  rowStatus: {
    fontFamily: fonts.display,
    fontSize: 15,
    color: colors.text,
  },
  next: {
    fontSize: 14,
    lineHeight: 20,
    color: colors.text,
    marginBottom: 8,
  },
});
