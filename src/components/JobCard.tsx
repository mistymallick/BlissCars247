import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from './Text';
import { serviceLabel } from '../config/driverRegistration';
import type { Job, JobResponse } from '../driver/jobs';
import { colors } from '../theme/colors';
import { formatPkr } from '../utils/money';
import { StatusPill } from './StatusPill';
import { fonts } from '../theme/typography';

type Props = {
  job: Job;
  response?: JobResponse;
  onPress: () => void;
};

export function responseLabel(job: Job, response?: JobResponse): string {
  if (!response) {
    if (job.kind === 'scheduled') {
      return 'Confirmed';
    }
    return job.kind === 'offer'
      ? `Respond within ${job.responseSeconds ?? 0} s`
      : 'Awaiting your response';
  }
  switch (response.type) {
    case 'accepted':
      return job.kind === 'offer'
        ? 'Offer sent · waiting for rider'
        : 'Accepted';
    case 'countered':
      return `Counter ${formatPkr(response.amount)} sent · waiting for rider`;
    case 'declined':
      return 'Declined';
    case 'expired':
      return 'Expired';
  }
}

export function JobCard({ job, response, onPress }: Props) {
  const service = serviceLabel(job.service);
  const waiting = !response && job.kind !== 'scheduled';

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${service}: ${job.title}`}
      onPress={onPress}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      <View style={styles.top}>
        <StatusPill label={service} />
        <Text style={styles.when}>{job.when}</Text>
      </View>
      <Text style={styles.title}>{job.title}</Text>
      <Text style={styles.summary}>{job.summary}</Text>
      <View style={styles.bottom}>
        <Text style={[styles.status, waiting && styles.statusWaiting]}>
          {responseLabel(job, response)}
        </Text>
        <View style={styles.pay}>
          <Text style={styles.payLabel}>{job.payLabel}</Text>
          <Text style={styles.payValue}>{formatPkr(job.pay)}</Text>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1.5,
    borderColor: colors.borderStrong,
    borderRadius: 14,
    backgroundColor: colors.background,
    padding: 16,
    marginBottom: 12,
  },
  pressed: {
    opacity: 0.85,
  },
  top: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  when: {
    fontSize: 12,
    color: colors.textMuted,
  },
  title: {
    fontFamily: fonts.display,
    fontSize: 16,
    color: colors.secondary,
  },
  summary: {
    marginTop: 3,
    fontSize: 13,
    color: colors.textMuted,
  },
  bottom: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: colors.borderStrong,
  },
  status: {
    flex: 1,
    marginRight: 12,
    fontSize: 13,
    color: colors.textMuted,
  },
  statusWaiting: {
    color: colors.primary,
  },
  pay: {
    alignItems: 'flex-end',
  },
  payLabel: {
    fontSize: 11,
    color: colors.textMuted,
  },
  payValue: {
    fontFamily: fonts.display,
    fontSize: 16,
    color: colors.text,
  },
});
