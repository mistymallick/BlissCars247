import React, { useEffect, useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from '../../components/Text';
import { AuthHeading } from '../../components/AuthHeading';
import { Button } from '../../components/Button';
import { Icon } from '../../components/Icon';
import { MapPreview } from '../../components/MapPreview';
import { Screen } from '../../components/Screen';
import { StatusPill } from '../../components/StatusPill';
import { TAXI_CATEGORIES } from '../../config/taxiFares';
import type { PassengerScreenProps } from '../../navigation/types';
import { usePassengerApp } from '../../passenger/PassengerAppContext';
import { sampleDriverOffers } from '../../passenger/sampleData';
import type { DriverOffer } from '../../passenger/types';
import { colors } from '../../theme/colors';
import { formatPkr } from '../../utils/money';
import { fonts } from '../../theme/typography';

// Until the dispatch API exists, sample replies arrive at this pace.
export const OFFER_ARRIVAL_MS = 900;

const initials = (name: string) =>
  name
    .split(' ')
    .map(part => part[0])
    .join('')
    .slice(0, 2);

function OfferCard({
  offer,
  riderFare,
  onChoose,
}: {
  offer: DriverOffer;
  riderFare: number;
  onChoose: () => void;
}) {
  const matches = offer.fare === riderFare;
  return (
    <View style={styles.offer}>
      <View style={styles.offerTop}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{initials(offer.name)}</Text>
        </View>
        <View style={styles.offerText}>
          <Text style={styles.driverName}>{offer.name}</Text>
          <View style={styles.ratingRow}>
            <Icon name="star" size={13} color={colors.warning} />
            <Text style={styles.meta}>
              {offer.rating.toFixed(1)} · {offer.rides} rides
            </Text>
          </View>
          <Text style={styles.meta}>
            {offer.vehicle} · {offer.plate}
          </Text>
        </View>
        <View style={styles.fareColumn}>
          <Text style={styles.fare}>{formatPkr(offer.fare)}</Text>
          <Text style={styles.meta}>{offer.etaMinutes} min away</Text>
        </View>
      </View>
      <View style={styles.offerBottom}>
        <StatusPill
          label={matches ? 'Your fare' : 'Counteroffer'}
          tone={matches ? 'success' : 'info'}
        />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Choose ${offer.name}`}
          onPress={onChoose}
          style={({ pressed }) => [styles.choose, pressed && styles.pressed]}
        >
          <Text style={styles.chooseText}>Choose</Text>
        </Pressable>
      </View>
    </View>
  );
}

export function TaxiMatchingScreen({
  navigation,
  route,
}: PassengerScreenProps<'TaxiMatching'>) {
  const { bookings, acceptOffer, cancelBooking } = usePassengerApp();
  const booking = bookings.find(item => item.id === route.params.bookingId);
  const trip = booking?.taxi;
  const searching = booking?.status === 'searching';

  const allOffers = useMemo(
    () => (trip ? sampleDriverOffers(trip.category, trip.offer) : []),
    [trip],
  );
  const [arrived, setArrived] = useState(0);
  useEffect(() => {
    if (!searching || arrived >= allOffers.length) {
      return undefined;
    }
    const timer = setTimeout(
      () => setArrived(count => count + 1),
      OFFER_ARRIVAL_MS,
    );
    return () => clearTimeout(timer);
  }, [searching, arrived, allOffers.length]);

  const stops = useMemo(
    () => (trip ? [trip.pickup, trip.destination] : []),
    [trip],
  );

  if (!booking || !trip || booking.status === 'cancelled') {
    return (
      <Screen
        onBack={() => navigation.goBack()}
        footer={
          <Button
            title="Back to home"
            variant="outline"
            onPress={() => navigation.popToTop()}
          />
        }
      >
        <AuthHeading
          title="Request cancelled"
          subtitle="No driver was booked and you have not been charged."
        />
      </Screen>
    );
  }

  const offers = allOffers.slice(0, arrived);
  const category = TAXI_CATEGORIES.find(item => item.id === trip.category)!;

  const choose = (offer: DriverOffer) => {
    acceptOffer(booking.id, offer);
    navigation.reset({
      index: 1,
      routes: [
        { name: 'PassengerTabs' },
        { name: 'TaxiTrip', params: { bookingId: booking.id } },
      ],
    });
  };

  return (
    <Screen
      onBack={() => navigation.goBack()}
      footer={
        <Button
          title="Cancel request"
          variant="outline"
          onPress={() => cancelBooking(booking.id)}
        />
      }
    >
      <AuthHeading
        title="Finding drivers"
        subtitle={`Your offer of ${formatPkr(trip.offer)} has gone to nearby ${
          category.label
        } drivers`}
      />
      <MapPreview
        stops={stops}
        routePath={trip.route.points}
        height={150}
        accessibilityLabel={`Map of ${booking.title}`}
      />
      <View style={styles.statusRow}>
        <StatusPill
          label={
            offers.length === 0
              ? 'Waiting for replies'
              : `${offers.length} ${offers.length === 1 ? 'offer' : 'offers'}`
          }
          tone={offers.length === 0 ? 'warning' : 'success'}
        />
        <Text style={styles.meta}>Compare fare, arrival time and rating</Text>
      </View>
      {offers.map(offer => (
        <OfferCard
          key={offer.id}
          offer={offer}
          riderFare={trip.offer}
          onChoose={() => choose(offer)}
        />
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 12,
  },
  offer: {
    borderWidth: 1.5,
    borderColor: colors.borderStrong,
    borderRadius: 14,
    backgroundColor: colors.background,
    padding: 14,
    marginBottom: 12,
  },
  offerTop: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.secondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontFamily: fonts.display,
    fontSize: 15,
    color: colors.white,
  },
  offerText: {
    flex: 1,
    marginHorizontal: 12,
  },
  driverName: {
    fontFamily: fonts.display,
    fontSize: 15,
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
  fareColumn: {
    alignItems: 'flex-end',
  },
  fare: {
    fontFamily: fonts.display,
    fontSize: 17,
    color: colors.secondary,
  },
  offerBottom: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: colors.borderStrong,
  },
  choose: {
    backgroundColor: colors.primary,
    borderRadius: 10,
    paddingHorizontal: 20,
    paddingVertical: 9,
  },
  pressed: {
    opacity: 0.85,
  },
  chooseText: {
    fontSize: 14,
    color: colors.white,
  },
});
