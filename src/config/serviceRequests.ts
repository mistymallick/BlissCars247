import type { BookingStatus } from '../passenger/types';
import { parseDate } from '../utils/date';
import type { Option, ServiceId } from './driverRegistration';

// Every service except Everyday Taxi starts with a request that operations
// quotes or a coordinator approves.
export type RequestServiceId = Exclude<ServiceId, 'taxi'>;

export type RequestField =
  | { id: string; type: 'choice'; label: string; options: Option<string>[] }
  | { id: string; type: 'date'; label: string }
  | { id: string; type: 'place'; label: string; placeholder?: string }
  | {
      id: string;
      type: 'text';
      label: string;
      placeholder?: string;
      numeric?: boolean;
      optional?: boolean;
    };

// Answers as shown to the customer: option labels and formatted dates.
export type Answers = Record<string, string>;

export type ServiceRequestSpec = {
  title: string;
  subtitle: string;
  steps: string[];
  fields: RequestField[];
  submit: string;
  status: BookingStatus;
  summary: (answers: Answers) => string;
  when: (answers: Answers) => string;
  done: string;
  // Checks across fields, on the raw DD/MM/YYYY and option values.
  validate?: (values: Answers) => Answers;
};

export const SERVICE_REQUESTS: Record<RequestServiceId, ServiceRequestSpec> = {
  rental: {
    title: 'Car Rental',
    subtitle:
      'Tell us what you need. Operations sends a quote, then assigns a verified car once you pay.',
    steps: [
      'Choose self-drive or with a driver, the category and your dates.',
      'Operations sends a quote with the rate, deposit and terms.',
      'Accept and pay; a verified vehicle and owner are assigned.',
      'Inspect the car at handover; the deposit is settled after return.',
    ],
    fields: [
      {
        id: 'mode',
        type: 'choice',
        label: 'How will you travel?',
        options: [
          { id: 'selfDrive', label: 'Self-drive' },
          { id: 'withDriver', label: 'With a driver' },
        ],
      },
      {
        id: 'category',
        type: 'choice',
        label: 'Vehicle category',
        options: [
          { id: 'hatchback', label: 'Hatchback' },
          { id: 'sedan', label: 'Sedan' },
          { id: 'suv', label: 'SUV' },
        ],
      },
      { id: 'start', type: 'date', label: 'Start date' },
      { id: 'end', type: 'date', label: 'Return date' },
      {
        id: 'pickup',
        type: 'place',
        label: 'Pickup or delivery area',
        placeholder: 'e.g. Saddar, Rawalpindi',
      },
    ],
    submit: 'Request quote',
    status: 'quoteRequested',
    summary: a => `${a.category} · ${a.mode}`,
    when: a => `${a.start} to ${a.end}`,
    done: 'Operations will send your quote. A car is assigned only after you accept and pay.',
    validate: (values): Answers => {
      const start = parseDate(values.start ?? '');
      const end = parseDate(values.end ?? '');
      return start && end && end < start
        ? { end: 'The return date must be on or after the start date.' }
        : {};
    },
  },
  corporate: {
    title: 'Office / Corporate',
    subtitle:
      'Join your company account to book approved rides and commute shifts.',
    steps: [
      'Enter the code or invite from your company.',
      'Your company coordinator approves your membership.',
      'Book approved rides or join planned shifts; your company is billed.',
    ],
    fields: [
      { id: 'company', type: 'text', label: 'Company code' },
      { id: 'employeeId', type: 'text', label: 'Employee ID', optional: true },
    ],
    submit: 'Request access',
    status: 'pendingApproval',
    summary: a => `Company access · ${a.company}`,
    when: () => 'Waiting for your coordinator',
    done: 'Your company coordinator approves access. Company rides and shifts appear once you are approved.',
  },
  school: {
    title: 'School Run',
    subtitle:
      'Vetted daily school transport, with a verified handover at every stop.',
    steps: [
      'Add your child, their school and your home pickup.',
      'Choose a shared route or a private vehicle.',
      'Operations assigns a school-cleared driver and attendant.',
      'Follow each trip live and get a notice at every handover.',
    ],
    fields: [
      { id: 'child', type: 'text', label: "Child's name" },
      {
        id: 'school',
        type: 'place',
        label: 'School',
        placeholder: 'e.g. Roots College',
      },
      { id: 'home', type: 'place', label: 'Home pickup' },
      {
        id: 'route',
        type: 'choice',
        label: 'Service',
        options: [
          { id: 'shared', label: 'Shared route' },
          { id: 'private', label: 'Private vehicle' },
        ],
      },
      { id: 'start', type: 'date', label: 'First school day' },
    ],
    submit: 'Request a plan',
    status: 'quoteRequested',
    summary: a => `${a.child} · ${a.route}`,
    when: a => `From ${a.start}`,
    done: 'Operations checks route capacity and sends your monthly fee. You add the adults who may receive your child before the first trip.',
  },
  wedding: {
    title: 'Wedding Transportation',
    subtitle: 'Decorated cars, chauffeurs and a coordinator for each function.',
    steps: [
      'Tell us the function, date, venue and vehicles.',
      'Choose the decoration; operations sends an itemised quote.',
      'Pay the advance to reserve the fleet; the balance is due before the event.',
      'On the day, follow every vehicle and your coordinator.',
    ],
    fields: [
      {
        id: 'function',
        type: 'choice',
        label: 'Function',
        options: [
          { id: 'mehndi', label: 'Mehndi' },
          { id: 'baraat', label: 'Baraat' },
          { id: 'walima', label: 'Walima' },
          { id: 'nikah', label: 'Nikah' },
        ],
      },
      { id: 'date', type: 'date', label: 'Event date' },
      {
        id: 'venue',
        type: 'place',
        label: 'Venue',
        placeholder: 'e.g. Blue Lagoon, Rawalpindi',
      },
      {
        id: 'vehicles',
        type: 'text',
        label: 'Number of vehicles',
        numeric: true,
      },
      {
        id: 'decoration',
        type: 'choice',
        label: 'Decoration',
        options: [
          { id: 'premium', label: 'Premium' },
          { id: 'standard', label: 'Standard' },
          { id: 'none', label: 'None' },
        ],
      },
    ],
    submit: 'Request quote',
    status: 'quoteRequested',
    summary: a => `${a.function} · ${a.vehicles} vehicles`,
    when: a => a.date,
    done: 'Operations will send an itemised quote with the advance and cancellation terms.',
  },
  events: {
    title: 'Events Transportation',
    subtitle: 'Group travel with pickup windows and a backup vehicle.',
    steps: [
      'Tell us the event, date, venue and how many people.',
      'Operations plans the vehicles and sends a quote per vehicle.',
      'Pay the advance; your vehicles and a backup are reserved.',
      'Track every vehicle and guest pickup on the day.',
    ],
    fields: [
      {
        id: 'eventType',
        type: 'text',
        label: 'Event',
        placeholder: 'e.g. Corporate conference',
      },
      { id: 'date', type: 'date', label: 'Event date' },
      { id: 'venue', type: 'place', label: 'Venue' },
      { id: 'passengers', type: 'text', label: 'Passengers', numeric: true },
    ],
    submit: 'Request quote',
    status: 'quoteRequested',
    summary: a => `${a.eventType} · ${a.passengers} people`,
    when: a => a.date,
    done: 'Operations will plan the vehicles and send a quote with the advance and cancellation terms.',
  },
};
