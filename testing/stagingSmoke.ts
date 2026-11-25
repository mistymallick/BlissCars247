/**
 * Smoke test against the STAGING API, through the app's real API code.
 * Not part of `npm test`, because it talks to the real server. Run with:
 *
 *   npm run smoke:staging
 *
 * STAGING_PHONE=03XXXXXXXXX picks the number (default: the Postman test
 * number). In each app it signs up or logs in that number (staging returns
 * the code), reads /me, forces both kinds of token refresh, checks error
 * shapes, saves a profile change that leaves no trace (the customer name is
 * put back) and signs out. Lines starting with SMOKE are the report.
 */
import * as authApi from '../src/api/auth';
import { clearSession, restoreSession, startSession } from '../src/api/client';
import { API_ORIGIN } from '../src/api/config';
import { ENDPOINTS } from '../src/api/endpoints';
import { isApiError } from '../src/api/errors';
import { updateCustomerProfile, updateDriverProfile } from '../src/api/profile';
import { secureStorage } from '../src/api/secureStorage';
import type { AppId, DriverCity } from '../src/api/types';
import { forgetOtp, requestOtp } from '../src/auth/otp';
import { profileErrors } from '../src/driver/profile';
import { normalizePkMobile } from '../src/utils/phone';

jest.setTimeout(180000);

// Jest runs on Node; the app's type setup has no Node types.
declare const process: { env: Record<string, string | undefined> };

const NATIONAL = normalizePkMobile(process.env.STAGING_PHONE ?? '03001234567');
const SESSION_KEY = 'blisscars247.session';

const log = (line: string) => console.log(`SMOKE ${line}`);

// The fields the app's types expect, to spot any the server adds or drops.
const KEYS = {
  agreement: [
    'id',
    'type',
    'version',
    'title',
    'body',
    'url',
    'is_material',
    'published_at',
  ],
  tokens: [
    'token_type',
    'access_token',
    'access_token_expires_at',
    'expires_in',
    'refresh_token',
    'refresh_token_expires_at',
  ],
  customer: [
    'id',
    'type',
    'phone',
    'name',
    'email',
    'locale',
    'status',
    'phone_verified_at',
    'created_at',
  ],
  driver: [
    'id',
    'type',
    'phone',
    'name',
    'cnic_masked',
    'address',
    'city',
    'payout',
    'locale',
    'status',
    'status_reason',
    'profile_complete',
    'missing_profile_fields',
    'can_edit_profile',
    'created_at',
  ],
};

function compareKeys(label: string, value: object, expected: string[]) {
  const actual = Object.keys(value);
  const missing = expected.filter(key => !actual.includes(key));
  const extra = actual.filter(key => !expected.includes(key));
  log(
    `${label} fields: ${
      missing.length || extra.length
        ? `MISMATCH missing [${missing.join(', ')}] extra [${extra.join(', ')}]`
        : 'as expected'
    }`,
  );
}

type Stored = {
  app: AppId;
  accessToken: string;
  accessExpiresAt: number;
  refreshToken: string;
};

async function stored(): Promise<Stored> {
  const raw = await secureStorage.get(SESSION_KEY);
  if (!raw) {
    throw new Error('No session in secure storage');
  }
  return JSON.parse(raw);
}

async function overwriteStored(session: Stored) {
  await secureStorage.set(SESSION_KEY, JSON.stringify(session));
  await restoreSession();
}

// A request outside the app's client, to see the server's raw answer.
async function rawGet(path: string, token: string) {
  const response = await fetch(`${API_ORIGIN}${path}`, {
    headers: { Accept: 'application/json', Authorization: `Bearer ${token}` },
  });
  const body = await response.json().catch(() => null);
  return `${response.status} ${body?.code ?? '(no code)'}`;
}

const pause = (seconds: number) =>
  new Promise<void>(resolve => setTimeout(() => resolve(), seconds * 1000));

async function sendCode(app: AppId) {
  try {
    return await requestOtp(app, NATIONAL!, { fresh: true });
  } catch (error) {
    if (isApiError(error, 'otp_resend_too_soon') && error.retryAfter) {
      log(`${app}: otp_resend_too_soon, waiting ${error.retryAfter}s`);
      await pause(error.retryAfter + 1);
      return requestOtp(app, NATIONAL!, { fresh: true });
    }
    throw error;
  }
}

