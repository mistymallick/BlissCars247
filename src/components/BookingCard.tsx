import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from './Text';
import { serviceLabel } from '../config/driverRegistration';
import type { Booking, BookingStatus } from '../passenger/types';
import { colors } from '../theme/colors';
import { formatPkr } from '../utils/money';
import { Icon } from './Icon';
import { ServiceBadge } from './ServiceBadge';
import { StatusPill, type Tone } from './StatusPill';
import { fonts } from '../theme/typography';

export const BOOKING_STATUS: Record<
  BookingStatus,
  { label: string; tone: Tone }
> = {
  searching: { label: 'Finding drivers', tone: 'warning' },
  driverAssigned: { label: 'Driver on the way', tone: 'info' },
  completed: { label: 'Completed', tone: 'success' },
  cancelled: { label: 'Cancelled', tone: 'neutral' },
  confirmed: { label: 'Confirmed', tone: 'success' },
  quoteRequested: { label: 'Quote requested', tone: 'warning' },
  pendingApproval: { label: 'Pending approval', tone: 'warning' },
  awaitingBalance: { label: 'Balance due', tone: 'warning' },
  activePlan: { label: 'Active plan', tone: 'success' },
};

type Props = {
  booking: Booking;
  onPress?: () => void;
};

export function BookingCard({ booking, onPress }: Props) {
  const status = BOOKING_STATUS[booking.status];
  const content = (
    <>
      <View style={styles.top}>
        <ServiceBadge service={booking.service} size={36} />
        <View style={styles.heading}>
          <Text style={styles.service}>{serviceLabel(booking.service)}</Text>
          <Text style={styles.when}>{booking.when}</Text>
        </View>
        {onPress ? (
          <Icon name="chevronRight" size={20} color={colors.textMuted} />
        ) : null}
      </View>
      <Text style={styles.title}>{booking.title}</Text>
      {booking.details?.slice(0, 2).map(detail => (
        <Text key={detail.label} style={styles.detail}>
          {detail.label}: {detail.value}
        </Text>
      ))}
      <View style={styles.bottom}>
        <StatusPill label={status.label} tone={status.tone} />
        {booking.amount !== undefined ? (
          <Text style={styles.amount}>
            {formatPkr(booking.amount)}
            {booking.amountNote ? (
              <Text style={styles.amountNote}> {booking.amountNote}</Text>
            ) : null}
          </Text>
        ) : null}
      </View>
    </>
  );

  if (!onPress) {
    return <View style={styles.card}>{content}</View>;
  }
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${serviceLabel(booking.service)}: ${booking.title}`}
      onPress={onPress}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      {content}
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
  },
  heading: {
    flex: 1,
    marginLeft: 12,
  },
  service: {
    fontSize: 13,
    color: colors.secondary,
  },
  when: {
    marginTop: 1,
    fontSize: 12,
    color: colors.textMuted,
  },
  title: {
    marginTop: 12,
    fontSize: 15,
    color: colors.text,
  },
  detail: {
    marginTop: 3,
    fontSize: 12,
    color: colors.textMuted,
  },
  bottom: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 12,
  },
  amount: {
    fontFamily: fonts.display,
    fontSize: 15,
    color: colors.text,
  },
  amountNote: {
    fontSize: 12,
    color: colors.textMuted,
  },
});
