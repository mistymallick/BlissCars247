import React, { useEffect, useMemo, useState } from 'react';
import { StyleSheet } from 'react-native';
import { Text } from '../../components/Text';
import { AuthHeading } from '../../components/AuthHeading';
import { Button } from '../../components/Button';
import { MapPreview } from '../../components/MapPreview';
import { Notice } from '../../components/Notice';
import { type PlaceChip, PlaceChips } from '../../components/PlaceChips';
import { PlaceField } from '../../components/PlaceField';
import { Screen } from '../../components/Screen';
import type { PassengerScreenProps } from '../../navigation/types';
import { usePassengerApp } from '../../passenger/PassengerAppContext';
import type { PlaceStop } from '../../passenger/types';
import { drivingRoute, type Route } from '../../services/googleMaps';
import { colors } from '../../theme/colors';
import { fonts } from '../../theme/typography';

type RouteState =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'ready'; route: Route }
  | { status: 'failed'; message: string };

const samePlace = (a: PlaceStop, b: PlaceStop) =>
  Math.abs(a.coordinate.latitude - b.coordinate.latitude) < 0.0002 &&
  Math.abs(a.coordinate.longitude - b.coordinate.longitude) < 0.0002;

export function TaxiRouteScreen({
  navigation,
  route: { params },
}: PassengerScreenProps<'TaxiRoute'>) {
  const { data, draft, updateDraft, currentLocation } = usePassengerApp();
  const here: PlaceStop | undefined = currentLocation
    ? { label: 'Current location', coordinate: currentLocation }
    : undefined;
  const preset = data.savedPlaces.find(
    place => place.id === params?.destination,
  );

  const [pickup, setPickup] = useState<PlaceStop | undefined>(
    draft.pickup ?? here,
  );
  const [destination, setDestination] = useState<PlaceStop | undefined>(
    preset ?? draft.destination,
  );
  const [pickupText, setPickupText] = useState(pickup?.label ?? '');
  const [destinationText, setDestinationText] = useState(
    destination?.label ?? '',
  );
  const [routeState, setRouteState] = useState<RouteState>({
    status: 'idle',
  });

  useEffect(() => {
    if (!pickup || !destination) {
      setRouteState({ status: 'idle' });
      return undefined;
    }
    if (samePlace(pickup, destination)) {
      setRouteState({
        status: 'failed',
        message: 'Pickup and destination are the same place.',
      });
      return undefined;
    }
    let live = true;
    setRouteState({ status: 'loading' });
    drivingRoute(pickup.coordinate, destination.coordinate)
      .then(found => {
        if (live) {
          setRouteState(
            found
              ? { status: 'ready', route: found }
              : {
                  status: 'failed',
                  message: 'There is no driving route between these places.',
                },
          );
        }
      })
      .catch(() => {
        if (live) {
          setRouteState({
            status: 'failed',
            message: 'Could not load the route. Check your connection.',
          });
        }
      });
    return () => {
      live = false;
    };
  }, [pickup, destination]);

  const choosePickup = (stop: PlaceStop) => {
    setPickup(stop);
    setPickupText(stop.label);
  };
  const chooseDestination = (stop: PlaceStop) => {
    setDestination(stop);
    setDestinationText(stop.label);
  };

  const savedChips = (choose: (stop: PlaceStop) => void): PlaceChip[] =>
    data.savedPlaces.map(place => ({
      key: place.id,
      label: place.name,
      icon: place.id === 'home' ? 'home' : 'corporate',
      onPress: () => choose(place),
    }));

  const pickupChips: PlaceChip[] = [
    ...(here
      ? [
          {
            key: 'here',
            label: 'Current location',
            icon: 'locate' as const,
            onPress: () => choosePickup(here),
          },
        ]
      : []),
    ...savedChips(choosePickup),
  ];
  const destinationChips: PlaceChip[] = [
    ...savedChips(chooseDestination),
    ...data.recentPlaces.map(place => ({
      key: place.label,
      label: place.label.split(',')[0],
      icon: 'clock' as const,
      onPress: () => chooseDestination(place),
    })),
  ];

  // Stable between renders so the map only re-fits when a place changes.
  const stops = useMemo(
    () => [pickup, destination].filter((stop): stop is PlaceStop => !!stop),
    [pickup, destination],
  );
  const ready = routeState.status === 'ready';

  const next = () => {
    if (routeState.status !== 'ready' || !pickup || !destination) {
      return;
    }
    updateDraft({ pickup, destination, route: routeState.route });
    navigation.navigate('TaxiOffer');
  };

  return (
    <Screen
      onBack={() => navigation.goBack()}
      footer={<Button title="Continue" disabled={!ready} onPress={next} />}
    >
      <AuthHeading
        title="Plan your ride"
        subtitle="Choose where to pick you up and where you are going"
      />

      <PlaceField
        label="Pickup"
        placeholder="Search a place or area"
        value={pickupText}
        onChangeText={text => {
          setPickupText(text);
          if (pickup && text !== pickup.label) {
            setPickup(undefined);
          }
        }}
        onSelectPlace={(place, text) =>
          setPickup({ label: text, coordinate: place.location })
        }
      />
      <PlaceChips chips={pickupChips} />

      <PlaceField
        label="Destination"
        placeholder="Where to?"
        value={destinationText}
        onChangeText={text => {
          setDestinationText(text);
          if (destination && text !== destination.label) {
            setDestination(undefined);
          }
        }}
        onSelectPlace={(place, text) =>
          setDestination({ label: text, coordinate: place.location })
        }
      />
      <PlaceChips chips={destinationChips} />

      {stops.length > 0 ? (
        <MapPreview
          stops={stops}
          routePath={ready ? routeState.route.points : undefined}
          accessibilityLabel={`Map of ${stops
            .map(stop => stop.label)
            .join(' to ')}`}
        />
      ) : null}

      {routeState.status === 'loading' ? (
        <Text style={styles.status}>Finding the best route…</Text>
      ) : null}
      {routeState.status === 'ready' ? (
        <Text style={styles.summary}>
          {routeState.route.distance} · {routeState.route.duration} by road
        </Text>
      ) : null}
      {routeState.status === 'failed' ? (
        <Notice tone="error">{routeState.message}</Notice>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  status: {
    fontSize: 13,
    color: colors.textMuted,
  },
  summary: {
    fontFamily: fonts.display,
    fontSize: 15,
    color: colors.secondary,
  },
});
