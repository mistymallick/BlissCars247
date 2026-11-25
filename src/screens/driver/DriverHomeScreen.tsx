import React, { useEffect, useState } from 'react';
import { StyleSheet, Switch, View } from 'react-native';
import { Text } from '../../components/Text';
import { BandPill, bandTone, formatPoints } from '../../components/BandPill';
import { Card } from '../../components/Card';
import { DetailRow } from '../../components/DetailRow';
import { JobCard } from '../../components/JobCard';
import { MapPreview } from '../../components/MapPreview';
import { Meter } from '../../components/Meter';
import { Screen } from '../../components/Screen';
import { SectionTitle } from '../../components/SectionTitle';
import { StatRow, StatTile } from '../../components/StatTile';
import { StatusPill } from '../../components/StatusPill';
import { WeeklyBonusCard } from '../../components/WeeklyBonusCard';
import { serviceLabel } from '../../config/driverRegistration';
import { BREAK_AFTER_HOURS, PAYOUT_WEEKDAY } from '../../config/driverPolicy';
import { describeDocument, documentState } from '../../driver/documents';
import { useDriverApp } from '../../driver/DriverAppContext';
import { inboxJobs } from '../../driver/jobs';
import { nextBandAdvice } from '../../driver/scorecard';
import type { DriverTabScreenProps } from '../../navigation/types';
import { colors } from '../../theme/colors';
import {
  formatMonthKey,
  formatWeekdayDate,
  nextWeekday,
} from '../../utils/date';
import { requestLocationPermission } from '../../utils/locationPermission';
import { formatPkr } from '../../utils/money';
import { fonts } from '../../theme/typography';

const formatMinutes = (minutes: number) =>
  `${Math.floor(minutes / 60)} h ${minutes % 60} m`;

