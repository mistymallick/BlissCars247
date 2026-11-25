import type { DriverCity } from '../api/types';

export type Option<T extends string> = { id: T; label: string };

export type District = 'ict' | 'rawalpindi';
export type ServiceId =
  | 'taxi'
  | 'rental'
  | 'corporate'
  | 'school'
  | 'wedding'
  | 'events';
export type LicenceCategory = 'ltv' | 'htv' | 'psv';
export type PayoutMethod = 'bank' | 'jazzcash' | 'easypaisa';
export type YesNo = 'yes' | 'no';

export const REGISTRATION_STEPS = 5;

// Minimum age for a driving licence in Pakistan.
export const MIN_DRIVER_AGE = 18;

// Licences and vehicle papers are issued for at most this many years ahead.
export const MAX_VALIDITY_YEARS = 10;

// Where the driver lives, as the API names it.
export const CITIES: Option<DriverCity>[] = [
  { id: 'Islamabad', label: 'Islamabad' },
  { id: 'Rawalpindi', label: 'Rawalpindi' },
];

export const DISTRICTS: Option<District>[] = [
  { id: 'ict', label: 'Islamabad (ICT)' },
  { id: 'rawalpindi', label: 'Rawalpindi' },
];

export const SERVICES: Option<ServiceId>[] = [
  { id: 'taxi', label: 'Everyday Taxi' },
  { id: 'rental', label: 'Car Rental' },
  { id: 'corporate', label: 'Corporate Commute' },
  { id: 'school', label: 'School Run' },
  { id: 'wedding', label: 'Wedding' },
  { id: 'events', label: 'Events' },
];

export function serviceLabel(id: ServiceId): string {
  return SERVICES.find(service => service.id === id)?.label ?? id;
}

export const LICENCE_CATEGORIES: Option<LicenceCategory>[] = [
  { id: 'ltv', label: 'LTV' },
  { id: 'htv', label: 'HTV' },
  { id: 'psv', label: 'PSV' },
];

export const PAYOUT_METHODS: Option<PayoutMethod>[] = [
  { id: 'bank', label: 'Bank account' },
  { id: 'jazzcash', label: 'JazzCash' },
  { id: 'easypaisa', label: 'Easypaisa' },
];

export const YES_NO: Option<YesNo>[] = [
  { id: 'yes', label: 'Yes' },
  { id: 'no', label: 'No' },
];

export type DocumentId =
  | 'photo'
  | 'cnicFront'
  | 'cnicBack'
  | 'licenceFront'
  | 'licenceBack'
  | 'policeCertificate'
  | 'addressProof'
  | 'medicalCertificate'
  | 'registrationBook'
  | 'authorityLetter'
  | 'tokenTax'
  | 'routePermitIct'
  | 'routePermitRawalpindi'
  | 'fitnessCertificate'
  | 'insurance'
  | 'cngCertificate'
  | 'vehicleFront'
  | 'vehicleBack'
  | 'vehicleLeft'
  | 'vehicleRight'
  | 'vehicleInterior';

export type DocumentSpec = {
  id: DocumentId;
  label: string;
  hint?: string;
  // Compliance tracks a "valid until" date for this document.
  expires?: boolean;
};

export type DocumentGroup = { title: string; documents: DocumentSpec[] };

type VehicleAnswers = {
  ownsVehicle: boolean | null;
  vehicleInOwnName: boolean | null;
  cngFitted: boolean | null;
  districts: District[];
};

const ROUTE_PERMITS: Record<District, DocumentSpec> = {
  ict: {
    id: 'routePermitIct',
    label: 'Route permit (ICT)',
    expires: true,
  },
  rawalpindi: {
    id: 'routePermitRawalpindi',
    label: 'Route permit (Rawalpindi)',
    expires: true,
  },
};

// Vehicle papers are only collected when the driver brings their own car.
export function requiredDocuments(answers: VehicleAnswers): DocumentGroup[] {
  const groups: DocumentGroup[] = [
    {
      title: 'Identity',
      documents: [
        {
          id: 'photo',
          label: 'Passport-size photo',
          hint: 'Plain background, face clearly visible',
        },
        { id: 'cnicFront', label: 'CNIC front' },
        { id: 'cnicBack', label: 'CNIC back' },
      ],
    },
    {
      title: 'Licence and vetting',
      documents: [
        { id: 'licenceFront', label: 'Driving licence front' },
        { id: 'licenceBack', label: 'Driving licence back' },
        {
          id: 'policeCertificate',
          label: 'Police character certificate',
          hint: 'ICT Police or Khidmat Markaz, current copy',
        },
        {
          id: 'addressProof',
          label: 'Proof of current address',
          hint: 'Utility bill or rent agreement',
        },
        {
          id: 'medicalCertificate',
          label: 'Medical and eyesight fitness',
          hint: 'Certificate from a registered doctor',
        },
      ],
    },
  ];

  if (!answers.ownsVehicle) {
    return groups;
  }

  const papers: DocumentSpec[] = [
    { id: 'registrationBook', label: 'Registration book' },
  ];
  if (answers.vehicleInOwnName === false) {
    papers.push({
      id: 'authorityLetter',
      label: 'Authority letter',
      hint: 'Signed by the registered owner',
    });
  }
  papers.push({ id: 'tokenTax', label: 'Token tax receipt', expires: true });
  DISTRICTS.forEach(district => {
    if (answers.districts.includes(district.id)) {
      papers.push(ROUTE_PERMITS[district.id]);
    }
  });
  papers.push(
    { id: 'fitnessCertificate', label: 'Fitness certificate', expires: true },
    { id: 'insurance', label: 'Insurance', expires: true },
  );
  if (answers.cngFitted) {
    papers.push({
      id: 'cngCertificate',
      label: 'CNG cylinder inspection',
      expires: true,
    });
  }

  groups.push(
    { title: 'Vehicle papers', documents: papers },
    {
      title: 'Vehicle photos',
      documents: [
        { id: 'vehicleFront', label: 'Vehicle front' },
        { id: 'vehicleBack', label: 'Vehicle back' },
        { id: 'vehicleLeft', label: 'Vehicle left side' },
        { id: 'vehicleRight', label: 'Vehicle right side' },
        { id: 'vehicleInterior', label: 'Vehicle interior' },
      ],
    },
  );
  return groups;
}
