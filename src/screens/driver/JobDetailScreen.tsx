import React, { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from '../../components/Text';
import { AuthHeading } from '../../components/AuthHeading';
import { Button } from '../../components/Button';
import { Card } from '../../components/Card';
import { DetailRow } from '../../components/DetailRow';
import { FooterLink } from '../../components/FooterLink';
import { responseLabel } from '../../components/JobCard';
import { MapPreview } from '../../components/MapPreview';
import { Notice } from '../../components/Notice';
import { Screen } from '../../components/Screen';
import { StatusPill } from '../../components/StatusPill';
import { TextField } from '../../components/TextField';
import { serviceLabel } from '../../config/driverRegistration';
import { useDriverApp } from '../../driver/DriverAppContext';
import { type Job, validateCounter } from '../../driver/jobs';
import type { DriverAppScreenProps } from '../../navigation/types';
import { colors } from '../../theme/colors';
import { formatPkr } from '../../utils/money';
import { fonts } from '../../theme/typography';

const HEADINGS: Record<Job['kind'], { title: string; subtitle: string }> = {
  offer: {
    title: 'New taxi request',
    subtitle: "Accept the rider's fare or propose your own",
  },
  assignment: {
    title: 'Assignment',
    subtitle: 'Operations assigned you to this booking',
  },
  scheduled: {
    title: 'Scheduled duty',
    subtitle: 'Confirmed by operations',
  },
};

const formatSeconds = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;

export function JobDetailScreen({
  navigation,
  route,
}: DriverAppScreenProps<'JobDetail'>) {
  const { driver, responses, respond } = useDriverApp();
  const job = driver.jobs.find(item => item.id === route.params.jobId);
  const response = job ? responses[job.id] : undefined;
  const waiting = !!job && job.kind !== 'scheduled' && !response;

  // The response clock starts when the driver opens the request.
  const [secondsLeft, setSecondsLeft] = useState(job?.responseSeconds ?? 0);
  const [countering, setCountering] = useState(false);
  const [counter, setCounter] = useState('');
  const [counterError, setCounterError] = useState<string>();

  const timed = waiting && job?.kind === 'offer';
  useEffect(() => {
    if (!timed || !job) {
      return undefined;
    }
    if (secondsLeft === 0) {
      respond(job.id, { type: 'expired' });
      return undefined;
    }
    const timer = setTimeout(() => setSecondsLeft(s => s - 1), 1000);
    return () => clearTimeout(timer);
  }, [timed, secondsLeft, job, respond]);

  if (!job || response?.type === 'expired' || response?.type === 'declined') {
    return (
      <Screen
        onBack={() => navigation.goBack()}
        footer={
          <Button
            title="Back to jobs"
            variant="outline"
            onPress={() => navigation.goBack()}
          />
        }
      >
        <AuthHeading
          title={response?.type === 'declined' ? 'Declined' : 'Request expired'}
          subtitle={
            response?.type === 'declined'
              ? 'The job has gone back to operations.'
              : 'This request is no longer open. New requests appear in your inbox while you are online.'
          }
        />
      </Screen>
    );
  }

  const decline = () => {
    respond(job.id, { type: 'declined' });
    navigation.goBack();
  };

  const sendCounter = () => {
    if (!job.fareLimits) {
      return;
    }
    const result = validateCounter(counter, job.fareLimits);
    if ('error' in result) {
      setCounterError(result.error);
      return;
    }
    respond(job.id, { type: 'countered', amount: result.amount });
    setCountering(false);
  };

  let footer: React.ReactNode;
  if (!waiting) {
    footer = (
      <Button
        title="Back to jobs"
        variant="outline"
        onPress={() => navigation.goBack()}
      />
    );
  } else if (countering) {
    footer = (
      <>
        <Button title="Send counteroffer" onPress={sendCounter} />
        <View style={styles.gap} />
        <Button
          title="Cancel"
          variant="outline"
          onPress={() => {
            setCountering(false);
            setCounterError(undefined);
          }}
        />
      </>
    );
  } else if (job.kind === 'offer') {
    footer = (
      <>
        <Button
          title={`Accept ${formatPkr(job.pay)}`}
          onPress={() => respond(job.id, { type: 'accepted' })}
        />
        <View style={styles.gap} />
        <Button
          title="Counter"
          variant="outline"
          onPress={() => setCountering(true)}
        />
        <FooterLink prompt="Not for you?" action="Decline" onPress={decline} />
      </>
    );
  } else {
    footer = (
      <>
        <Button
          title="Accept assignment"
          onPress={() => respond(job.id, { type: 'accepted' })}
        />
        <FooterLink
          prompt="Can't make it?"
          action="Decline"
          onPress={decline}
        />
      </>
    );
  }

  const heading = HEADINGS[job.kind];

  return (
    <Screen onBack={() => navigation.goBack()} footer={footer}>
      <AuthHeading title={heading.title} subtitle={heading.subtitle} />

      <View style={styles.tags}>
        <StatusPill label={serviceLabel(job.service)} />
        {timed ? (
          <StatusPill
            label={`Respond in ${formatSeconds(secondsLeft)}`}
            tone={secondsLeft <= 10 ? 'error' : 'warning'}
          />
        ) : (
          <StatusPill
            label={responseLabel(job, response)}
            tone={waiting ? 'warning' : 'success'}
          />
        )}
      </View>

      {job.stops?.length ? (
        <MapPreview
          stops={job.stops}
          showRoute={job.stops.length > 1}
          accessibilityLabel={`Map of ${job.stops
            .map(stop => stop.label)
            .join(', ')}`}
        />
      ) : null}

      <Card>
        <Text style={styles.title}>{job.title}</Text>
        <Text style={styles.when}>{job.when}</Text>
        <View style={styles.payRow}>
          <Text style={styles.payLabel}>{job.payLabel}</Text>
          <Text style={styles.pay}>{formatPkr(job.pay)}</Text>
        </View>
      </Card>

      {response?.type === 'accepted' && job.kind === 'offer' ? (
        <Notice tone="success">
          Offer sent at {formatPkr(job.pay)}. The rider chooses between drivers;
          the trip is yours only once they select you.
        </Notice>
      ) : null}
      {response?.type === 'countered' ? (
        <Notice tone="success">
          Counteroffer of {formatPkr(response.amount)} sent. It expires with the
          request; the trip is yours only once the rider selects you.
        </Notice>
      ) : null}
      {response?.type === 'accepted' && job.kind === 'assignment' ? (
        <Notice tone="success">
          Accepted. Operations confirms the booking once every required party
          has accepted, and tells you of any change.
        </Notice>
      ) : null}

      {countering && job.fareLimits ? (
        <>
          <TextField
            label="Your fare (PKR)"
            placeholder={String(job.pay)}
            keyboardType="number-pad"
            maxLength={6}
            value={counter}
            error={counterError}
            onChangeText={text => {
              setCounter(text);
              setCounterError(undefined);
            }}
            onSubmitEditing={sendCounter}
          />
          <Text style={styles.hint}>
            Between {formatPkr(job.fareLimits.min)} and{' '}
            {formatPkr(job.fareLimits.max)}. Your counter expires with the
            request.
          </Text>
        </>
      ) : null}

      {job.details.length > 0 ? (
        <Card title="Details">
          {job.details.map((detail, index) => (
            <DetailRow
              key={detail.label}
              label={detail.label}
              value={detail.value}
              last={index === job.details.length - 1}
            />
          ))}
        </Card>
      ) : null}

      {job.note ? <Notice>{job.note}</Notice> : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  tags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 16,
  },
  title: {
    fontFamily: fonts.display,
    fontSize: 18,
    color: colors.secondary,
  },
  when: {
    marginTop: 4,
    fontSize: 14,
    color: colors.textMuted,
  },
  payRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    marginTop: 14,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: colors.borderStrong,
  },
  payLabel: {
    fontSize: 14,
    color: colors.textMuted,
  },
  pay: {
    fontFamily: fonts.display,
    fontSize: 24,
    color: colors.text,
  },
  hint: {
    marginTop: -4,
    marginBottom: 16,
    marginLeft: 4,
    fontSize: 12,
    lineHeight: 17,
    color: colors.textMuted,
  },
  gap: {
    height: 12,
  },
});
