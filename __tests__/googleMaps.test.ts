import {
  autocompletePlaces,
  decodePolyline,
  drivingRoute,
  newSessionToken,
  placeDetails,
} from '../src/services/googleMaps';

const respond = (body: object, ok = true, status = 200) => {
  const fetchMock = jest.fn(async (_url: string) => ({
    ok,
    status,
    json: async () => body,
  }));
  globalThis.fetch = fetchMock as unknown as typeof fetch;
  return fetchMock;
};

const requestedUrl = (fetchMock: jest.Mock) =>
  new URL(fetchMock.mock.calls[0][0] as string);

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
    status: 'OK',
    predictions: [
      {
        place_id: 'abc',
        description: 'Lalkurti, Rawalpindi, Pakistan',
        structured_formatting: {
          main_text: 'Lalkurti',
          secondary_text: 'Rawalpindi, Pakistan',
        },
      },
      { place_id: 'def', description: 'Lalkurti Bazar' },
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

  const url = requestedUrl(fetchMock);
  expect(url.pathname).toBe('/maps/api/place/autocomplete/json');
  expect(url.searchParams.get('input')).toBe('Lalkur');
  expect(url.searchParams.get('components')).toBe('country:pk');
  expect(url.searchParams.get('sessiontoken')).toBe('session-1');
  expect(url.searchParams.get('location')).toBe('33.625,73.04');
  expect(url.searchParams.get('key')).toMatch(/^AIza/);
});

test('no matches is an empty list, and an API error is thrown', async () => {
  respond({ status: 'ZERO_RESULTS', predictions: [] });
  await expect(autocompletePlaces('zzzz', 's')).resolves.toEqual([]);

  respond({ status: 'REQUEST_DENIED', error_message: 'API key invalid' });
  await expect(autocompletePlaces('Saddar', 's')).rejects.toThrow(
    'API key invalid',
  );

  respond({}, false, 500);
  await expect(autocompletePlaces('Saddar', 's')).rejects.toThrow('500');
});

test('place details return the address and coordinates', async () => {
  const fetchMock = respond({
    status: 'OK',
    result: {
      place_id: 'abc',
      name: 'Lalkurti',
      formatted_address: 'Lalkurti, Rawalpindi, Pakistan',
      geometry: { location: { lat: 33.5802222, lng: 73.0567611 } },
    },
  });

  await expect(placeDetails('abc', 'session-1')).resolves.toEqual({
    placeId: 'abc',
    name: 'Lalkurti',
    address: 'Lalkurti, Rawalpindi, Pakistan',
    location: { latitude: 33.5802222, longitude: 73.0567611 },
  });
  const url = requestedUrl(fetchMock);
  expect(url.searchParams.get('place_id')).toBe('abc');
  expect(url.searchParams.get('sessiontoken')).toBe('session-1');
});

test('a driving route decodes its polyline, or is null when none exists', async () => {
  const fetchMock = respond({
    status: 'OK',
    routes: [
      {
        overview_polyline: { points: '_p~iF~ps|U_ulLnnqC' },
        legs: [
          {
            distance: { text: '16.6 km', value: 16600 },
            duration: { text: '27 mins', value: 1620 },
          },
        ],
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
  const url = requestedUrl(fetchMock);
  expect(url.searchParams.get('origin')).toBe('33.5802,73.0568');
  expect(url.searchParams.get('destination')).toBe('33.7116,73.0398');
  expect(url.searchParams.get('mode')).toBe('driving');

  respond({ status: 'ZERO_RESULTS', routes: [] });
  await expect(drivingRoute(origin, destination)).resolves.toBeNull();
});
