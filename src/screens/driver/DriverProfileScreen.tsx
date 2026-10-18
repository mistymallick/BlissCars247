import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useAuth } from '../../auth/AuthContext';
import { formatPoints } from '../../components/BandPill';
import { Button } from '../../components/Button';
import { Card } from '../../components/Card';
import { DetailRow } from '../../components/DetailRow';
import { MenuRow } from '../../components/MenuRow';
import { Screen } from '../../components/Screen';
import { StatusPill } from '../../components/StatusPill';
import {
  DISTRICTS,
  PAYOUT_METHODS,
  SERVICES,
} from '../../config/driverRegistration';
import { documentState } from '../../driver/documents';
import { useDriverApp } from '../../driver/DriverAppContext';
import type { DriverTabScreenProps } from '../../navigation/types';
import { colors } from '../../theme/colors';
import { formatDate, formatMonthKey, monthKey } from '../../utils/date';
import { formatPkMobile } from '../../utils/phone';

export function DriverProfileScreen({
  navigation,
}: DriverTabScreenProps<'DriverProfile'>) {
  const { signOut } = useAuth();
  const { driver, phone, today, renewals, appeals, scores, commission } =
    useDriverApp();

  const current = scores[0];
  const toRenew = driver.documents.filter(doc => {
    const { state } = documentState(doc, !!renewals[doc.id], today);
    return state === 'renewSoon' || state === 'expired';
  }).length;
  const openWarnings = driver.warnings.filter(w => !appeals[w.id]).length;
  const districts = DISTRICTS.filter(d => driver.districts.includes(d.id))
    .map(d => d.label)
    .join(', ');
  const method = PAYOUT_METHODS.find(m => m.id === driver.payout.method);

  return (
    <Screen
      footer={<Button title="Sign out" variant="outline" onPress={signOut} />}
    >
      <View style={styles.header}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>
            {driver.name
              .split(' ')
              .map(part => part[0])
              .join('')
              .slice(0, 2)}
          </Text>
        </View>
        <Text accessibilityRole="header" style={styles.name}>
          {driver.name}
        </Text>
        {phone ? (
          <Text style={styles.meta}>{formatPkMobile(phone)}</Text>
        ) : null}
        <Text style={styles.meta}>
          Driver since {formatMonthKey(monthKey(driver.joinedOn))} ·{' '}
          {commission.label} step
        </Text>
      </View>

      <Card>
        <MenuRow
          label="Performance scorecard"
          value={`${formatPoints(current.total)} · ${current.band.label}`}
          onPress={() => navigation.navigate('Performance')}
        />
        <MenuRow
          label="Document reminders"
          value={toRenew > 0 ? `${toRenew} to renew` : 'All current'}
          onPress={() => navigation.navigate('Documents')}
        />
        <MenuRow
          label="Warnings and appeals"
          value={openWarnings > 0 ? `${openWarnings} on record` : 'None open'}
          onPress={() => navigation.navigate('Warnings')}
        />
        <MenuRow
          label="Code of conduct"
          value={`Signed ${formatDate(driver.joinedOn)}`}
          onPress={() => navigation.navigate('CodeOfConduct')}
          last
        />
      </Card>

      <Card title="Vehicle">
        <DetailRow label="Make and model" value={driver.vehicle.model} />
        <DetailRow label="Colour" value={driver.vehicle.colour} />
        <DetailRow label="Registration" value={driver.vehicle.plate} last />
      </Card>

      <Card title="Services">
        {SERVICES.map(service => {
          const approved = driver.services.includes(service.id);
          return (
            <View key={service.id} style={styles.service}>
              <Text style={styles.serviceLabel}>{service.label}</Text>
              <StatusPill
                label={approved ? 'Approved' : 'Not enabled'}
                tone={approved ? 'success' : 'neutral'}
              />
            </View>
          );
        })}
        <Text style={styles.hint}>
          A new service needs its own checks and training. Ask compliance to add
          it. Districts: {districts}.
        </Text>
      </Card>

      <Card title="Payout account">
        <DetailRow label="Method" value={method?.label ?? ''} />
        <DetailRow label="Account" value={driver.payout.account} last />
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    alignItems: 'center',
    marginBottom: 20,
  },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: colors.secondary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  avatarText: {
    fontSize: 22,
    fontWeight: '700',
    color: colors.white,
  },
  name: {
    fontSize: 22,
    fontWeight: '700',
    color: colors.secondary,
  },
  meta: {
    marginTop: 4,
    fontSize: 13,
    color: colors.textMuted,
  },
  service: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 9,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderStrong,
  },
  serviceLabel: {
    fontSize: 14,
    color: colors.text,
  },
  hint: {
    marginTop: 10,
    fontSize: 12,
    lineHeight: 17,
    color: colors.textMuted,
  },
});
