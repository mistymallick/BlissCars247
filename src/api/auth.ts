import {
  authRequest,
  clearSession,
  currentApp,
  publicRequest,
  sessionId,
} from './client';
import { deviceInfo } from './device';
import { ENDPOINTS } from './endpoints';
import type {
  Account,
  Agreement,
  AppId,
  AuthResult,
  Locale,
  OtpSent,
} from './types';

type Data<T> = { message?: string; data: T };

// Section 5 of the API reference: routes shared by both apps.

export async function getAgreements(app: AppId): Promise<Agreement[]> {
  const body = await publicRequest<Data<Agreement[]>>(
    'GET',
    ENDPOINTS[app].agreements,
  );
  return body.data;
}

export async function sendOtp(app: AppId, phone: string): Promise<OtpSent> {
  const body = await publicRequest<Data<OtpSent>>('POST', ENDPOINTS[app].otp, {
    phone,
  });
  return body.data;
}

export type Registration = {
  phone: string;
  code: string;
  acceptedAgreementIds: number[];
  name?: string;
  email?: string;
  locale?: Locale;
};

export async function register(
  app: AppId,
  registration: Registration,
): Promise<AuthResult> {
  const { acceptedAgreementIds, ...fields } = registration;
  const body = await publicRequest<Data<AuthResult>>(
    'POST',
    ENDPOINTS[app].register,
    {
      ...fields,
      accepted_agreement_ids: acceptedAgreementIds,
      ...(await deviceInfo()),
    },
  );
  return body.data;
}

export async function login(
  app: AppId,
  phone: string,
  code: string,
): Promise<AuthResult> {
  const body = await publicRequest<Data<AuthResult>>(
    'POST',
    ENDPOINTS[app].login,
    { phone, code, ...(await deviceInfo()) },
  );
  return body.data;
}

export type Me = { account: Account; pending_agreements: Agreement[] };

export async function getMe(app: AppId): Promise<Me> {
  const body = await authRequest<Data<Me>>('GET', ENDPOINTS[app].me);
  return body.data;
}

// Returns the agreements still pending afterwards.
export async function acceptAgreements(
  app: AppId,
  agreementIds: number[],
): Promise<Agreement[]> {
  const body = await authRequest<Data<{ pending_agreements: Agreement[] }>>(
    'POST',
    ENDPOINTS[app].acceptAgreements,
    { agreement_ids: agreementIds },
  );
  return body.data.pending_agreements;
}

// Ends this device's session on the server, or with `everywhere` every
// session of the account, then forgets the tokens. The server call is best
// effort: the tokens are forgotten either way.
export async function logout(everywhere = false): Promise<void> {
  const app = currentApp();
  if (!app) {
    return;
  }
  const id = sessionId();
  try {
    await authRequest(
      'POST',
      everywhere ? ENDPOINTS[app].logoutAll : ENDPOINTS[app].logout,
    );
  } catch {
    // Offline or already ended: the tokens still go.
  }
  await clearSession(id);
}
