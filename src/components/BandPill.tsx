import React from 'react';
import type { Band, BandId } from '../driver/scorecard';
import { StatusPill, type Tone } from './StatusPill';

const BAND_TONES: Record<BandId, Tone> = {
  gold: 'success',
  silver: 'info',
  needsWork: 'warning',
  atRisk: 'error',
};

export function bandTone(id: BandId): Tone {
  return BAND_TONES[id];
}

export function BandPill({ band }: { band: Band }) {
  return <StatusPill label={band.label} tone={BAND_TONES[band.id]} />;
}

// 85 -> "85", 82.5 -> "82.5".
export function formatPoints(points: number): string {
  return Number.isInteger(points) ? String(points) : points.toFixed(1);
}
