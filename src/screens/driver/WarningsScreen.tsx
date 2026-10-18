import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { AuthHeading } from '../../components/AuthHeading';
import { Button } from '../../components/Button';
import { Card } from '../../components/Card';
import { Notice } from '../../components/Notice';
import { Screen } from '../../components/Screen';
import { SectionTitle } from '../../components/SectionTitle';
import { StatusPill } from '../../components/StatusPill';
import { TextField } from '../../components/TextField';
import {
  DISCIPLINE_STEPS,
  IMMEDIATE_TERMINATION,
} from '../../config/codeOfConduct';
import { useDriverApp } from '../../driver/DriverAppContext';
import type { Warning } from '../../driver/sampleData';
import type { DriverAppScreenProps } from '../../navigation/types';
import { colors } from '../../theme/colors';
import { formatDate } from '../../utils/date';

const STEP_TITLES: Record<Warning['step'], string> = {
  verbal: 'Verbal warning',
  written: 'Written warning',
  suspension: 'Suspension',
  termination: 'Termination',
};

const MIN_APPEAL_LENGTH = 20;

function WarningCard({ warning }: { warning: Warning }) {
  const { appeals, submitAppeal } = useDriverApp();
  const appeal = appeals[warning.id];
  const [writing, setWriting] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState<string>();

  const submit = () => {
    if (message.trim().length < MIN_APPEAL_LENGTH) {
      setError('Explain what happened in a sentence or two.');
      return;
    }
    submitAppeal(warning.id, message.trim());
    setWriting(false);
  };

  return (
    <Card
      title={STEP_TITLES[warning.step]}
      aside={
        appeal ? (
          <StatusPill label="Appeal under review" tone="info" />
        ) : (
          <StatusPill label="On record" tone="warning" />
        )
      }
    >
      <Text style={styles.meta}>
        {formatDate(warning.issuedOn)} · Rule: {warning.rule}
      </Text>
      <Text style={styles.reason}>{warning.reason}</Text>

      {appeal ? (
        <>
          <Text style={styles.quote}>“{appeal}”</Text>
          <Text style={styles.meta}>
            An authorised reviewer will reply. The original decision stays on
            record until then.
          </Text>
        </>
      ) : writing ? (
        <View style={styles.form}>
          <TextField
            label="Appeal message"
            placeholder="What happened, and any evidence you have"
            multiline
            value={message}
            error={error}
            onChangeText={text => {
              setMessage(text);
              setError(undefined);
            }}
          />
          <Button title="Submit appeal" onPress={submit} />
        </View>
      ) : (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Appeal this warning"
          hitSlop={8}
          onPress={() => setWriting(true)}
          style={styles.link}
        >
          <Text style={styles.linkText}>Appeal this warning</Text>
        </Pressable>
      )}
    </Card>
  );
}

export function WarningsScreen({
  navigation,
}: DriverAppScreenProps<'Warnings'>) {
  const { driver } = useDriverApp();
  const reached = Math.max(
    -1,
    ...driver.warnings.map(w =>
      DISCIPLINE_STEPS.findIndex(step => step.id === w.step),
    ),
  );
  const suspended = driver.warnings.some(w => w.step === 'suspension');

  return (
    <Screen onBack={() => navigation.goBack()}>
      <AuthHeading
        title="Warnings and appeals"
        subtitle="See the reason for any warning and respond with evidence"
      />

      <Card>
        <StatusPill
          label={suspended ? 'Suspended' : 'No active suspension'}
          tone={suspended ? 'error' : 'success'}
        />
        <Text style={[styles.reason, styles.statusText]}>
          {suspended
            ? 'You cannot take jobs during a suspension.'
            : 'Your account is in good standing and can go online.'}
        </Text>
      </Card>

      <SectionTitle title="Warning history" />
      {driver.warnings.length === 0 ? (
        <Text style={styles.meta}>No warnings on record.</Text>
      ) : (
        driver.warnings.map(warning => (
          <WarningCard key={warning.id} warning={warning} />
        ))
      )}

      <SectionTitle
        title="Discipline steps"
        description="Breaking the code of conduct leads to these steps, in order."
      />
      <Card>
        {DISCIPLINE_STEPS.map((step, index) => (
          <View
            key={step.id}
            style={[
              styles.step,
              index === DISCIPLINE_STEPS.length - 1 && styles.stepLast,
            ]}
          >
            <View
              style={[
                styles.stepNumber,
                index <= reached && styles.stepReached,
              ]}
            >
              <Text
                style={[
                  styles.stepNumberText,
                  index <= reached && styles.stepReachedText,
                ]}
              >
                {index + 1}
              </Text>
            </View>
            <Text style={styles.stepLabel}>{step.label}</Text>
            {index === reached ? (
              <StatusPill label="Reached" tone="warning" />
            ) : null}
          </View>
        ))}
      </Card>
      <Notice tone="error">{IMMEDIATE_TERMINATION}</Notice>
    </Screen>
  );
}

const styles = StyleSheet.create({
  meta: {
    fontSize: 12,
    lineHeight: 17,
    color: colors.textMuted,
  },
  reason: {
    marginTop: 6,
    fontSize: 14,
    lineHeight: 20,
    color: colors.text,
  },
  statusText: {
    marginTop: 10,
  },
  quote: {
    marginTop: 10,
    marginBottom: 6,
    fontSize: 13,
    lineHeight: 19,
    fontStyle: 'italic',
    color: colors.text,
  },
  form: {
    marginTop: 12,
  },
  link: {
    marginTop: 12,
  },
  linkText: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.primary,
  },
  step: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderStrong,
  },
  stepLast: {
    borderBottomWidth: 0,
    paddingBottom: 0,
  },
  stepNumber: {
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 1.5,
    borderColor: colors.borderStrong,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  stepReached: {
    borderColor: colors.warning,
    backgroundColor: colors.warningSoft,
  },
  stepNumberText: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.textMuted,
  },
  stepReachedText: {
    color: colors.warningInk,
  },
  stepLabel: {
    flex: 1,
    fontSize: 14,
    color: colors.text,
  },
});
