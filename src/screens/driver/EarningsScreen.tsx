import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from '../../components/Text';
import { AuthHeading } from '../../components/AuthHeading';
import { Card } from '../../components/Card';
import { DetailRow } from '../../components/DetailRow';
import { Screen } from '../../components/Screen';
import { SectionTitle } from '../../components/SectionTitle';
import { StatRow, StatTile } from '../../components/StatTile';
import { StatusPill } from '../../components/StatusPill';
import { WeeklyBonusCard } from '../../components/WeeklyBonusCard';
import { PAYOUT_METHODS, serviceLabel } from '../../config/driverRegistration';
import { PAYOUT_WEEKDAY } from '../../config/driverPolicy';
import { useDriverApp } from '../../driver/DriverAppContext';
import { COMMISSION_STEPS } from '../../driver/scorecard';
import { colors } from '../../theme/colors';
import { formatWeekdayDate, nextWeekday } from '../../utils/date';
import { formatPkr } from '../../utils/money';
import { fonts } from '../../theme/typography';

export function EarningsScreen() {
  const { driver, today, scores, tenureMonths, commission, bonus } =
    useDriverApp();

  const earned = driver.statement
    .filter(line => line.amount > 0)
    .reduce((sum, line) => sum + line.amount, 0);
  const deductions = driver.statement
    .filter(line => line.amount < 0)
    .reduce((sum, line) => sum + line.amount, 0);
  const payout = earned + deductions;
  const method =
    PAYOUT_METHODS.find(option => option.id === driver.payout.method)?.label ??
    '';
  const goldMonths = scores
    .slice(1, 4)
    .filter(score => score.band.id === 'gold').length;

  let ladderHint: string;
  if (commission.id === 'senior') {
    ladderHint = 'You are on the top step.';
  } else if (commission.id === 'regular') {
    ladderHint = `Senior needs 12+ months and Gold 3 months running. You have ${tenureMonths} months and ${goldMonths} of the last 3 months at Gold.`;
  } else {
    ladderHint =
      'Regular needs 3+ months and a Silver or better monthly scorecard.';
  }

  return (
    <Screen>
      <AuthHeading
        title="Earnings"
        subtitle="Paid on the same day every week, with every deduction itemised"
      />

      <Card tone="brand">
        <Text style={styles.payoutLabel}>Next payout</Text>
        <Text style={styles.payoutValue}>{formatPkr(payout)}</Text>
        <Text style={styles.payoutMeta}>
          {formatWeekdayDate(nextWeekday(today, PAYOUT_WEEKDAY))} · {method}{' '}
          {driver.payout.account}
        </Text>
      </Card>

      <StatRow>
        <StatTile label="Earned this week" value={formatPkr(earned)} />
        <StatTile label="Deductions" value={formatPkr(-deductions)} />
      </StatRow>

      <Card title="This week's statement">
        {driver.statement.map(line => (
          <DetailRow
            key={line.label}
            label={line.label}
            value={formatPkr(line.amount)}
          />
        ))}
        <DetailRow label="Payout" value={formatPkr(payout)} strong last />
      </Card>

      <WeeklyBonusCard bonus={bonus} />

      <Card
        title="Commission ladder"
        aside={
          <StatusPill
            label={`${commission.label} · ${commission.share}%`}
            tone="info"
          />
        }
      >
        {COMMISSION_STEPS.map(step => {
          const current = step.id === commission.id;
          return (
            <View
              key={step.id}
              style={[styles.step, current && styles.stepCurrent]}
            >
              <View style={styles.stepText}>
                <Text style={styles.stepLabel}>
                  {step.label}
                  {current ? ' · your step' : ''}
                </Text>
                <Text style={styles.stepQualifies}>{step.qualifies}</Text>
              </View>
              <Text style={styles.stepShare}>{step.share}%</Text>
            </View>
          );
        })}
        <Text style={styles.hint}>{ladderHint}</Text>
      </Card>

      <SectionTitle title="Recent jobs" />
      <Card>
        {driver.recentJobs.map((job, index) => (
          <View
            key={job.id}
            style={[
              styles.job,
              index === driver.recentJobs.length - 1 && styles.jobLast,
            ]}
          >
            <View style={styles.jobText}>
              <Text style={styles.jobTitle}>{job.title}</Text>
              <Text style={styles.jobMeta}>
                {serviceLabel(job.service)} · {job.when} · {job.note}
              </Text>
            </View>
            <Text style={styles.jobAmount}>
              {job.amount === undefined ? 'Monthly' : formatPkr(job.amount)}
            </Text>
          </View>
        ))}
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  payoutLabel: {
    fontSize: 13,
    color: colors.onSecondaryMuted,
  },
  payoutValue: {
    fontFamily: fonts.display,
    marginTop: 4,
    fontSize: 34,
    color: colors.white,
  },
  payoutMeta: {
    marginTop: 4,
    fontSize: 13,
    color: colors.onSecondaryMuted,
  },
  step: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: colors.borderStrong,
    borderRadius: 12,
    padding: 12,
    marginBottom: 8,
  },
  stepCurrent: {
    borderColor: colors.secondary,
    backgroundColor: colors.secondarySoft,
  },
  stepText: {
    flex: 1,
  },
  stepLabel: {
    fontSize: 14,
    color: colors.text,
  },
  stepQualifies: {
    marginTop: 2,
    fontSize: 12,
    color: colors.textMuted,
  },
  stepShare: {
    fontFamily: fonts.display,
    fontSize: 18,
    color: colors.secondary,
  },
  hint: {
    marginTop: 4,
    fontSize: 13,
    lineHeight: 19,
    color: colors.textMuted,
  },
  job: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 11,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderStrong,
  },
  jobLast: {
    borderBottomWidth: 0,
    paddingBottom: 0,
  },
  jobText: {
    flex: 1,
    marginRight: 12,
  },
  jobTitle: {
    fontSize: 14,
    color: colors.text,
  },
  jobMeta: {
    marginTop: 2,
    fontSize: 12,
    lineHeight: 16,
    color: colors.textMuted,
  },
  jobAmount: {
    fontSize: 14,
    color: colors.text,
  },
});
