import type { LatLng } from 'react-native-maps';
import {
  GOOGLE_API_KEY,
  PLACES_BIAS_RADIUS_METERS,
  PLACES_COUNTRY,
  SERVICE_AREA_CENTER,
} from '../config/googleMaps';
import { uuidV4 } from '../utils/uuid';

// Google Maps Platform web services: Places API (New) for autocomplete and
// place details, and Routes API for driving routes. The key's project cannot
// enable the legacy Places and Directions APIs, so these are the only option.
const PLACES_URL = 'https://places.googleapis.com/v1';
const ROUTES_URL = 'https://routes.googleapis.com/directions/v2:computeRoutes';

// Place details are billed by the fields asked for. These stay in the
// Essentials tier; displayName (the place's name) would move it to Pro.
const DETAILS_FIELDS = 'id,formattedAddress,location';
const ROUTE_FIELDS =
  'routes.distanceMeters,routes.duration,routes.polyline.encodedPolyline,routes.localizedValues';

export type PlaceSuggestion = {
  placeId: string;
  title: string;
  subtitle: string;
  description: string;
};

export type Place = {
  placeId: string;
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

type ErrorBody = { error?: { message?: string } };

// Google rejects unknown fields in a request, so only these two are sent.
const latLng = ({ latitude, longitude }: LatLng): LatLng => ({
  latitude,
  longitude,
});

async function request<T>(
  url: string,
  { fieldMask, body }: { fieldMask?: string; body?: object } = {},
): Promise<T> {
  const headers: Record<string, string> = { 'X-Goog-Api-Key': GOOGLE_API_KEY };
  if (fieldMask) {
    headers['X-Goog-FieldMask'] = fieldMask;
  }
  if (body) {
    headers['Content-Type'] = 'application/json';
  }
  const response = await fetch(url, {
    method: body ? 'POST' : 'GET',
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!response.ok) {
    const failure: ErrorBody = await response.json().catch(() => ({}));
    throw new Error(
      failure.error?.message ??
        `Google Maps request failed (${response.status})`,
    );
  }
  return response.json();
}

// One token per search, from the first keystroke to the chosen place, so
// Google bills the autocomplete requests and details lookup as one session.
export function newSessionToken(): string {
  return uuidV4();
}

type Text = { text: string };

type AutocompleteBody = {
  suggestions?: {
    placePrediction?: {
      placeId: string;
      text: Text;
      structuredFormat?: { mainText: Text; secondaryText?: Text };
    };
  }[];
};

export async function autocompletePlaces(
  input: string,
  sessionToken: string,
): Promise<PlaceSuggestion[]> {
  const body = await request<AutocompleteBody>(
    `${PLACES_URL}/places:autocomplete`,
    {
      body: {
        input,
        sessionToken,
        includedRegionCodes: [PLACES_COUNTRY],
        locationBias: {
          circle: {
            center: latLng(SERVICE_AREA_CENTER),
            radius: PLACES_BIAS_RADIUS_METERS,
          },
        },
      },
    },
  );
  return (body.suggestions ?? []).flatMap(({ placePrediction: place }) =>
    place
      ? [
          {
            placeId: place.placeId,
            title: place.structuredFormat?.mainText.text ?? place.text.text,
            subtitle: place.structuredFormat?.secondaryText?.text ?? '',
            description: place.text.text,
          },
        ]
      : [],
  );
}

type DetailsBody = {
  id: string;
  formattedAddress?: string;
  location?: LatLng;
};

export async function placeDetails(
  placeId: string,
  sessionToken: string,
): Promise<Place | null> {
  const place = await request<DetailsBody>(
    `${PLACES_URL}/places/${encodeURIComponent(
      placeId,
    )}?sessionToken=${encodeURIComponent(sessionToken)}`,
    { fieldMask: DETAILS_FIELDS },
  );
  if (!place.location) {
    return null;
  }
  return {
    placeId: place.id,
    address: place.formattedAddress ?? '',
    location: latLng(place.location),
  };
}

type RoutesBody = {
  routes?: {
    distanceMeters?: number;
    duration?: string; // Seconds with a suffix, such as "1766s".
    polyline?: { encodedPolyline?: string };
    localizedValues?: { distance?: Text; duration?: Text };
  }[];
};

// The driving route between two points, or null when Google finds none.
export async function drivingRoute(
  origin: LatLng,
  destination: LatLng,
): Promise<Route | null> {
  const body = await request<RoutesBody>(ROUTES_URL, {
    fieldMask: ROUTE_FIELDS,
    body: {
      origin: { location: { latLng: latLng(origin) } },
      destination: { location: { latLng: latLng(destination) } },
      travelMode: 'DRIVE',
      regionCode: PLACES_COUNTRY,
      // Without a language, Google picks one from the route's location.
      languageCode: 'en',
      units: 'METRIC',
    },
  });
  const route = body.routes?.[0];
  if (!route) {
    return null;
  }
  return {
    points: decodePolyline(route.polyline?.encodedPolyline ?? ''),
    distance: route.localizedValues?.distance?.text ?? '',
    duration: route.localizedValues?.duration?.text ?? '',
    distanceMeters: route.distanceMeters ?? 0,
    durationSeconds: Math.round(parseFloat(route.duration ?? '')) || 0,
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
