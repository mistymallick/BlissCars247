import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from '../../components/Text';
import { AuthHeading } from '../../components/AuthHeading';
import { BandPill, bandTone, formatPoints } from '../../components/BandPill';
import { Card } from '../../components/Card';
import { Meter } from '../../components/Meter';
import { Screen } from '../../components/Screen';
import { SectionTitle } from '../../components/SectionTitle';
import { StatusPill, type Tone } from '../../components/StatusPill';
import { useDriverApp } from '../../driver/DriverAppContext';
import {
  BANDS,
  type MetricResult,
  nextBandAdvice,
} from '../../driver/scorecard';
import type { DriverAppScreenProps } from '../../navigation/types';
import { colors } from '../../theme/colors';
import { formatMonthKey } from '../../utils/date';
import { fonts } from '../../theme/typography';

const RESULTS: Record<MetricResult, { label: string; tone: Tone }> = {
  met: { label: 'Target met', tone: 'success' },
  close: { label: 'Close', tone: 'warning' },
  below: { label: 'Below target', tone: 'error' },
};

export function PerformanceScreen({
  navigation,
}: DriverAppScreenProps<'Performance'>) {
  const { scores } = useDriverApp();
  const [current, ...previous] = scores;
  const advice = nextBandAdvice(current);

  return (
    <Screen onBack={() => navigation.goBack()}>
      <AuthHeading
        title="Your performance"
        subtitle={`${formatMonthKey(current.month)} · month to date · ${
          current.rides
        } rides`}
      />

      <Card>
        <View style={styles.hero}>
          <Text style={styles.score}>{formatPoints(current.total)}</Text>
          <Text style={styles.max}>/ 100</Text>
          <View style={styles.heroBand}>
            <BandPill band={current.band} />
          </View>
        </View>
        <Meter
          value={current.total / 100}
          tone={bandTone(current.band.id)}
          accessibilityLabel={`Score ${formatPoints(current.total)} of 100`}
        />
        <Text style={styles.outcome}>{current.band.outcome}.</Text>
        {advice ? (
          <Text style={styles.advice}>
            {formatPoints(advice.points)} more points for {advice.band.label}.{' '}
            {advice.focus.spec.tip}
          </Text>
        ) : null}
      </Card>

      <SectionTitle
        title="Scorecard"
        description="Full points when the target is met, half points when close, zero when well below."
      />
      {current.metrics.map(metric => {
        const result = RESULTS[metric.result];
        return (
          <Card
            key={metric.spec.id}
            title={metric.spec.label}
            aside={
              <Text style={styles.points}>
                {formatPoints(metric.earned)} / {metric.spec.points}
              </Text>
            }
          >
            <View style={styles.metricRow}>
              <Text style={styles.metricValue}>{metric.display}</Text>
              <StatusPill label={result.label} tone={result.tone} />
            </View>
            <Meter
              value={metric.earned / metric.spec.points}
              tone={result.tone}
              accessibilityLabel={`${metric.spec.label}: ${formatPoints(
                metric.earned,
              )} of ${metric.spec.points} points`}
            />
            <Text style={styles.measure}>
              Target {metric.spec.target} · {metric.spec.measure}
            </Text>
          </Card>
        );
      })}

      <SectionTitle title="Bands" />
      <Card>
        {BANDS.map((band, index) => (
          <View
            key={band.id}
            style={[styles.band, index === BANDS.length - 1 && styles.bandLast]}
          >
            <View style={styles.bandHead}>
              <Text style={styles.bandLabel}>
                {band.label} · {band.range}
              </Text>
              {band.id === current.band.id ? (
                <StatusPill label="You" tone={bandTone(band.id)} />
              ) : null}
            </View>
            <Text style={styles.bandOutcome}>{band.outcome}</Text>
          </View>
        ))}
      </Card>

      {previous.length > 0 ? (
        <>
          <SectionTitle title="Previous months" />
          <Card>
            {previous.map((score, index) => (
              <View
                key={score.month}
                style={[
                  styles.month,
                  index === previous.length - 1 && styles.bandLast,
                ]}
              >
                <Text style={styles.monthLabel}>
                  {formatMonthKey(score.month)}
                </Text>
                <Text style={styles.monthScore}>
                  {formatPoints(score.total)}
                </Text>
                <BandPill band={score.band} />
              </View>
            ))}
          </Card>
        </>
      ) : null}

      <Text style={styles.footnote}>
        Scores use completed jobs only. If a record is wrong, contact support to
        challenge it.
      </Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginBottom: 12,
  },
  score: {
    fontFamily: fonts.display,
    fontSize: 52,
    color: colors.secondary,
  },
  max: {
    fontFamily: fonts.display,
    marginLeft: 6,
    fontSize: 18,
    color: colors.textMuted,
  },
  heroBand: {
    marginLeft: 'auto',
    alignSelf: 'center',
  },
  outcome: {
    marginTop: 12,
    fontSize: 14,
    color: colors.text,
  },
  advice: {
    marginTop: 6,
    fontSize: 13,
    lineHeight: 19,
    color: colors.textMuted,
  },
  points: {
    fontSize: 14,
    color: colors.text,
  },
  metricRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  metricValue: {
    fontFamily: fonts.display,
    fontSize: 18,
    color: colors.text,
  },
  measure: {
    marginTop: 10,
    fontSize: 12,
    lineHeight: 17,
    color: colors.textMuted,
  },
  band: {
    paddingVertical: 11,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderStrong,
  },
  bandLast: {
    borderBottomWidth: 0,
    paddingBottom: 0,
  },
  bandHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  bandLabel: {
    fontSize: 14,
    color: colors.text,
  },
  bandOutcome: {
    marginTop: 3,
    fontSize: 13,
    lineHeight: 18,
    color: colors.textMuted,
  },
  month: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 11,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderStrong,
  },
  monthLabel: {
    flex: 1,
    fontSize: 14,
    color: colors.text,
  },
  monthScore: {
    fontFamily: fonts.display,
    marginRight: 12,
    fontSize: 15,
    color: colors.text,
  },
  footnote: {
    marginTop: 4,
    fontSize: 12,
    lineHeight: 17,
    color: colors.textMuted,
  },
});
