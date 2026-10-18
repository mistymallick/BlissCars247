import { COMMISSION_SHARES, WEEKLY_BONUS } from '../config/driverPolicy';

// Monthly scorecard from the driver handbook: five metrics worth 100 points.

export type MonthStats = {
  month: string; // YYYY-MM
  rides: number;
  onTimeRides: number; // arrived within 5 minutes of the booked time
  complaints: number; // valid complaints only
  acceptedRides: number;
  driverCancellations: number;
  fuelEfficiency: number; // km per litre, or per kg of CNG
  fuelBenchmark: number; // the car's benchmark in the same unit
  rating: number; // average post-ride rating out of 5
};

export type MetricId =
  | 'onTime'
  | 'complaints'
  | 'cancellations'
  | 'fuel'
  | 'rating';

// Full points when the target is met, half when close, zero when well below.
export type MetricResult = 'met' | 'close' | 'below';

export type MetricSpec = {
  id: MetricId;
  label: string;
  measure: string;
  target: string;
  points: number;
  higherIsBetter: boolean;
  full: number;
  half: number;
  decimals: number;
  unit: (value: string) => string;
  read: (stats: MonthStats) => number;
  tip: string;
};

const percent = (part: number, whole: number) =>
  whole === 0 ? 0 : (part * 100) / whole;

// The handbook gives "close" only for on-time (90 to 95%); the other half-point
// bands are our reading of "close" and should be confirmed by the owner.
export const METRICS: MetricSpec[] = [
  {
    id: 'onTime',
    label: 'On-time rate',
    measure: 'Arrived within 5 minutes of booked time, as % of rides',
    target: '95% or more',
    points: 30,
    higherIsBetter: true,
    full: 95,
    half: 90,
    decimals: 1,
    unit: value => `${value}%`,
    read: stats => percent(stats.onTimeRides, stats.rides),
    tip: 'Arrive within 5 minutes of the booked time on 95% of rides.',
  },
  {
    id: 'complaints',
    label: 'Complaints',
    measure: 'Valid complaints per 100 rides',
    target: '0 to 1',
    points: 25,
    higherIsBetter: false,
    full: 1,
    half: 2,
    decimals: 1,
    unit: value => `${value} per 100 rides`,
    read: stats => percent(stats.complaints, stats.rides),
    tip: 'Keep valid complaints to 1 or fewer per 100 rides.',
  },
  {
    id: 'cancellations',
    label: 'Cancellations',
    measure: 'Driver-initiated cancellations, as % of accepted rides',
    target: '3% or less',
    points: 20,
    higherIsBetter: false,
    full: 3,
    half: 5,
    decimals: 1,
    unit: value => `${value}%`,
    read: stats => percent(stats.driverCancellations, stats.acceptedRides),
    tip: 'Keep your own cancellations to 3% of accepted rides or less.',
  },
  {
    id: 'fuel',
    label: 'Fuel efficiency',
    measure: "km per litre (or per kg CNG) against the car's benchmark",
    target: 'Within 10% of benchmark',
    points: 15,
    higherIsBetter: true,
    full: 90,
    half: 80,
    decimals: 0,
    unit: value => `${value}% of benchmark`,
    read: stats => percent(stats.fuelEfficiency, stats.fuelBenchmark),
    tip: "Stay within 10% of your car's fuel benchmark.",
  },
  {
    id: 'rating',
    label: 'Passenger feedback',
    measure: 'Average rating from post-ride messages',
    target: '4.5 out of 5 or more',
    points: 10,
    higherIsBetter: true,
    full: 4.5,
    half: 4,
    decimals: 1,
    unit: value => `${value} / 5`,
    read: stats => stats.rating,
    tip: 'Lift your average passenger rating to 4.5 or more.',
  },
];

export type BandId = 'gold' | 'silver' | 'needsWork' | 'atRisk';

export type Band = {
  id: BandId;
  label: string;
  min: number;
  range: string;
  outcome: string;
  bonusEligible: boolean;
};

export const BANDS: Band[] = [
  {
    id: 'gold',
    label: 'Gold',
    min: 90,
    range: '90 to 100',
    outcome: 'Top commission step, first pick of corporate and airport rides',
    bonusEligible: true,
  },
  {
    id: 'silver',
    label: 'Silver',
    min: 75,
    range: '75 to 89',
    outcome: 'Standard commission, eligible for weekly bonus',
    bonusEligible: true,
  },
  {
    id: 'needsWork',
    label: 'Needs work',
    min: 60,
    range: '60 to 74',
    outcome: 'One-to-one review and a 30-day improvement plan',
    bonusEligible: false,
  },
  {
    id: 'atRisk',
    label: 'At risk',
    min: 0,
    range: 'Below 60',
    outcome: 'Written warning; two months in a row leads to review of contract',
    bonusEligible: false,
  },
];

