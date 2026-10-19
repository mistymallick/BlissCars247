import type { LatLng } from 'react-native-maps';
import {
  GOOGLE_API_KEY,
  PLACES_BIAS_RADIUS_METERS,
  PLACES_COUNTRY,
  SERVICE_AREA_CENTER,
} from '../config/googleMaps';

// Google Maps Platform web services: Places Autocomplete, Place Details and
// Directions. These are the classic endpoints, which this key has enabled.
const BASE_URL = 'https://maps.googleapis.com/maps/api';

export type PlaceSuggestion = {
  placeId: string;
  title: string;
  subtitle: string;
  description: string;
};

export type Place = {
  placeId: string;
  name: string;
  address: string;
  location: LatLng;
};

export type Route = {
  points: LatLng[];
  distance: string;
  duration: string;
  distanceMeters: number;
  durationSeconds: number;
};

type Status = { status: string; error_message?: string };

const toQuery = (params: Record<string, string>) =>
  Object.entries(params)
    .map(([key, value]) => `${key}=${encodeURIComponent(value)}`)
    .join('&');

const toParam = (point: LatLng) => `${point.latitude},${point.longitude}`;

async function request<T>(
  path: string,
  params: Record<string, string>,
): Promise<T & Status> {
  const response = await fetch(
    `${BASE_URL}/${path}?${toQuery({ ...params, key: GOOGLE_API_KEY })}`,
  );
  if (!response.ok) {
    throw new Error(`Google Maps request failed (${response.status})`);
  }
  const body: T & Status = await response.json();
  if (body.status !== 'OK' && body.status !== 'ZERO_RESULTS') {
    throw new Error(body.error_message ?? body.status);
  }
  return body;
}

// One token per search, from the first keystroke to the chosen place, so
// Google bills the autocomplete requests and details lookup as one session.
export function newSessionToken(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, char => {
    const random = (Math.random() * 16) | 0;
    return (char === 'x' ? random : (random & 0x3) | 0x8).toString(16);
  });
}

type AutocompleteBody = {
  predictions?: {
    place_id: string;
    description: string;
    structured_formatting?: { main_text: string; secondary_text?: string };
  }[];
};

export async function autocompletePlaces(
  input: string,
  sessionToken: string,
): Promise<PlaceSuggestion[]> {
  const body = await request<AutocompleteBody>('place/autocomplete/json', {
    input,
    sessiontoken: sessionToken,
    components: `country:${PLACES_COUNTRY}`,
    location: toParam(SERVICE_AREA_CENTER),
    radius: String(PLACES_BIAS_RADIUS_METERS),
  });
  return (body.predictions ?? []).map(prediction => ({
    placeId: prediction.place_id,
    title:
      prediction.structured_formatting?.main_text ?? prediction.description,
    subtitle: prediction.structured_formatting?.secondary_text ?? '',
    description: prediction.description,
  }));
}

type DetailsBody = {
  result?: {
    place_id: string;
    name?: string;
    formatted_address?: string;
    geometry?: { location: { lat: number; lng: number } };
  };
};

export async function placeDetails(
  placeId: string,
  sessionToken: string,
): Promise<Place | null> {
  const body = await request<DetailsBody>('place/details/json', {
    place_id: placeId,
    sessiontoken: sessionToken,
    fields: 'place_id,name,formatted_address,geometry/location',
  });
  const result = body.result;
  if (!result?.geometry) {
    return null;
  }
  return {
    placeId: result.place_id,
    name: result.name ?? '',
    address: result.formatted_address ?? result.name ?? '',
    location: {
      latitude: result.geometry.location.lat,
      longitude: result.geometry.location.lng,
    },
  };
}

type DirectionsBody = {
  routes?: {
    overview_polyline: { points: string };
    legs: {
      distance: { text: string; value: number };
      duration: { text: string; value: number };
    }[];
  }[];
};

// The driving route between two points, or null when Google finds none.
export async function drivingRoute(
  origin: LatLng,
  destination: LatLng,
): Promise<Route | null> {
  const body = await request<DirectionsBody>('directions/json', {
    origin: toParam(origin),
    destination: toParam(destination),
    mode: 'driving',
    region: PLACES_COUNTRY,
  });
  const route = body.routes?.[0];
  if (!route) {
    return null;
  }
  const leg = route.legs[0];
  return {
    points: decodePolyline(route.overview_polyline.points),
    distance: leg?.distance.text ?? '',
    duration: leg?.duration.text ?? '',
    distanceMeters: leg?.distance.value ?? 0,
    durationSeconds: leg?.duration.value ?? 0,
  };
}

// Google's encoded polyline format to coordinates.
export function decodePolyline(encoded: string): LatLng[] {
  const points: LatLng[] = [];
  let index = 0;
  let latitude = 0;
  let longitude = 0;

  const next = () => {
    let result = 0;
    let shift = 0;
    let byte: number;
    do {
      byte = encoded.charCodeAt(index++) - 63;
      result |= (byte & 0x1f) << shift;
      shift += 5;
    } while (byte >= 0x20);
    return result & 1 ? ~(result >> 1) : result >> 1;
  };

  while (index < encoded.length) {
    latitude += next();
    longitude += next();
    points.push({ latitude: latitude / 1e5, longitude: longitude / 1e5 });
  }
  return points;
}
