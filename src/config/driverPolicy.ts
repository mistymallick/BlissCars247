// Owner-set values. The driver handbook leaves these in [brackets]; the
// numbers below are examples until the owner confirms them.

// Weekly bonus for hitting a ride count with no complaints that week.
export const WEEKLY_BONUS = {
  rides: 40,
  amount: 2000,
};

// Commission ladder: the driver's share of each fare by step.
export const COMMISSION_SHARES = {
  starter: 70,
  regular: 72,
  senior: 75,
};

// Discipline step 3.
export const SUSPENSION_DAYS = 3;

// Code of conduct: no driving tired, take a break after this many hours.
export const BREAK_AFTER_HOURS = 4;

// Payouts land on the same day every week (0 = Sunday ... 5 = Friday).
export const PAYOUT_WEEKDAY = 5;