export function DriverHomeScreen({
  navigation,
}: DriverTabScreenProps<'DriverHome'>) {
  const {
    driver,
    today,
    online,
    setOnline,
    blockingDocuments,
    responses,
    renewals,
    scores,
    commission,
    bonus,
  } = useDriverApp();

  const current = scores[0];
  const advice = nextBandAdvice(current);
  const firstName = driver.name.split(' ')[0];
  const services = driver.services.map(serviceLabel);
  const reminders = driver.documents
    .map(doc => ({
      doc,
      ...documentState(doc, !!renewals[doc.id], today),
    }))
    .filter(item => item.state === 'renewSoon' || item.state === 'expired')
    .sort((a, b) => a.daysLeft - b.daysLeft);
  const nextJob = inboxJobs(driver.jobs, {
    online,
    services: driver.services,
    responses,
  }).find(
    job =>
      job.kind === 'scheduled' ||
      (job.kind === 'assignment' && responses[job.id]?.type === 'accepted'),
  );
  const payout = driver.statement.reduce((sum, line) => sum + line.amount, 0);
  const blocked = blockingDocuments.length > 0;

  // Position is only shown and shared while online, so ask then.
  const [locationAllowed, setLocationAllowed] = useState<boolean | null>(null);
  useEffect(() => {
    if (!online) {
      return undefined;
    }
    let live = true;
    requestLocationPermission().then(allowed => {
      if (live) {
        setLocationAllowed(allowed);
      }
    });
    return () => {
      live = false;
    };
  }, [online]);

  let statusText: string;
  if (blocked) {
    statusText = `${blockingDocuments
      .map(doc => doc.label)
      .join(', ')} lapsed. Upload a renewal before going online.`;
  } else if (online) {
    statusText = `Receiving jobs for ${services.join(', ')}.`;
  } else {
    statusText =
      'Go online to receive taxi requests. Scheduled jobs stay in your inbox.';
  }

  return (
    <Screen>
      <View style={styles.header}>
        <View style={styles.headerText}>
          <Text accessibilityRole="header" style={styles.greeting}>
            Assalam-o-Alaikum, {firstName}
          </Text>
          <Text style={styles.vehicle}>
            {driver.vehicle.model} · {driver.vehicle.plate}
          </Text>
        </View>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>
            {driver.name
              .split(' ')
              .map(part => part[0])
              .join('')
              .slice(0, 2)}
          </Text>
        </View>
      </View>

      <MapPreview
        showsUserLocation={online && locationAllowed === true}
        followUser
        height={170}
        accessibilityLabel={
          online ? 'Map showing your position' : 'Map of the service area'
        }
      />

      <Card tone={online ? 'brand' : 'default'}>
        <View style={styles.statusRow}>
          <View style={styles.statusLabel}>
            <View
              style={[styles.statusDot, online && styles.statusDotOnline]}
            />
            <Text style={[styles.statusTitle, online && styles.onBrand]}>
              {online ? 'Online' : 'Offline'}
            </Text>
          </View>
          <Switch
            accessibilityLabel="Online"
            value={online}
            disabled={blocked}
            onValueChange={setOnline}
            trackColor={{ false: colors.borderStrong, true: colors.success }}
            thumbColor={colors.white}
          />
        </View>
        <Text style={[styles.statusText, online && styles.onBrandMuted]}>
          {statusText}
        </Text>
        {online ? (
          <Text style={[styles.breakText, styles.onBrandMuted]}>
            {formatMinutes(driver.today.onlineMinutes)} online today · take a
            break after {BREAK_AFTER_HOURS} hours
          </Text>
        ) : null}
        {online && locationAllowed === false ? (
          <Text style={[styles.breakText, styles.onBrand]}>
            Location is off. Allow it in Settings so dispatch can see you.
          </Text>
        ) : null}
      </Card>

      <StatRow>
        <StatTile
          label="Today's earnings"
          value={formatPkr(driver.today.earnings)}
        />
        <StatTile label="Jobs completed" value={String(driver.today.jobs)} />
      </StatRow>

      {reminders.length > 0 ? (
        <Card
          title="Needs attention"
          aside={
            <StatusPill
              label={`${reminders.length} to renew`}
              tone={
                reminders.some(r => r.state === 'expired') ? 'error' : 'warning'
              }
            />
          }
          accessibilityLabel="Needs attention: document renewals"
          onPress={() => navigation.navigate('Documents')}
        >
          {reminders.map((item, index) => (
            <DetailRow
              key={item.doc.id}
              label={item.doc.label}
              value={describeDocument(item.doc, item.daysLeft)}
              last={index === reminders.length - 1}
            />
          ))}
        </Card>
      ) : null}

      {nextJob ? (
        <>
          <SectionTitle title="Next job" />
          <JobCard
            job={nextJob}
            response={responses[nextJob.id]}
            onPress={() =>
              navigation.navigate('JobDetail', { jobId: nextJob.id })
            }
          />
        </>
      ) : null}

      <WeeklyBonusCard bonus={bonus} />

      <Card
        title={`${formatMonthKey(current.month).split(' ')[0]} scorecard`}
        aside={<BandPill band={current.band} />}
        accessibilityLabel="Monthly scorecard"
        onPress={() => navigation.navigate('Performance')}
      >
        <View style={styles.scoreRow}>
          <Text style={styles.score}>{formatPoints(current.total)}</Text>
          <Text style={styles.scoreMax}>/ 100</Text>
          <Text style={styles.scoreNote}>
            Month to date · {current.rides} rides
          </Text>
        </View>
        <Meter
          value={current.total / 100}
          tone={bandTone(current.band.id)}
          accessibilityLabel={`Score ${formatPoints(current.total)} of 100`}
        />
        <Text style={styles.cardText}>
          {advice
            ? `${formatPoints(advice.points)} more points for ${
                advice.band.label
              }. ${advice.focus.spec.tip}`
            : current.band.outcome}
        </Text>
        <View style={styles.divider} />
        <DetailRow
          label="Commission step"
          value={`${commission.label} · ${commission.share}% share`}
          last
        />
      </Card>

      <Card
        title="Next payout"
        accessibilityLabel="Next payout"
        onPress={() => navigation.navigate('DriverEarnings')}
      >
        <Text style={styles.payout}>{formatPkr(payout)}</Text>
        <Text style={styles.cardText}>
          {formatWeekdayDate(nextWeekday(today, PAYOUT_WEEKDAY))} · paid every
          week, every deduction itemised
        </Text>
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  headerText: {
    flex: 1,
  },
  greeting: {
    fontFamily: fonts.display,
    fontSize: 22,
    color: colors.secondary,
  },
  vehicle: {
    marginTop: 4,
    fontSize: 14,
    color: colors.textMuted,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.secondary,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 12,
  },
  avatarText: {
    fontFamily: fonts.display,
    fontSize: 15,
    color: colors.white,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  statusLabel: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: 8,
    backgroundColor: colors.textMuted,
  },
  statusDotOnline: {
    backgroundColor: colors.success,
  },
  statusTitle: {
    fontFamily: fonts.display,
    fontSize: 18,
    color: colors.text,
  },
  statusText: {
    marginTop: 8,
    fontSize: 13,
    lineHeight: 19,
    color: colors.textMuted,
  },
  breakText: {
    marginTop: 6,
    fontSize: 12,
  },
  onBrand: {
    color: colors.white,
  },
  onBrandMuted: {
    color: colors.onSecondaryMuted,
  },
  scoreRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginBottom: 10,
  },
  score: {
    fontFamily: fonts.display,
    fontSize: 40,
    color: colors.secondary,
  },
  scoreMax: {
    marginLeft: 4,
    fontSize: 16,
    color: colors.textMuted,
  },
  scoreNote: {
    marginLeft: 'auto',
    fontSize: 12,
    color: colors.textMuted,
  },
  cardText: {
    marginTop: 10,
    fontSize: 13,
    lineHeight: 19,
    color: colors.textMuted,
  },
  divider: {
    height: 1,
    backgroundColor: colors.borderStrong,
    marginTop: 12,
  },
  payout: {
    fontFamily: fonts.display,
    fontSize: 26,
    color: colors.secondary,
  },
});
