import { errorMessage, isApiError } from '../api/errors';
import type {
  ApiPayoutMethod,
  Driver,
  DriverProfileUpdate,
} from '../api/types';
import type { PayoutMethod } from '../config/driverRegistration';
import { formatCnic, normalizeCnic } from '../utils/cnic';
import { normalizePkMobile } from '../utils/phone';
import type { RegistrationDraft } from './RegistrationContext';
import { normalizeIban, type Errors } from './validation';

// Between the registration draft and the driver profile API (screen D04).

const API_PAYOUT: Record<PayoutMethod, ApiPayoutMethod> = {
  bank: 'bank_account',
  jazzcash: 'jazzcash',
  easypaisa: 'easypaisa',
};

const fromApiPayout = (method: ApiPayoutMethod | null | undefined) =>
  (Object.keys(API_PAYOUT) as PayoutMethod[]).find(
    key => API_PAYOUT[key] === method,
  ) ?? null;

// What the server already holds, so a returning driver need not retype it.
// CNIC and account number come back masked, so they are only marked on file.
export function profileDraft(
  driver: Driver | null,
): Partial<RegistrationDraft> {
  if (!driver) {
    return {};
  }
  return {
    fullName: driver.name ?? '',
    address: driver.address ?? '',
    city: driver.city,
    cnicOnFile: driver.cnic_masked,
    payoutMethod: fromApiPayout(driver.payout?.method),
    payoutTitle: driver.payout?.account_title ?? '',
    payoutAccountOnFile: driver.payout?.account_number_last4 ?? null,
  };
}

// Step 1. A blank CNIC keeps the one on file.
export function personalUpdate(draft: RegistrationDraft): DriverProfileUpdate {
  const cnic = normalizeCnic(draft.cnic);
  return {
    name: draft.fullName.trim(),
    address: draft.address.trim(),
    ...(draft.city ? { city: draft.city } : {}),
    ...(cnic ? { cnic: formatCnic(cnic) } : {}),
  };
}

// Step 3. A blank account number keeps the one on file.
export function payoutUpdate(draft: RegistrationDraft): DriverProfileUpdate {
  if (!draft.payoutMethod) {
    return {};
  }
  let number: string | null;
  if (draft.payoutMethod === 'bank') {
    number = normalizeIban(draft.payoutAccount);
  } else {
    const national = normalizePkMobile(draft.payoutAccount);
    number = national && `0${national}`;
  }
  return {
    payout_method: API_PAYOUT[draft.payoutMethod],
    payout_account_title: draft.payoutTitle.trim(),
    ...(number ? { payout_account_number: number } : {}),
  };
}

// API request fields to the draft fields the screens show errors on.
const DRAFT_FIELDS: Record<string, keyof RegistrationDraft> = {
  name: 'fullName',
  cnic: 'cnic',
  address: 'address',
  city: 'city',
  payout_method: 'payoutMethod',
  payout_account_title: 'payoutTitle',
  payout_account_number: 'payoutAccount',
};

// A failed profile save as field errors, plus a message for the rest.
export function profileErrors(failure: unknown): {
  fields: Errors;
  form?: string;
} {
  if (isApiError(failure, 'cnic_already_registered')) {
    return { fields: { cnic: failure.message } };
  }
  if (isApiError(failure) && failure.isValidation) {
    const fields: Errors = {};
    let other: string | undefined;
    Object.entries(failure.fieldErrors).forEach(([field, messages]) => {
      const key = DRAFT_FIELDS[field];
      if (key) {
        fields[key] = messages[0];
      } else {
        other = other ?? messages[0];
      }
    });
    return {
      fields,
      form: Object.keys(fields).length > 0 ? other : failure.message,
    };
  }
  return { fields: {}, form: errorMessage(failure) };
}
