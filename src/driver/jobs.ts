import type { LatLng } from 'react-native-maps';
import type { ServiceId } from '../config/driverRegistration';
import { formatPkr } from '../utils/money';

// Taxi requests are offers the driver can accept, counter or decline; the rider
// then chooses. Other services send assignments from operations, and confirmed
// routes (School Run, Corporate) arrive as scheduled duties.
export type JobKind = 'offer' | 'assignment' | 'scheduled';

export type Job = {
  id: string;
  service: ServiceId;
  kind: JobKind;
  title: string;
  when: string;
  summary: string;
  pay: number;
  payLabel: string;
  details: { label: string; value: string }[];
  // Pickup first and drop-off last; a single stop is a meeting point or venue.
  stops?: { label: string; coordinate: LatLng }[];
  note?: string;
  responseSeconds?: number;
  fareLimits?: { min: number; max: number };
};

export type JobResponse =
  | { type: 'accepted' }
  | { type: 'countered'; amount: number }
  | { type: 'declined' }
  | { type: 'expired' };

export type JobResponses = Record<string, JobResponse | undefined>;

// What the inbox shows: approved services only, taxi offers only while online,
// and nothing the driver declined or let expire.
export function inboxJobs(
  jobs: Job[],
  options: { online: boolean; services: ServiceId[]; responses: JobResponses },
): Job[] {
  return jobs.filter(job => {
    const response = options.responses[job.id];
    if (response?.type === 'declined' || response?.type === 'expired') {
      return false;
    }
    if (!options.services.includes(job.service)) {
      return false;
    }
    return job.kind !== 'offer' || options.online;
  });
}

// Jobs still waiting on the driver, for the Jobs tab badge.
export function awaitingResponse(jobs: Job[], responses: JobResponses): number {
  return jobs.filter(job => job.kind !== 'scheduled' && !responses[job.id])
    .length;
}

// Counteroffers must be whole rupees within the admin fare limits.
export function validateCounter(
  input: string,
  limits: { min: number; max: number },
): { amount: number } | { error: string } {
  const digits = input.replace(/[,\s]/g, '');
  if (!/^\d+$/.test(digits)) {
    return { error: 'Enter your fare in rupees.' };
  }
  const amount = Number(digits);
  if (amount < limits.min || amount > limits.max) {
    return {
      error: `Offer between ${formatPkr(limits.min)} and ${formatPkr(
        limits.max,
      )}.`,
    };
  }
  return { amount };
}