async function signIn(app: AppId) {
  const agreements = await authApi.getAgreements(app);
  log(
    `${app}: GET agreements -> ${agreements
      .map(item => `#${item.id} ${item.type} ${item.version}`)
      .join(', ')}`,
  );
  expect(agreements.length).toBeGreaterThan(0);
  compareKeys(`${app} agreement`, agreements[0], KEYS.agreement);
  const agreementIds = agreements.map(item => item.id);

  const ticket = await sendCode(app);
  log(
    `${app}: POST auth/otp -> phone ${ticket.phone}, registered=${
      ticket.registered
    }, debug_code ${
      ticket.debugCode ? 'present' : 'MISSING'
    }, resend in ${Math.round((ticket.resendAt - Date.now()) / 1000)}s`,
  );
  expect(ticket.debugCode).toMatch(/^\d{6}$/);
  const code = ticket.debugCode!;

  const attempt = (tryCode: string) =>
    ticket.registered
      ? authApi.login(app, ticket.phone, tryCode)
      : authApi.register(app, {
          phone: ticket.phone,
          code: tryCode,
          acceptedAgreementIds: agreementIds,
          name: 'Smoke Test',
        });

  // No wrong code first: on staging (2026-11-25) one wrong try left the right
  // code refused as otp_expired, although it answered attempts_remaining=4.
  const result = await attempt(code);
  forgetOtp();
  log(
    `${app}: POST auth/${
      ticket.registered ? 'login' : 'register'
    } -> account #${result.account.id}, status ${result.account.status}, ${
      result.pending_agreements.length
    } pending agreement(s), access token for ${result.tokens.expires_in}s`,
  );
  compareKeys(`${app} account`, result.account, KEYS[app]);
  compareKeys(`${app} tokens`, result.tokens, KEYS.tokens);
  await startSession(app, result.tokens);
  return agreementIds;
}

async function meAndRefresh(app: AppId) {
  const me = await authApi.getMe(app);
  log(`${app}: GET me -> ${me.account.type} ${me.account.phone}`);
  if (me.pending_agreements.length > 0) {
    const left = await authApi.acceptAgreements(
      app,
      me.pending_agreements.map(item => item.id),
    );
    log(`${app}: POST agreements/accept -> ${left.length} still pending`);
  }

  // The access token looks expired: the client refreshes before sending.
  const before = await stored();
  await overwriteStored({ ...before, accessExpiresAt: 0 });
  await authApi.getMe(app);
  const proactive = await stored();
  log(
    `${app}: expired access token -> refreshed before use: ${
      proactive.refreshToken !== before.refreshToken ? 'yes' : 'NO'
    }`,
  );
  expect(proactive.refreshToken).not.toBe(before.refreshToken);

  // The server rejects the access token: the client refreshes and retries.
  log(
    `${app}: unknown access token, raw -> ${await rawGet(
      ENDPOINTS[app].me,
      'not-a-token',
    )}`,
  );
  await overwriteStored({ ...proactive, accessToken: 'not-a-token' });
  await authApi.getMe(app);
  const reactive = await stored();
  log(
    `${app}: 401 -> refreshed and retried: ${
      reactive.refreshToken !== proactive.refreshToken ? 'yes' : 'NO'
    }`,
  );
  expect(reactive.refreshToken).not.toBe(proactive.refreshToken);
  return me.account;
}

// `everywhere` also ends sessions left open by earlier runs.
async function signOut(app: AppId, everywhere = false) {
  const { accessToken } = await stored();
  await authApi.logout(everywhere);
  log(
    `${app}: POST auth/${
      everywhere ? 'logout-all' : 'logout'
    } -> done; old access token on GET me -> ${await rawGet(
      ENDPOINTS[app].me,
      accessToken,
    )}`,
  );
}

beforeAll(async () => {
  expect(typeof fetch).toBe('function');
  expect(NATIONAL).not.toBeNull();
  await clearSession();
  log(`staging ${API_ORIGIN}, number 0${NATIONAL}`);
});

test('customer app against staging', async () => {
  await signIn('customer');
  try {
    const account = await meAndRefresh('customer');

    const { accessToken } = await stored();
    log(
      `customer token on GET driver/me -> ${await rawGet(
        ENDPOINTS.driver.me,
        accessToken,
      )}`,
    );

    const original = account.name;
    const renamed = await updateCustomerProfile({ name: 'Smoke Test Rename' });
    log(`customer: PATCH profile -> name "${renamed.name}"`);
    expect(renamed.name).toBe('Smoke Test Rename');
    await updateCustomerProfile({ email: 'not-an-email' }).then(
      () => {
        throw new Error('An invalid email was accepted');
      },
      error => {
        log(
          `customer: invalid email -> ${error.status} ${
            error.code ?? '(validation)'
          }, errors.email: "${error.fieldError?.('email')}"`,
        );
        expect(error.isValidation).toBe(true);
      },
    );
    const restored = await updateCustomerProfile({ name: original });
    log(`customer: name put back to ${JSON.stringify(restored.name)}`);
  } finally {
    await signOut('customer', true);
  }
});

test('driver app against staging', async () => {
  await signIn('driver');
  try {
    const account = await meAndRefresh('driver');
    if (account.type !== 'driver') {
      throw new Error(`Expected a driver account, got ${account.type}`);
    }
    log(
      `driver: status ${account.status}, can_edit_profile=${
        account.can_edit_profile
      }, missing [${account.missing_profile_fields.join(
        ', ',
      )}], payout ${JSON.stringify(account.payout)}`,
    );

    await updateDriverProfile({ city: 'Lahore' as DriverCity }).then(
      () => {
        throw new Error('An unknown city was accepted');
      },
      error => {
        log(
          `driver: city "Lahore" -> ${error.status} ${
            error.code ?? '(validation)'
          }; shown on fields ${JSON.stringify(profileErrors(error))}`,
        );
      },
    );

    if (account.can_edit_profile) {
      const saved = await updateDriverProfile({
        name: account.name ?? 'Smoke Test',
      });
      log(
        `driver: PATCH profile (same name) -> status ${saved.status}, profile_complete=${saved.profile_complete}`,
      );
      compareKeys('driver account after PATCH', saved, KEYS.driver);
    }
  } finally {
    await signOut('driver');
  }
});
