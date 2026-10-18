import { describeDocument, documentState } from '../src/driver/documents';
import {
  awaitingResponse,
  inboxJobs,
  validateCounter,
} from '../src/driver/jobs';
import { sampleDriverData } from '../src/driver/sampleData';
import {
  bandFor,
  commissionStep,
  METRICS,
  type MetricId,
  type MonthStats,
  nextBandAdvice,
  scoreMetric,
  scoreMonth,
  weeklyBonus,
} from '../src/driver/scorecard';
import {
  addDays,
  daysUntil,
  formatMonthKey,
  formatWeekdayDate,
  nextWeekday,
  wholeMonthsBetween,
} from '../src/utils/date';
import { formatPkr } from '../src/utils/money';

// Sunday 18 October 2026.
const TODAY = new Date(2026, 9, 18);

const stats = (patch: Partial<MonthStats> = {}): MonthStats => ({
  month: '2026-10',
  rides: 100,
  onTimeRides: 100,
  complaints: 0,
  acceptedRides: 100,
  driverCancellations: 0,
  fuelEfficiency: 14,
  fuelBenchmark: 14,
  rating: 5,
  ...patch,
});

const metric = (id: MetricId, patch: Partial<MonthStats>) =>
  scoreMetric(METRICS.find(spec => spec.id === id)!, stats(patch));

test('the five metrics add up to 100 points', () => {
  expect(METRICS.reduce((sum, spec) => sum + spec.points, 0)).toBe(100);
  expect(scoreMonth(stats())).toMatchObject({ total: 100 });
});

test.each([
  ['onTime', { onTimeRides: 95 }, 'met', 30],
  ['onTime', { onTimeRides: 94 }, 'close', 15],
  ['onTime', { onTimeRides: 90 }, 'close', 15],
  ['onTime', { onTimeRides: 89 }, 'below', 0],
  ['complaints', { complaints: 1 }, 'met', 25],
  ['complaints', { complaints: 2 }, 'close', 12.5],
  ['complaints', { complaints: 3 }, 'below', 0],
  ['cancellations', { driverCancellations: 3 }, 'met', 20],
  ['cancellations', { driverCancellations: 5 }, 'close', 10],
  ['cancellations', { driverCancellations: 6 }, 'below', 0],
  ['fuel', { fuelEfficiency: 12.6 }, 'met', 15],
  ['fuel', { fuelEfficiency: 11.2 }, 'close', 7.5],
  ['fuel', { fuelEfficiency: 11 }, 'below', 0],
  ['fuel', { fuelEfficiency: 16 }, 'met', 15],
  ['rating', { rating: 4.5 }, 'met', 10],
  ['rating', { rating: 4 }, 'close', 5],
  ['rating', { rating: 3.9 }, 'below', 0],
] as const)('%s with %p is %s for %d points', (id, patch, result, earned) => {
  expect(metric(id, patch)).toMatchObject({ result, earned });
});

test('a metric is scored on the value the driver sees', () => {
  const almost = metric('onTime', { rides: 10000, onTimeRides: 9496 });
  expect(almost.display).toBe('95.0%');
  expect(almost.result).toBe('met');
});

test('bands follow the handbook score ranges', () => {
  expect(bandFor(100).id).toBe('gold');
  expect(bandFor(90).id).toBe('gold');
  expect(bandFor(89.5).id).toBe('silver');
  expect(bandFor(75).id).toBe('silver');
  expect(bandFor(74.5).id).toBe('needsWork');
  expect(bandFor(60).id).toBe('needsWork');
  expect(bandFor(59.5).id).toBe('atRisk');
  expect(bandFor(0).id).toBe('atRisk');
});

test('sample months score as expected and advise on the weakest metric', () => {
  const scores = sampleDriverData(TODAY).months.map(scoreMonth);
  expect(
    scores.map(score => [score.month, score.total, score.band.id]),
  ).toEqual([
    ['2026-10', 85, 'silver'],
    ['2026-09', 82.5, 'silver'],
    ['2026-08', 95, 'gold'],
    ['2026-07', 72.5, 'needsWork'],
  ]);

  const advice = nextBandAdvice(scores[0]);
  expect(advice?.band.id).toBe('gold');
  expect(advice?.points).toBe(5);
  expect(advice?.focus.spec.id).toBe('onTime');
  expect(nextBandAdvice(scores[2])).toBeNull();
});

test('commission steps follow tenure and recent bands', () => {
  expect(commissionStep(2, ['gold']).id).toBe('starter');
  expect(commissionStep(5, ['silver']).id).toBe('regular');
  expect(commissionStep(5, ['needsWork', 'gold']).id).toBe('starter');
  expect(commissionStep(12, ['gold', 'gold', 'gold']).id).toBe('senior');
  expect(commissionStep(11, ['gold', 'gold', 'gold']).id).toBe('regular');
  expect(commissionStep(12, ['gold', 'gold', 'silver']).id).toBe('regular');
  expect(commissionStep(12, ['gold', 'gold']).id).toBe('regular');
});

