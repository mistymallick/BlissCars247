import { SERVICE_REQUESTS } from '../src/config/serviceRequests';
import { TAXI_CATEGORIES } from '../src/config/taxiFares';
import { offerLimits, suggestedFare } from '../src/passenger/fares';
import {
  readableAnswers,
  requestDetails,
  validateRequest,
} from '../src/passenger/requests';
import { sampleDriverOffers } from '../src/passenger/sampleData';

const scale = (id: string) =>
  TAXI_CATEGORIES.find(category => category.id === id)!.scale;

test('the suggested fare is base plus distance plus time, to the nearest 10', () => {
  // Lalkurti to Blue Area: 16.6 km, 27 minutes.
  expect(suggestedFare(scale('economy'), 16600, 1620)).toBe(1380);
  expect(suggestedFare(scale('comfort'), 16600, 1620)).toBe(1750);
  expect(suggestedFare(scale('xl'), 16600, 1620)).toBe(2150);
});

test('a short trip costs at least the category minimum', () => {
  expect(suggestedFare(scale('economy'), 500, 120)).toBe(400);
  expect(suggestedFare(scale('xl'), 500, 120)).toBe(700);
});

test('rider offers stay between 85% and 150% of the suggestion', () => {
  expect(offerLimits(1380)).toEqual({ min: 1170, max: 2070 });
  expect(offerLimits(400)).toEqual({ min: 340, max: 600 });
});

test('the first driver takes the rider fare and the rest counter', () => {
  const offers = sampleDriverOffers('economy', 1380);
  expect(offers.map(offer => [offer.name, offer.fare])).toEqual([
    ['Ali Khan', 1380],
    ['Sara Malik', 1430],
    ['Hamza Raza', 1410],
  ]);
  expect(sampleDriverOffers('xl', 2150)).toHaveLength(2);
});

test('a rental request needs every answer and a return on or after the start', () => {
  const rental = SERVICE_REQUESTS.rental;
  expect(validateRequest(rental, {})).toEqual({
    mode: 'Choose one.',
    category: 'Choose one.',
    start: 'Choose a date.',
    end: 'Choose a date.',
    pickup: 'Fill this in.',
  });

  const values = {
    mode: 'selfDrive',
    category: 'sedan',
    start: '25/10/2026',
    end: '23/10/2026',
    pickup: 'Saddar, Rawalpindi',
  };
  expect(validateRequest(rental, values)).toEqual({
    end: 'The return date must be on or after the start date.',
  });
  expect(validateRequest(rental, { ...values, end: '25/10/2026' })).toEqual({});
});

test('optional and numeric fields are checked as such', () => {
  expect(
    validateRequest(SERVICE_REQUESTS.corporate, { company: 'ACME' }),
  ).toEqual({});
  expect(
    validateRequest(SERVICE_REQUESTS.events, {
      eventType: 'Conference',
      date: '01/11/2026',
      venue: 'Serena Hotel',
      passengers: '0',
    }),
  ).toEqual({ passengers: 'Enter a number, e.g. 5.' });
});

test('answers read back with option labels and formatted dates', () => {
  const rental = SERVICE_REQUESTS.rental;
  const values = {
    mode: 'withDriver',
    category: 'suv',
    start: '25/10/2026',
    end: '27/10/2026',
    pickup: 'Saddar, Rawalpindi',
  };
  const answers = readableAnswers(rental, values);
  expect(rental.summary(answers)).toBe('SUV · With a driver');
  expect(rental.when(answers)).toBe('25 Oct 2026 to 27 Oct 2026');
  expect(requestDetails(rental, values)).toContainEqual({
    label: 'Pickup or delivery area',
    value: 'Saddar, Rawalpindi',
  });
});
