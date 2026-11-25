import { sendOtp } from '../api/auth';
import { errorMessage, isApiError } from '../api/errors';
import type { AppId } from '../api/types';
import { PK_COUNTRY_CODE } from '../utils/phone';

// A code sent to a number, as the OTP screen needs it.
export type OtpTicket = {
  app: AppId;
  // E.164, e.g. +923001234567.
  phone: string;
  registered: boolean;
  expiresAt: number;
  resendAt: number;
  debugCode?: string;
};

// Reuse a code only while it has at least this long left.
const REUSE_MARGIN_MS = 60000;

let last: OtpTicket | null = null;

export const toE164 = (national: string) => `${PK_COUNTRY_CODE}${national}`;

// Sends a code to a 10-digit national number. A code already sent to the same
// number in this app is reused while it is fresh, so going back and forth
// between log in and sign up does not trip the resend limit. `fresh` always
// sends a new one.
export async function requestOtp(
  app: AppId,
  national: string,
  { fresh = false } = {},
): Promise<OtpTicket> {
  const phone = toE164(national);
  const now = Date.now();
  if (
    !fresh &&
    last &&
    last.app === app &&
    last.phone === phone &&
    last.expiresAt - REUSE_MARGIN_MS > now
  ) {
    return last;
  }
  const sent = await sendOtp(app, phone);
  last = {
    app,
    phone: sent.phone,
    registered: sent.registered,
    expiresAt: now + sent.expires_in * 1000,
    resendAt: now + sent.resend_in * 1000,
    debugCode: sent.debug_code,
  };
  return last;
}

// The code was used or is dead.
export function forgetOtp() {
  last = null;
}

// What to tell the user when a code could not be sent.
export function otpErrorMessage(error: unknown): string {
  if (isApiError(error, 'otp_resend_too_soon') && error.retryAfter) {
    return `Please wait ${error.retryAfter} seconds before asking for another code.`;
  }
  return errorMessage(error);
}
