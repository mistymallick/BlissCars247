// Objects of the Blisscars247 Mobile API v1, in the API's own field names.

// Customer and driver accounts are separate, and so are their tokens.
export type AppId = 'customer' | 'driver';

export type Locale = 'en' | 'ur';
export type Platform = 'android' | 'ios';

export type AgreementType = 'terms' | 'privacy' | 'safety' | 'driver_agreement';

export type Agreement = {
  id: number;
  type: AgreementType;
  version: string;
  title: string;
  body: string;
  url: string | null;
  is_material: boolean;
  published_at: string;
};

export type Customer = {
  id: number;
  type: 'customer';
  phone: string;
  name: string | null;
  email: string | null;
  locale: Locale;
  status: 'active' | 'suspended';
  phone_verified_at: string | null;
  created_at: string;
};

export type DriverStatus =
  | 'profile_incomplete'
  | 'pending_verification'
  | 'approved'
  | 'rejected'
  | 'suspended';

export type DriverCity = 'Islamabad' | 'Rawalpindi';
export type ApiPayoutMethod = 'bank_account' | 'jazzcash' | 'easypaisa';

export type Driver = {
  id: number;
  type: 'driver';
  phone: string;
  name: string | null;
  cnic_masked: string | null;
  address: string | null;
  city: DriverCity | null;
  payout: {
    method: ApiPayoutMethod | null;
    account_title: string | null;
    account_number_last4: string | null;
  } | null;
  locale: Locale;
  status: DriverStatus;
  status_reason: string | null;
  profile_complete: boolean;
  // Request field names, e.g. 'cnic', 'payout_method'.
  missing_profile_fields: string[];
  can_edit_profile: boolean;
  created_at: string;
};

export type Account = Customer | Driver;

export type Tokens = {
  token_type: 'Bearer';
  access_token: string;
  access_token_expires_at: string;
  expires_in: number;
  refresh_token: string;
  refresh_token_expires_at: string;
};

export type AuthResult = {
  account: Account;
  tokens: Tokens;
  pending_agreements: Agreement[];
};

export type OtpSent = {
  phone: string;
  registered: boolean;
  expires_in: number;
  resend_in: number;
  // Staging only: the code itself, since SMS is not connected there.
  debug_code?: string;
};

export type DeviceInfo = {
  device_name: string;
  device_id: string;
  platform: Platform;
};

export type CustomerProfileUpdate = {
  name?: string | null;
  email?: string | null;
  locale?: Locale;
};

export type DriverProfileUpdate = {
  name?: string;
  cnic?: string;
  address?: string;
  city?: DriverCity;
  payout_method?: ApiPayoutMethod;
  payout_account_title?: string;
  payout_account_number?: string;
  locale?: Locale;
};
