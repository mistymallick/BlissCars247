import { daysUntil } from '../utils/date';

export type DriverDocument = {
  id: string;
  label: string;
  // Licences and permits expire; a police certificate is due for review.
  kind: 'expiry' | 'review';
  date: Date;
};

export type DocumentState = 'valid' | 'renewSoon' | 'expired' | 'underReview';

// Reminders start this many days before a document lapses.
export const RENEWAL_WINDOW_DAYS = 60;

// An uploaded renewal stays under review until compliance approves it, and an
// expired document keeps blocking until then.
export function documentState(
  doc: DriverDocument,
  renewalUploaded: boolean,
  today: Date = new Date(),
): { state: DocumentState; daysLeft: number } {
  const daysLeft = daysUntil(doc.date, today);
  const state: DocumentState = renewalUploaded
    ? 'underReview'
    : daysLeft < 0
    ? 'expired'
    : daysLeft <= RENEWAL_WINDOW_DAYS
    ? 'renewSoon'
    : 'valid';
  return { state, daysLeft };
}

export function isLapsed(doc: DriverDocument, today: Date = new Date()) {
  return daysUntil(doc.date, today) < 0;
}

export function describeDocument(
  doc: DriverDocument,
  daysLeft: number,
): string {
  const verb = doc.kind === 'review' ? 'Review due' : 'Expires';
  if (daysLeft < 0) {
    return doc.kind === 'review' ? 'Review overdue' : 'Expired';
  }
  if (daysLeft === 0) {
    return `${verb} today`;
  }
  return `${verb} in ${daysLeft} day${daysLeft === 1 ? '' : 's'}`;
}
