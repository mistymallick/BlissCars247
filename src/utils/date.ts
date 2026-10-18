// Parses DD/MM/YYYY (also with - or .) into a local date, or null if invalid.
export function parseDate(input: string): Date | null {
  const match = /^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})$/.exec(input.trim());
  if (!match) {
    return null;
  }
  const day = Number(match[1]);
  const month = Number(match[2]);
  const year = Number(match[3]);
  const date = new Date(year, month - 1, day);
  const real =
    date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day;
  return real ? date : null;
}

// True when the date is today or later.
export function isNotPast(date: Date, today: Date = new Date()): boolean {
  return date.getTime() >= startOfDay(today).getTime();
}

const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

const WEEKDAYS = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
];

export function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

export function addDays(date: Date, days: number): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
}

export function addMonths(date: Date, months: number): Date {
  return new Date(date.getFullYear(), date.getMonth() + months, 1);
}

// Calendar days from today until the date; negative once it has passed.
export function daysUntil(date: Date, today: Date = new Date()): number {
  const ms = startOfDay(date).getTime() - startOfDay(today).getTime();
  return Math.round(ms / 86400000);
}

export function addYears(date: Date, years: number): Date {
  return new Date(date.getFullYear() + years, date.getMonth(), date.getDate());
}

// The inverse of parseDate: a date as DD/MM/YYYY.
export function toDdMmYyyy(date: Date): string {
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  return `${day}/${month}/${date.getFullYear()}`;
}

// Age in completed years on the given day.
export function ageOn(birth: Date, today: Date = new Date()): number {
  return Math.floor(wholeMonthsBetween(birth, today) / 12);
}

// Completed months between two dates, e.g. 4 May to 18 Oct is 5.
export function wholeMonthsBetween(start: Date, end: Date): number {
  const months =
    (end.getFullYear() - start.getFullYear()) * 12 +
    end.getMonth() -
    start.getMonth();
  return end.getDate() < start.getDate() ? months - 1 : months;
}

// The next given weekday (0 = Sunday), counting today if it matches.
export function nextWeekday(today: Date, weekday: number): Date {
  return addDays(today, (weekday - today.getDay() + 7) % 7);
}

// "YYYY-MM" key for grouping by month.
export function monthKey(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(
    2,
    '0',
  )}`;
}

// "2026-10" -> "October 2026".
export function formatMonthKey(key: string): string {
  const [year, month] = key.split('-').map(Number);
  return `${MONTHS[month - 1]} ${year}`;
}

// "17 Dec 2026".
export function formatDate(date: Date): string {
  return `${date.getDate()} ${MONTHS[date.getMonth()].slice(
    0,
    3,
  )} ${date.getFullYear()}`;
}

// "Friday 23 Oct".
export function formatWeekdayDate(date: Date): string {
  return `${WEEKDAYS[date.getDay()]} ${date.getDate()} ${MONTHS[
    date.getMonth()
  ].slice(0, 3)}`;
}
