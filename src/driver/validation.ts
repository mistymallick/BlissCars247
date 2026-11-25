import {
  MIN_DRIVER_AGE,
  requiredDocuments,
} from '../config/driverRegistration';
import { normalizeCnic } from '../utils/cnic';
import { ageOn, isNotPast, parseDate } from '../utils/date';
import { normalizePkMobile } from '../utils/phone';
import type { RegistrationDraft } from './RegistrationContext';

// Keyed by draft field; document errors use the document id, and
// `${id}Expiry` for its "valid until" date.
export type Errors = Partial<Record<string, string>>;

const PHONE_ERROR = 'Enter a valid Pakistani mobile number, e.g. 0300 1234567.';
const DATE_ERROR = 'Choose a date.';

const isShort = (value: string, min: number) => value.trim().length < min;

// Pakistani IBAN: PK, 2 check digits, 4-letter bank code, 16-character account.
export function normalizeIban(input: string): string | null {
  const iban = input.replace(/\s/g, '').toUpperCase();
  return /^PK\d{2}[A-Z]{4}[A-Z0-9]{16}$/.test(iban) ? iban : null;
}

export function validatePersonal(
  draft: RegistrationDraft,
  today: Date = new Date(),
): Errors {
  const errors: Errors = {};
  if (isShort(draft.fullName, 2)) {
    errors.fullName = 'Enter your full name as on your CNIC.';
  }
  const keepsCnicOnFile = !!draft.cnicOnFile && !draft.cnic.trim();
  if (!normalizeCnic(draft.cnic) && !keepsCnicOnFile) {
    errors.cnic = 'Enter your 13-digit CNIC number.';
  }
  const birth = parseDate(draft.dateOfBirth);
  if (!birth) {
    errors.dateOfBirth = 'Choose your date of birth.';
  } else if (ageOn(birth, today) < MIN_DRIVER_AGE) {
    errors.dateOfBirth = `You must be at least ${MIN_DRIVER_AGE} to drive with Blisscars247.`;
  }
  if (isShort(draft.address, 10)) {
    errors.address = 'Enter your full current address.';
  }
  if (!draft.city) {
    errors.city = 'Choose the city you live in.';
  }
  if (isShort(draft.emergencyName, 2)) {
    errors.emergencyName = 'Enter an emergency contact name.';
  }
  if (!normalizePkMobile(draft.emergencyPhone)) {
    errors.emergencyPhone = PHONE_ERROR;
  }
  if (!draft.identityConsent) {
    errors.identityConsent = 'Please accept to continue.';
  }
  return errors;
}

export function validateLicence(
  draft: RegistrationDraft,
  today: Date = new Date(),
): Errors {
  const errors: Errors = {};
  if (isShort(draft.licenceNumber, 5)) {
    errors.licenceNumber = 'Enter your driving licence number.';
  }
  if (!draft.licenceCategory) {
    errors.licenceCategory = 'Choose your licence category.';
  }
  const expiry = parseDate(draft.licenceExpiry);
  if (!expiry) {
    errors.licenceExpiry = DATE_ERROR;
  } else if (!isNotPast(expiry, today)) {
    errors.licenceExpiry = 'This licence has expired. Renew it to register.';
  }
  if (draft.services.length === 0) {
    errors.services = 'Choose at least one service.';
  }
  if (draft.districts.length === 0) {
    errors.districts = 'Choose where you will drive.';
  }
  return errors;
}

export function validateReferences(draft: RegistrationDraft): Errors {
  const errors: Errors = {};
  if (isShort(draft.reference1Name, 2)) {
    errors.reference1Name = 'Enter the name of your first reference.';
  }
  if (isShort(draft.reference2Name, 2)) {
    errors.reference2Name = 'Enter the name of your second reference.';
  }
  const first = normalizePkMobile(draft.reference1Phone);
  const second = normalizePkMobile(draft.reference2Phone);
  if (!first) {
    errors.reference1Phone = PHONE_ERROR;
  }
  if (!second) {
    errors.reference2Phone = PHONE_ERROR;
  } else if (second === first) {
    errors.reference2Phone = 'Give two different references.';
  }

  if (!draft.payoutMethod) {
    errors.payoutMethod = 'Choose how you want to be paid.';
  }
  if (isShort(draft.payoutTitle, 2)) {
    errors.payoutTitle = 'Enter the account holder name.';
  }
  // A blank account number keeps the one already saved.
  const keepsAccountOnFile =
    !!draft.payoutAccountOnFile && !draft.payoutAccount.trim();
  if (keepsAccountOnFile) {
    return errors;
  }
  if (draft.payoutMethod === 'bank') {
    if (!normalizeIban(draft.payoutAccount)) {
      errors.payoutAccount = 'Enter your 24-character IBAN, starting with PK.';
    }
  } else if (!normalizePkMobile(draft.payoutAccount)) {
    errors.payoutAccount = 'Enter the mobile number of your wallet account.';
  }
  return errors;
}

export function validateVehicle(
  draft: RegistrationDraft,
  today: Date = new Date(),
): Errors {
  const errors: Errors = {};
  if (draft.ownsVehicle === null) {
    errors.ownsVehicle = 'Tell us whether you will bring your own vehicle.';
  }
  if (!draft.ownsVehicle) {
    return errors;
  }
  if (isShort(draft.vehicleModel, 2)) {
    errors.vehicleModel = 'Enter the make and model.';
  }
  const year = Number(draft.vehicleYear);
  const validYear =
    /^\d{4}$/.test(draft.vehicleYear.trim()) &&
    year >= 1980 &&
    year <= today.getFullYear() + 1;
  if (!validYear) {
    errors.vehicleYear = 'Enter the model year, e.g. 2019.';
  }
  if (isShort(draft.vehiclePlate, 3)) {
    errors.vehiclePlate = 'Enter the registration number.';
  }
  if (isShort(draft.vehicleColour, 2)) {
    errors.vehicleColour = 'Enter the colour.';
  }
  if (draft.vehicleInOwnName === null) {
    errors.vehicleInOwnName = 'Choose yes or no.';
  }
  if (draft.cngFitted === null) {
    errors.cngFitted = 'Choose yes or no.';
  }
  return errors;
}

export function validateDocuments(
  draft: RegistrationDraft,
  today: Date = new Date(),
): Errors {
  const errors: Errors = {};
  requiredDocuments(draft).forEach(group =>
    group.documents.forEach(spec => {
      if (!draft.documents[spec.id]) {
        errors[spec.id] = 'Add a photo of this document.';
      }
      if (!spec.expires) {
        return;
      }
      const expiry = parseDate(draft.expiries[spec.id] ?? '');
      if (!expiry) {
        errors[`${spec.id}Expiry`] = DATE_ERROR;
      } else if (!isNotPast(expiry, today)) {
        errors[`${spec.id}Expiry`] = 'This document has expired.';
      }
    }),
  );
  if (!draft.declaration) {
    errors.declaration = 'Please confirm to submit.';
  }
  return errors;
}