export function bandFor(score: number): Band {
  return BANDS.find(band => score >= band.min) ?? BANDS[BANDS.length - 1];
}

export type MetricScore = {
  spec: MetricSpec;
  value: number;
  display: string;
  result: MetricResult;
  earned: number;
};

export type MonthScore = {
  month: string;
  rides: number;
  metrics: MetricScore[];
  total: number;
  band: Band;
};

// Scores the value as displayed, so a shown "95.0%" never earns half points.
export function scoreMetric(spec: MetricSpec, stats: MonthStats): MetricScore {
  const factor = 10 ** spec.decimals;
  const value = Math.round(spec.read(stats) * factor) / factor;
  const reaches = (limit: number) =>
    spec.higherIsBetter ? value >= limit : value <= limit;
  const result: MetricResult = reaches(spec.full)
    ? 'met'
    : reaches(spec.half)
    ? 'close'
    : 'below';
  const earned =
    result === 'met' ? spec.points : result === 'close' ? spec.points / 2 : 0;
  return {
    spec,
    value,
    display: spec.unit(value.toFixed(spec.decimals)),
    result,
    earned,
  };
}

export function scoreMonth(stats: MonthStats): MonthScore {
  const metrics = METRICS.map(spec => scoreMetric(spec, stats));
  const total = metrics.reduce((sum, metric) => sum + metric.earned, 0);
  return {
    month: stats.month,
    rides: stats.rides,
    metrics,
    total,
    band: bandFor(total),
  };
}

// The band above this score, the points still needed, and the metric that
// would recover the most points. Null once the driver is Gold.
export function nextBandAdvice(score: MonthScore) {
  const index = BANDS.findIndex(band => band.id === score.band.id);
  if (index === 0) {
    return null;
  }
  const next = BANDS[index - 1];
  const focus = [...score.metrics].sort(
    (a, b) => b.spec.points - b.earned - (a.spec.points - a.earned),
  )[0];
  return { band: next, points: next.min - score.total, focus };
}

export type CommissionStepId = 'starter' | 'regular' | 'senior';

export type CommissionStep = {
  id: CommissionStepId;
  label: string;
  qualifies: string;
  share: number;
};

export const COMMISSION_STEPS: CommissionStep[] = [
  {
    id: 'starter',
    label: 'Starter',
    qualifies: 'First 3 months',
    share: COMMISSION_SHARES.starter,
  },
  {
    id: 'regular',
    label: 'Regular',
    qualifies: '3+ months, Silver or above',
    share: COMMISSION_SHARES.regular,
  },
  {
    id: 'senior',
    label: 'Senior',
    qualifies: '12+ months, Gold for 3 months running',
    share: COMMISSION_SHARES.senior,
  },
];

// `recentBands` are completed months, newest first. A driver past 3 months who
// drops below Silver stays on the Starter share until they recover.
export function commissionStep(
  tenureMonths: number,
  recentBands: BandId[],
): CommissionStep {
  const lastThree = recentBands.slice(0, 3);
  const goldRun =
    lastThree.length === 3 && lastThree.every(band => band === 'gold');
  const silverOrAbove =
    recentBands[0] === 'gold' || recentBands[0] === 'silver';

  const id: CommissionStepId =
    tenureMonths >= 12 && goldRun
      ? 'senior'
      : tenureMonths >= 3 && silverOrAbove
      ? 'regular'
      : 'starter';
  return COMMISSION_STEPS.find(step => step.id === id)!;
}

export type WeeklyBonus = {
  rides: number;
  target: number;
  amount: number;
  eligible: boolean;
  earned: boolean;
  // A complaint this week rules the bonus out until next week.
  lost: boolean;
};

export function weeklyBonus(
  rides: number,
  complaints: number,
  band: Band,
): WeeklyBonus {
  const lost = complaints > 0;
  return {
    rides,
    target: WEEKLY_BONUS.rides,
    amount: WEEKLY_BONUS.amount,
    eligible: band.bonusEligible,
    earned: band.bonusEligible && !lost && rides >= WEEKLY_BONUS.rides,
    lost,
  };
}
