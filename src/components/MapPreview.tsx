import React, { useEffect, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import MapView, {
  type LatLng,
  Marker,
  Polyline,
  PROVIDER_GOOGLE,
  type UserLocationChangeEvent,
} from 'react-native-maps';
import { SERVICE_AREA } from '../config/googleMaps';
import { drivingRoute } from '../services/googleMaps';
import { colors } from '../theme/colors';

export type MapStop = { label: string; coordinate: LatLng };

type Props = {
  // The first stop is the start and the last the end; one stop is a single pin.
  stops?: MapStop[];
  // Draw the Google driving route between the first and last stop.
  showRoute?: boolean;
  showsUserLocation?: boolean;
  // Centre on the user's position once it is known.
  followUser?: boolean;
  height?: number;
  accessibilityLabel: string;
};

const EDGE_PADDING = { top: 48, right: 48, bottom: 48, left: 48 };
const CLOSE_ZOOM = 14;

// A Google map for a glance inside a scrolling screen, so it does not take
// pan or zoom gestures.
export function MapPreview({
  stops = [],
  showRoute = false,
  showsUserLocation = false,
  followUser = false,
  height = 180,
  accessibilityLabel,
}: Props) {
  const map = useRef<MapView>(null);
  const centredOnUser = useRef(false);
  const [ready, setReady] = useState(false);
  const [path, setPath] = useState<LatLng[]>([]);

  useEffect(() => {
    if (!showRoute || stops.length < 2) {
      return undefined;
    }
    let live = true;
    drivingRoute(stops[0].coordinate, stops[stops.length - 1].coordinate)
      .then(route => {
        if (live && route) {
          setPath(route.points);
        }
      })
      .catch(() => {
        // Without a route the pins still show where the trip starts and ends.
      });
    return () => {
      live = false;
    };
  }, [showRoute, stops]);

  useEffect(() => {
    const points = [...stops.map(stop => stop.coordinate), ...path];
    if (!ready || points.length === 0) {
      return;
    }
    if (points.length === 1) {
      map.current?.animateCamera(
        { center: points[0], zoom: CLOSE_ZOOM },
        { duration: 0 },
      );
    } else {
      map.current?.fitToCoordinates(points, {
        edgePadding: EDGE_PADDING,
        animated: false,
      });
    }
  }, [ready, stops, path]);

  const onUserLocationChange = (event: UserLocationChangeEvent) => {
    const coordinate = event.nativeEvent.coordinate;
    if (!followUser || centredOnUser.current || !coordinate) {
      return;
    }
    centredOnUser.current = true;
    map.current?.animateCamera({
      center: {
        latitude: coordinate.latitude,
        longitude: coordinate.longitude,
      },
      zoom: CLOSE_ZOOM,
    });
  };

  return (
    <View
      accessible
      accessibilityLabel={accessibilityLabel}
      style={[styles.frame, { height }]}
    >
      <MapView
        ref={map}
        provider={PROVIDER_GOOGLE}
        style={StyleSheet.absoluteFill}
        initialRegion={SERVICE_AREA}
        onMapReady={() => setReady(true)}
        showsUserLocation={showsUserLocation}
        showsMyLocationButton={false}
        onUserLocationChange={onUserLocationChange}
        scrollEnabled={false}
        zoomEnabled={false}
        rotateEnabled={false}
        pitchEnabled={false}
        toolbarEnabled={false}
        moveOnMarkerPress={false}
      >
        {path.length > 1 ? (
          <Polyline
            coordinates={path}
            strokeColor={colors.secondary}
            strokeWidth={4}
          />
        ) : null}
        {stops.map((stop, index) => (
          <Marker
            key={`${stop.label}-${index}`}
            coordinate={stop.coordinate}
            title={stop.label}
            pinColor={
              stops.length > 1 && index === 0
                ? colors.secondary
                : colors.primary
            }
          />
        ))}
      </MapView>
    </View>
  );
}

const styles = StyleSheet.create({
  frame: {
    borderRadius: 14,
    overflow: 'hidden',
    borderWidth: 1.5,
    borderColor: colors.borderStrong,
    backgroundColor: colors.surface,
    marginBottom: 12,
  },
});