test('the weekly bonus needs the ride target, no complaints and Silver or better', () => {
  const silver = bandFor(80);
  expect(weeklyBonus(40, 0, silver)).toMatchObject({
    earned: true,
    lost: false,
  });
  expect(weeklyBonus(31, 0, silver)).toMatchObject({
    earned: false,
    target: 40,
  });
  expect(weeklyBonus(45, 1, silver)).toMatchObject({
    earned: false,
    lost: true,
  });
  expect(weeklyBonus(45, 0, bandFor(70))).toMatchObject({
    earned: false,
    eligible: false,
  });
});

test('the inbox shows approved services, and taxi offers only while online', () => {
  const { jobs, services } = sampleDriverData(TODAY);
  const ids = (online: boolean, responses = {}) =>
    inboxJobs(jobs, { online, services, responses }).map(job => job.id);

  expect(ids(true)).toEqual([
    'taxi-1',
    'taxi-2',
    'rental-1',
    'school-1',
    'wedding-1',
    'events-1',
  ]);
  expect(ids(false)).not.toContain('taxi-1');
  expect(ids(false)).toContain('school-1');
  expect(ids(true, { 'taxi-1': { type: 'declined' } })).not.toContain('taxi-1');
  expect(ids(true, { 'taxi-2': { type: 'expired' } })).not.toContain('taxi-2');

  const visible = inboxJobs(jobs, { online: true, services, responses: {} });
  expect(awaitingResponse(visible, {})).toBe(5);
  expect(awaitingResponse(visible, { 'rental-1': { type: 'accepted' } })).toBe(
    4,
  );
});

test('a counteroffer must be whole rupees within the fare limits', () => {
  const limits = { min: 1250, max: 1750 };
  expect(validateCounter('1,550', limits)).toEqual({ amount: 1550 });
  expect(validateCounter('1750', limits)).toEqual({ amount: 1750 });
  expect(validateCounter('1200', limits)).toEqual({
    error: 'Offer between PKR 1,250 and PKR 1,750.',
  });
  expect(validateCounter('15.5', limits)).toEqual({
    error: 'Enter your fare in rupees.',
  });
  expect(validateCounter('', limits)).toEqual({
    error: 'Enter your fare in rupees.',
  });
});

test('documents are flagged 60 days before they lapse', () => {
  const doc = (days: number, kind: 'expiry' | 'review' = 'expiry') => ({
    id: 'insurance',
    label: 'Vehicle insurance',
    kind,
    date: addDays(TODAY, days),
  });

  expect(documentState(doc(61), false, TODAY).state).toBe('valid');
  expect(documentState(doc(60), false, TODAY).state).toBe('renewSoon');
  expect(documentState(doc(0), false, TODAY).state).toBe('renewSoon');
  expect(documentState(doc(-1), false, TODAY).state).toBe('expired');
  expect(documentState(doc(-1), true, TODAY).state).toBe('underReview');

  expect(describeDocument(doc(45), 45)).toBe('Expires in 45 days');
  expect(describeDocument(doc(1), 1)).toBe('Expires in 1 day');
  expect(describeDocument(doc(0), 0)).toBe('Expires today');
  expect(describeDocument(doc(-3), -3)).toBe('Expired');
  expect(describeDocument(doc(20, 'review'), 20)).toBe('Review due in 20 days');
  expect(describeDocument(doc(-3, 'review'), -3)).toBe('Review overdue');
});

test('money and dates format for the driver screens', () => {
  expect(formatPkr(1450)).toBe('PKR 1,450');
  expect(formatPkr(1234567)).toBe('PKR 1,234,567');
  expect(formatPkr(0)).toBe('PKR 0');
  expect(formatPkr(-650)).toBe('-PKR 650');

  expect(wholeMonthsBetween(new Date(2026, 4, 4), TODAY)).toBe(5);
  expect(wholeMonthsBetween(new Date(2026, 4, 20), TODAY)).toBe(4);
  expect(daysUntil(addDays(TODAY, 45), TODAY)).toBe(45);
  expect(daysUntil(addDays(TODAY, -2), TODAY)).toBe(-2);

  const friday = nextWeekday(TODAY, 5);
  expect(formatWeekdayDate(friday)).toBe('Friday 23 Oct');
  expect(nextWeekday(friday, 5)).toEqual(friday);
  expect(formatMonthKey('2026-10')).toBe('October 2026');
});
