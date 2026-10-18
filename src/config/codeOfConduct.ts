import { BREAK_AFTER_HOURS, SUSPENSION_DAYS } from './driverPolicy';

// From the driver handbook. Every driver signs this before their first ride.
export const CODE_OF_CONDUCT: { title: string; body: string }[] = [
  {
    title: 'Punctuality',
    body: 'Arrive at the pickup point on time, or a few minutes early. If you will be late, message or call the passenger before the booked time, not after.',
  },
  {
    title: 'Appearance and vehicle',
    body: 'Be neat and clean. The car is washed, the interior vacuumed, and there is no smell of smoke or food. AC works, and the passenger chooses whether it is on.',
  },
  {
    title: 'Respect for passengers',
    body: "Greet the passenger by name and help with luggage. Keep music low or off unless the passenger asks. No personal phone calls during a ride. Do not start personal conversations, ask private questions, or comment on a passenger's appearance. Women passengers may sit in the back and are never asked to sit in front.",
  },
  {
    title: 'Fares and payments',
    body: 'Charge only the fare chart or the quoted fare. No bargaining at the destination. Give change and a receipt when asked. Never ask for a tip.',
  },
  {
    title: 'Safety',
    body: `Follow speed limits and seatbelt rules. No mobile phone in hand while driving. No driving tired; take a break after ${BREAK_AFTER_HOURS} hours. Follow the passenger's preferred route, or explain why another is faster.`,
  },
  {
    title: 'Strictly prohibited',
    body: "Alcohol, drugs or any intoxicant. Weapons in the car. Picking up other passengers during a booked ride. Smoking in the car. Sharing a passenger's number or address with anyone.",
  },
  {
    title: 'Lost items',
    body: 'Check the car after every ride. Report and return anything left behind within the same day.',
  },
];

export type DisciplineStep =
  | 'verbal'
  | 'written'
  | 'suspension'
  | 'termination';

export const DISCIPLINE_STEPS: { id: DisciplineStep; label: string }[] = [
  { id: 'verbal', label: 'Verbal warning, noted on the scorecard' },
  { id: 'written', label: 'Written warning' },
  { id: 'suspension', label: `Suspension of ${SUSPENSION_DAYS} days` },
  { id: 'termination', label: 'Termination' },
];

export const IMMEDIATE_TERMINATION =
  'Harassment, intoxication, violence or fare fraud mean immediate termination, with no warnings.';
