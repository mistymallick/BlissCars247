import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from './Text';
import type { WeeklyBonus } from '../driver/scorecard';
import { colors } from '../theme/colors';
import { formatPkr } from '../utils/money';
import { Card } from './Card';
import { Meter } from './Meter';
import { StatusPill } from './StatusPill';
import { fonts } from '../theme/typography';

export function WeeklyBonusCard({ bonus }: { bonus: WeeklyBonus }) {
  const remaining = Math.max(0, bonus.target - bonus.rides);

  let body: React.ReactNode;
  if (!bonus.eligible) {
    body = (
      <Text style={styles.text}>
        Reach Silver on your monthly scorecard to qualify for the weekly bonus.
      </Text>
    );
  } else if (bonus.lost) {
    body = (
      <Text style={styles.text}>
        A valid complaint this week rules out the bonus. It resets next week.
      </Text>
    );
  } else if (bonus.earned) {
    body = (
      <>
        <StatusPill label="Earned this week" tone="success" />
        <Text style={[styles.text, styles.gap]}>
          Paid with your next weekly payout.
        </Text>
      </>
    );
  } else {
    body = (
      <>
        <View style={styles.progressRow}>
          <Text style={styles.count}>
            {bonus.rides} of {bonus.target} rides
          </Text>
          <Text style={styles.text}>No complaints</Text>
        </View>
        <Meter
          value={bonus.rides / bonus.target}
          accessibilityLabel={`Weekly bonus: ${bonus.rides} of ${bonus.target} rides`}
        />
        <Text style={[styles.text, styles.gap]}>
          {remaining} more complaint-free ride{remaining === 1 ? '' : 's'} this
          week to earn it.
        </Text>
      </>
    );
  }

  return (
    <Card
      title="Weekly bonus"
      aside={<Text style={styles.amount}>{formatPkr(bonus.amount)}</Text>}
    >
      {body}
    </Card>
  );
}

const styles = StyleSheet.create({
  amount: {
    fontFamily: fonts.display,
    fontSize: 15,
    color: colors.text,
  },
  progressRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    marginBottom: 8,
  },
  count: {
    fontFamily: fonts.display,
    fontSize: 15,
    color: colors.text,
  },
  text: {
    fontSize: 13,
    lineHeight: 18,
    color: colors.textMuted,
  },
  gap: {
    marginTop: 8,
  },
});
