import {
  autocompletePlaces,
  decodePolyline,
  drivingRoute,
  newSessionToken,
  placeDetails,
} from '../src/services/googleMaps';

const respond = (body: object, ok = true, status = 200) => {
  const fetchMock = jest.fn(async (_url: string, _init?: RequestInit) => ({
    ok,
    status,
    json: async () => body,
  }));
  globalThis.fetch = fetchMock as unknown as typeof fetch;
  return fetchMock;
};

const sentRequest = (fetchMock: jest.Mock) => {
  const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
  return {
    url: new URL(url),
    method: init.method,
    headers: init.headers as Record<string, string>,
    body: init.body ? JSON.parse(init.body as string) : undefined,
  };
};

test('decodePolyline reads the Google reference example', () => {
  expect(decodePolyline('_p~iF~ps|U_ulLnnqC_mqNvxq`@')).toEqual([
    { latitude: 38.5, longitude: -120.2 },
    { latitude: 40.7, longitude: -120.95 },
    { latitude: 43.252, longitude: -126.453 },
  ]);
  expect(decodePolyline('')).toEqual([]);
});

test('session tokens are UUID-shaped and differ each time', () => {
  const token = newSessionToken();
  expect(token).toMatch(
    /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/,
  );
  expect(newSessionToken()).not.toBe(token);
});

test('autocomplete stays in Pakistan, near the service area, in one session', async () => {
  const fetchMock = respond({
    suggestions: [
      {
        placePrediction: {
          placeId: 'abc',
          text: { text: 'Lalkurti, Rawalpindi, Pakistan' },
          structuredFormat: {
            mainText: { text: 'Lalkurti' },
            secondaryText: { text: 'Rawalpindi, Pakistan' },
          },
        },
      },
      { placePrediction: { placeId: 'def', text: { text: 'Lalkurti Bazar' } } },
      { queryPrediction: { text: { text: 'lalkurti food' } } },
    ],
  });

  await expect(autocompletePlaces('Lalkur', 'session-1')).resolves.toEqual([
    {
      placeId: 'abc',
      title: 'Lalkurti',
      subtitle: 'Rawalpindi, Pakistan',
      description: 'Lalkurti, Rawalpindi, Pakistan',
    },
    {
      placeId: 'def',
      title: 'Lalkurti Bazar',
      subtitle: '',
      description: 'Lalkurti Bazar',
    },
  ]);

  const request = sentRequest(fetchMock);
  expect(request.url.href).toBe(
    'https://places.googleapis.com/v1/places:autocomplete',
  );
  expect(request.method).toBe('POST');
  expect(request.headers['X-Goog-Api-Key']).toMatch(/^AIza/);
  expect(request.body).toEqual({
    input: 'Lalkur',
    sessionToken: 'session-1',
    includedRegionCodes: ['pk'],
    locationBias: {
      circle: {
        center: { latitude: 33.625, longitude: 73.04 },
        radius: 40000,
      },
    },
  });
});

test('no matches is an empty list, and an API error is thrown', async () => {
  respond({});
  await expect(autocompletePlaces('zzzz', 's')).resolves.toEqual([]);

  respond(
    {
      error: {
        code: 403,
        message: 'Permission denied on the service.',
        status: 'PERMISSION_DENIED',
      },
    },
    false,
    403,
  );
  await expect(autocompletePlaces('Saddar', 's')).rejects.toThrow(
    'Permission denied on the service.',
  );

  respond({}, false, 500);
  await expect(autocompletePlaces('Saddar', 's')).rejects.toThrow('500');
});

test('place details return the address and coordinates', async () => {
  const fetchMock = respond({
    id: 'abc',
    formattedAddress: 'Lalkurti, Rawalpindi, Pakistan',
    location: { latitude: 33.5802222, longitude: 73.0567611 },
  });

  await expect(placeDetails('abc', 'session-1')).resolves.toEqual({
    placeId: 'abc',
    address: 'Lalkurti, Rawalpindi, Pakistan',
    location: { latitude: 33.5802222, longitude: 73.0567611 },
  });
  const request = sentRequest(fetchMock);
  expect(request.method).toBe('GET');
  expect(request.url.origin + request.url.pathname).toBe(
    'https://places.googleapis.com/v1/places/abc',
  );
  expect(request.url.searchParams.get('sessionToken')).toBe('session-1');
  expect(request.headers['X-Goog-Api-Key']).toMatch(/^AIza/);
  // Asking for displayName too would bill the lookup at the Pro tier.
  expect(request.headers['X-Goog-FieldMask']).toBe(
    'id,formattedAddress,location',
  );

  respond({ id: 'abc' });
  await expect(placeDetails('abc', 'session-1')).resolves.toBeNull();
});

test('a driving route decodes its polyline, or is null when none exists', async () => {
  const fetchMock = respond({
    routes: [
      {
        distanceMeters: 16600,
        duration: '1620s',
        polyline: { encodedPolyline: '_p~iF~ps|U_ulLnnqC' },
        localizedValues: {
          distance: { text: '16.6 km' },
          duration: { text: '27 mins' },
          staticDuration: { text: '27 mins' },
        },
      },
    ],
  });
  const origin = { latitude: 33.5802, longitude: 73.0568 };
  const destination = { latitude: 33.7116, longitude: 73.0398 };

  await expect(drivingRoute(origin, destination)).resolves.toEqual({
    points: [
      { latitude: 38.5, longitude: -120.2 },
      { latitude: 40.7, longitude: -120.95 },
    ],
    distance: '16.6 km',
    duration: '27 mins',
    distanceMeters: 16600,
    durationSeconds: 1620,
  });
  const request = sentRequest(fetchMock);
  expect(request.url.href).toBe(
    'https://routes.googleapis.com/directions/v2:computeRoutes',
  );
  expect(request.method).toBe('POST');
  expect(request.headers['X-Goog-FieldMask']).toBe(
    'routes.distanceMeters,routes.duration,routes.polyline.encodedPolyline,routes.localizedValues',
  );
  expect(request.body).toEqual({
    origin: { location: { latLng: origin } },
    destination: { location: { latLng: destination } },
    travelMode: 'DRIVE',
    regionCode: 'pk',
    languageCode: 'en',
    units: 'METRIC',
  });

  respond({});
  await expect(drivingRoute(origin, destination)).resolves.toBeNull();
});

test('only latitude and longitude are sent, as Google rejects other fields', async () => {
  const fetchMock = respond({});
  const fromGps = { latitude: 33.5802, longitude: 73.0568, accuracy: 12 };
  await drivingRoute(fromGps, { latitude: 33.7116, longitude: 73.0398 });
  expect(sentRequest(fetchMock).body.origin.location.latLng).toEqual({
    latitude: 33.5802,
    longitude: 73.0568,
  });
});
