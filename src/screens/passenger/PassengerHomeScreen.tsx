import React, { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from '../../components/Text';
import type { LatLng } from 'react-native-maps';
import { BookingCard } from '../../components/BookingCard';
import { Card } from '../../components/Card';
import { Icon } from '../../components/Icon';
import { MapPreview } from '../../components/MapPreview';
import { PlaceChips } from '../../components/PlaceChips';
import { Screen } from '../../components/Screen';
import { SectionTitle } from '../../components/SectionTitle';
import { ServiceBadge } from '../../components/ServiceBadge';
import { SERVICES, type ServiceId } from '../../config/driverRegistration';
import type { PassengerTabScreenProps } from '../../navigation/types';
import {
  isActiveBooking,
  isLiveTaxi,
  usePassengerApp,
} from '../../passenger/PassengerAppContext';
import type { Booking } from '../../passenger/types';
import { colors } from '../../theme/colors';
import { requestLocationPermission } from '../../utils/locationPermission';
import { fonts } from '../../theme/typography';

const TAGLINES: Record<ServiceId, string> = {
  taxi: 'Offer your fare, pick your driver',
  rental: 'Self-drive or with a driver',
  corporate: 'Company rides and shifts',
  school: 'Vetted daily school transport',
  wedding: 'Decorated cars and chauffeurs',
  events: 'Group travel with a backup',
};

// About 50 m; smaller moves do not update the saved position.
const MOVE_THRESHOLD = 0.0005;

export function PassengerHomeScreen({
  navigation,
}: PassengerTabScreenProps<'PassengerHome'>) {
  const { name, data, bookings, setCurrentLocation } = usePassengerApp();
  const [locationAllowed, setLocationAllowed] = useState(false);
  const lastLocation = useRef<LatLng | null>(null);

  useEffect(() => {
    let live = true;
    requestLocationPermission().then(allowed => {
      if (live) {
        setLocationAllowed(allowed);
      }
    });
    return () => {
      live = false;
    };
  }, []);

  const onUserLocation = (location: LatLng) => {
    const last = lastLocation.current;
    if (
      last &&
      Math.abs(last.latitude - location.latitude) < MOVE_THRESHOLD &&
      Math.abs(last.longitude - location.longitude) < MOVE_THRESHOLD
    ) {
      return;
    }
    lastLocation.current = location;
    setCurrentLocation(location);
  };

  const liveTaxi = bookings.find(isLiveTaxi);
  const upcoming = bookings
    .filter(booking => !isLiveTaxi(booking) && isActiveBooking(booking))
    .slice(0, 2);

  const openTaxi = (booking: Booking) =>
    navigation.navigate(
      booking.status === 'searching' ? 'TaxiMatching' : 'TaxiTrip',
      { bookingId: booking.id },
    );

  const openService = (service: ServiceId) =>
    service === 'taxi'
      ? navigation.navigate('TaxiRoute')
      : navigation.navigate('ServiceRequest', { service });

  return (
    <Screen>
      <View style={styles.header}>
        <View style={styles.headerText}>
          <Text accessibilityRole="header" style={styles.greeting}>
            Assalam-o-Alaikum, {name.split(' ')[0]}
          </Text>
          <Text style={styles.subtitle}>Where are you going today?</Text>
        </View>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>
            {name
              .split(' ')
              .map(part => part[0])
              .join('')
              .slice(0, 2)}
          </Text>
        </View>
      </View>

      <Pressable
        accessibilityRole="search"
        accessibilityLabel="Where to?"
        onPress={() => navigation.navigate('TaxiRoute')}
        style={({ pressed }) => [styles.search, pressed && styles.pressed]}
      >
        <Icon name="search" size={20} color={colors.secondary} />
        <Text style={styles.searchText}>Where to?</Text>
        <Text style={styles.searchHint}>Everyday Taxi</Text>
      </Pressable>
      <PlaceChips
        chips={data.savedPlaces.map(place => ({
          key: place.id,
          label: place.name,
          icon: place.id === 'home' ? 'home' : 'corporate',
          onPress: () =>
            navigation.navigate('TaxiRoute', { destination: place.id }),
        }))}
      />

      <MapPreview
        showsUserLocation={locationAllowed}
        followUser
        onUserLocation={onUserLocation}
        height={160}
        accessibilityLabel="Map of your area"
      />

      {liveTaxi ? (
        <>
          <SectionTitle title="Your ride" />
          <BookingCard booking={liveTaxi} onPress={() => openTaxi(liveTaxi)} />
        </>
      ) : null}

      <SectionTitle
        title="Services"
        description="Everything Blisscars247 offers in Islamabad and Rawalpindi"
      />
      <View style={styles.grid}>
        {SERVICES.map(service => (
          <Pressable
            key={service.id}
            accessibilityRole="button"
            accessibilityLabel={service.label}
            onPress={() => openService(service.id)}
            style={({ pressed }) => [styles.tile, pressed && styles.pressed]}
          >
            <ServiceBadge service={service.id} />
            <Text style={styles.tileLabel}>{service.label}</Text>
            <Text style={styles.tileText}>{TAGLINES[service.id]}</Text>
          </Pressable>
        ))}
      </View>

      {upcoming.length > 0 ? (
        <>
          <SectionTitle title="Coming up" />
          {upcoming.map(booking => (
            <BookingCard key={booking.id} booking={booking} />
          ))}
          <Pressable
            accessibilityRole="button"
            hitSlop={8}
            onPress={() => navigation.navigate('PassengerBookings')}
            style={styles.link}
          >
            <Text style={styles.linkText}>All bookings</Text>
          </Pressable>
        </>
      ) : null}

      <Card
        title="Help and safety"
        accessibilityLabel="Help and safety"
        onPress={() => navigation.navigate('HelpSafety')}
      >
        <Text style={styles.cardText}>
          Emergency SOS, safety reports, payments and lost items.
        </Text>
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  headerText: {
    flex: 1,
  },
  greeting: {
    fontFamily: fonts.display,
    fontSize: 22,
    color: colors.secondary,
  },
  subtitle: {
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
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderWidth: 1.5,
    borderColor: colors.borderStrong,
    borderRadius: 14,
    backgroundColor: colors.surface,
    paddingHorizontal: 16,
    paddingVertical: 15,
    marginBottom: 16,
  },
  searchText: {
    fontFamily: fonts.display,
    flex: 1,
    fontSize: 17,
    color: colors.text,
  },
  searchHint: {
    fontSize: 12,
    color: colors.textMuted,
  },
  pressed: {
    opacity: 0.85,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 12,
    marginBottom: 12,
  },
  tile: {
    width: '48%',
    borderWidth: 1.5,
    borderColor: colors.borderStrong,
    borderRadius: 14,
    backgroundColor: colors.background,
    padding: 14,
  },
  tileLabel: {
    fontFamily: fonts.display,
    marginTop: 10,
    fontSize: 15,
    color: colors.secondary,
  },
  tileText: {
    marginTop: 2,
    fontSize: 12,
    lineHeight: 16,
    color: colors.textMuted,
  },
  link: {
    alignSelf: 'flex-start',
    marginTop: -4,
    marginBottom: 16,
  },
  linkText: {
    fontSize: 14,
    color: colors.primary,
  },
  cardText: {
    fontSize: 13,
    lineHeight: 19,
    color: colors.textMuted,
  },
});
