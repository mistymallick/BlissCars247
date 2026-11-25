import React, { useMemo } from 'react';
import { Alert, Pressable, Share, StyleSheet, View } from 'react-native';
import { Text } from '../../components/Text';
import { AuthHeading } from '../../components/AuthHeading';
import { Button } from '../../components/Button';
import { Card } from '../../components/Card';
import { DetailRow } from '../../components/DetailRow';
import { FooterLink } from '../../components/FooterLink';
import { Icon, type IconName } from '../../components/Icon';
import { MapPreview } from '../../components/MapPreview';
import { Screen } from '../../components/Screen';
import { paymentLabel } from '../../config/payments';
import { CANCELLATION_FEE, FREE_CANCEL_MINUTES } from '../../config/taxiFares';
import type { PassengerScreenProps } from '../../navigation/types';
import { usePassengerApp } from '../../passenger/PassengerAppContext';
import { colors } from '../../theme/colors';
import { formatPkr } from '../../utils/money';
import { fonts } from '../../theme/typography';

function Action({
  icon,
  label,
  tone = 'default',
  onPress,
}: {
  icon: IconName;
  label: string;
  tone?: 'default' | 'danger';
  onPress: () => void;
}) {
  const danger = tone === 'danger';
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => [
        styles.action,
        danger && styles.actionDanger,
        pressed && styles.pressed,
      ]}
    >
      <Icon
        name={icon}
        size={18}
        color={danger ? colors.errorInk : colors.secondary}
      />
      <Text style={[styles.actionText, danger && styles.actionTextDanger]}>
        {label}
      </Text>
    </Pressable>
  );
}

export function TaxiTripScreen({
  navigation,
  route,
}: PassengerScreenProps<'TaxiTrip'>) {
  const { bookings, cancelBooking } = usePassengerApp();
  const booking = bookings.find(item => item.id === route.params.bookingId);
  const trip = booking?.taxi;
  const driver = trip?.driver;
  const stops = useMemo(
    () => (trip ? [trip.pickup, trip.destination] : []),
    [trip],
  );

  const home = () => navigation.popToTop();

  if (!booking || !trip || !driver) {
    return (
      <Screen
        onBack={() => navigation.goBack()}
        footer={<Button title="Back to home" onPress={home} />}
      >
        <AuthHeading
          title="Ride not found"
          subtitle="It may have ended. Your bookings list has every trip."
        />
      </Screen>
    );
  }

  if (booking.status === 'cancelled') {
    return (
      <Screen footer={<Button title="Back to home" onPress={home} />}>
        <AuthHeading
          title="Ride cancelled"
          subtitle={`${driver.name} has been told. Any cancellation fee shows on your receipt.`}
        />
      </Screen>
    );
  }

  const share = () =>
    Share.share({
      message: `I'm on a Blisscars247 ride with ${driver.name} in a ${driver.vehicle} (${driver.plate}), from ${trip.pickup.label} to ${trip.destination.label}.`,
    });

  const cancel = () =>
    Alert.alert(
      'Cancel this ride?',
      `Free within ${FREE_CANCEL_MINUTES} minutes of choosing your driver. After that a ${formatPkr(
        CANCELLATION_FEE,
      )} fee applies.`,
      [
        { text: 'Keep ride', style: 'cancel' },
        {
          text: 'Cancel ride',
          style: 'destructive',
          onPress: () => cancelBooking(booking.id),
        },
      ],
    );

  return (
    <Screen
      footer={
        <>
          <Button title="Back to home" onPress={home} />
          <FooterLink
            prompt="Plans changed?"
            action="Cancel ride"
            onPress={cancel}
          />
        </>
      }
    >
      <AuthHeading
        title="Driver on the way"
        subtitle={`${driver.name} arrives in about ${driver.etaMinutes} min`}
      />
      <MapPreview
        stops={stops}
        routePath={trip.route.points}
        height={160}
        accessibilityLabel={`Map of ${booking.title}`}
      />

      <Card>
        <View style={styles.driverRow}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              {driver.name
                .split(' ')
                .map(part => part[0])
                .join('')
                .slice(0, 2)}
            </Text>
          </View>
          <View style={styles.driverText}>
            <Text style={styles.driverName}>{driver.name}</Text>
            <View style={styles.ratingRow}>
              <Icon name="star" size={13} color={colors.warning} />
              <Text style={styles.meta}>
                {driver.rating.toFixed(1)} · {driver.rides} rides
              </Text>
            </View>
            <Text style={styles.meta}>{driver.vehicle}</Text>
          </View>
          <View style={styles.plate}>
            <Text style={styles.plateText}>{driver.plate}</Text>
          </View>
        </View>
        <View style={styles.actions}>
          <Action icon="share" label="Share trip" onPress={share} />
          <Action
            icon="sos"
            label="SOS"
            tone="danger"
            onPress={() => navigation.navigate('HelpSafety')}
          />
        </View>
      </Card>

      <Card tone="brand">
        <Text style={styles.pinLabel}>Trip PIN</Text>
        <Text accessibilityLabel={`Trip PIN ${trip.pin}`} style={styles.pin}>
          {trip.pin.split('').join(' ')}
        </Text>
        <Text style={styles.pinNote}>
          Give it to your driver at pickup. The trip cannot start without it.
        </Text>
      </Card>

      <Card title="Trip">
        <DetailRow label="Pickup" value={trip.pickup.label} />
        <DetailRow label="Destination" value={trip.destination.label} />
        <DetailRow
          label="Distance"
          value={`${trip.route.distance} · ${trip.route.duration}`}
        />
        <DetailRow label="Payment" value={paymentLabel(trip.payment)} />
        <DetailRow
          label="Agreed fare"
          value={formatPkr(driver.fare)}
          strong
          last
        />
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  driverRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: colors.secondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontFamily: fonts.display,
    fontSize: 17,
    color: colors.white,
  },
  driverText: {
    flex: 1,
    marginHorizontal: 12,
  },
  driverName: {
    fontFamily: fonts.display,
    fontSize: 16,
    color: colors.text,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 2,
  },
  meta: {
    fontSize: 12,
    color: colors.textMuted,
  },
  plate: {
    borderWidth: 1.5,
    borderColor: colors.text,
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  plateText: {
    fontSize: 14,
    color: colors.text,
    letterSpacing: 1,
  },
  actions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 14,
  },
  action: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderWidth: 1.5,
    borderColor: colors.borderStrong,
    borderRadius: 10,
    paddingVertical: 10,
  },
  actionDanger: {
    borderColor: colors.errorSoft,
    backgroundColor: colors.errorSoft,
  },
  pressed: {
    opacity: 0.8,
  },
  actionText: {
    fontSize: 14,
    color: colors.secondary,
  },
  actionTextDanger: {
    color: colors.errorInk,
  },
  pinLabel: {
    fontSize: 13,
    color: colors.onSecondaryMuted,
  },
  pin: {
    fontFamily: fonts.display,
    marginTop: 4,
    fontSize: 36,
    letterSpacing: 4,
    color: colors.white,
  },
  pinNote: {
    marginTop: 4,
    fontSize: 13,
    lineHeight: 18,
    color: colors.onSecondaryMuted,
  },
});
