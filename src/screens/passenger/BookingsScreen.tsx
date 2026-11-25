import React, { useState } from 'react';
import { StyleSheet } from 'react-native';
import { Text } from '../../components/Text';
import { AuthHeading } from '../../components/AuthHeading';
import { BookingCard } from '../../components/BookingCard';
import { ChoiceGroup } from '../../components/ChoiceGroup';
import { Screen } from '../../components/Screen';
import type { PassengerTabScreenProps } from '../../navigation/types';
import {
  isActiveBooking,
  isLiveTaxi,
  usePassengerApp,
} from '../../passenger/PassengerAppContext';
import { colors } from '../../theme/colors';

type Filter = 'upcoming' | 'past';

export function BookingsScreen({
  navigation,
}: PassengerTabScreenProps<'PassengerBookings'>) {
  const { bookings } = usePassengerApp();
  const [filter, setFilter] = useState<Filter>('upcoming');

  const shown = bookings.filter(booking =>
    filter === 'upcoming'
      ? isActiveBooking(booking)
      : !isActiveBooking(booking),
  );

  return (
    <Screen>
      <AuthHeading
        title="My bookings"
        subtitle="Every service in one history, with its status"
      />
      <ChoiceGroup
        label="Show"
        options={[
          { id: 'upcoming', label: 'Upcoming and active' },
          { id: 'past', label: 'Past' },
        ]}
        selected={[filter]}
        onSelect={setFilter}
      />
      {shown.length === 0 ? (
        <Text style={styles.empty}>
          {filter === 'upcoming'
            ? 'Nothing booked yet. Choose a service from Home.'
            : 'No past bookings yet.'}
        </Text>
      ) : null}
      {shown.map(booking => (
        <BookingCard
          key={booking.id}
          booking={booking}
          onPress={
            isLiveTaxi(booking)
              ? () =>
                  navigation.navigate(
                    booking.status === 'searching'
                      ? 'TaxiMatching'
                      : 'TaxiTrip',
                    { bookingId: booking.id },
                  )
              : undefined
          }
        />
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  empty: {
    marginTop: 24,
    textAlign: 'center',
    fontSize: 14,
    color: colors.textMuted,
  },
});
