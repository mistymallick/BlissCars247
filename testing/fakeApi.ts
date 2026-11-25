import { API_ORIGIN } from '../src/api/config';
import type {
  Account,
  Agreement,
  AgreementType,
  AppId,
  Customer,
  Driver,
  Tokens,
} from '../src/api/types';

// An in-memory stand-in for the Blisscars247 Mobile API v1, for tests.
// Install its `fetch` as global.fetch. Every code is CODE, as on staging.

export const CODE = '123456';

type Body = Record<string, unknown>;

export type Call = {
  method: string;
  path: string;
  body?: Body;
  headers: Record<string, string>;
};

type Reply = [status: number, body: unknown];

export const agreement = (
  id: number,
  type: AgreementType,
  title: string,
  version = '2026.11',
): Agreement => ({
  id,
  type,
  version,
  title,
  body: `${title} text.`,
  url: null,
  is_material: true,
  published_at: '2026-11-23T13:30:53+05:00',
});

const CURRENT: Record<AppId, Agreement[]> = {
  customer: [
    agreement(1, 'terms', 'Rider Terms of Service'),
    agreement(2, 'privacy', 'Privacy Policy'),
    agreement(3, 'safety', 'Safety Guidelines'),
  ],
  driver: [
    agreement(4, 'driver_agreement', 'Driver Agreement'),
    agreement(5, 'privacy', 'Privacy Policy'),
  ],
};

const CREATED_AT = '2026-11-23T19:40:12+05:00';

const error = (status: number, code: string, message: string, meta?: Body) =>
  [status, { message, code, ...(meta ? { meta } : {}) }] as Reply;

function newAccount(
  app: AppId,
  id: number,
  phone: string,
  fields: Partial<Account>,
): Account {
  if (app === 'customer') {
    return {
      id,
      type: 'customer',
      phone,
      name: null,
      email: null,
      locale: 'en',
      status: 'active',
      phone_verified_at: CREATED_AT,
      created_at: CREATED_AT,
      ...(fields as Partial<Customer>),
    };
  }
  return withProfileStatus({
    id,
    type: 'driver',
    phone,
    name: null,
    cnic_masked: null,
    address: null,
    city: null,
    payout: null,
    locale: 'en',
    status: 'profile_incomplete',
    status_reason: null,
    profile_complete: false,
    missing_profile_fields: [],
    can_edit_profile: true,
    created_at: CREATED_AT,
    ...(fields as Partial<Driver>),
  });
}

// Recomputes the missing fields; a complete profile goes to verification.
function withProfileStatus(driver: Driver): Driver {
  const present: Record<string, unknown> = {
    name: driver.name,
    cnic: driver.cnic_masked,
    address: driver.address,
    city: driver.city,
    payout_method: driver.payout?.method,
    payout_account_title: driver.payout?.account_title,
    payout_account_number: driver.payout?.account_number_last4,
  };
  const missing = Object.keys(present).filter(field => !present[field]);
  return {
    ...driver,
    missing_profile_fields: missing,
    profile_complete: missing.length === 0,
    status:
      missing.length === 0 && driver.status === 'profile_incomplete'
        ? 'pending_verification'
        : driver.status,
  };
}

function patchDriver(driver: Driver, body: Body): Driver {
  const text = (key: string) => body[key] as string | undefined;
  const payoutChanged = [
    'payout_method',
    'payout_account_title',
    'payout_account_number',
  ].some(key => key in body);
  return withProfileStatus({
    ...driver,
    name: text('name') ?? driver.name,
    address: text('address') ?? driver.address,
    city: (text('city') as Driver['city']) ?? driver.city,
    cnic_masked: text('cnic')
      ? `*****-*******-${text('cnic')!.slice(-1)}`
      : driver.cnic_masked,
    payout: payoutChanged
      ? {
          method:
            (text('payout_method') as NonNullable<
              Driver['payout']
            >['method']) ??
            driver.payout?.method ??
            null,
          account_title:
            text('payout_account_title') ??
            driver.payout?.account_title ??
            null,
          account_number_last4:
            text('payout_account_number')?.slice(-4) ??
            driver.payout?.account_number_last4 ??
            null,
        }
      : driver.payout,
  });
}

export function createFakeApi() {
  const accounts: Record<AppId, Map<string, Account>> = {
    customer: new Map(),
    driver: new Map(),
  };
  // Token -> owner.
  const access = new Map<string, { app: AppId; phone: string }>();
  const refresh = new Map<string, { app: AppId; phone: string }>();
  const pending: Record<AppId, Agreement[]> = { customer: [], driver: [] };
  const disabled = new Set<string>();
  const takenCnics = new Set<string>();
  const wrongTries = new Map<string, number>();
  const calls: Call[] = [];
  let nextId = 1;
  let nextToken = 1;

  const issue = (app: AppId, phone: string): Tokens => {
    const n = nextToken++;
    access.set(`access-${n}`, { app, phone });
    refresh.set(`refresh-${n}`, { app, phone });
    return {
      token_type: 'Bearer',
      access_token: `access-${n}`,
      access_token_expires_at: '2026-11-23T19:55:12+05:00',
      expires_in: 900,
      refresh_token: `refresh-${n}`,
      refresh_token_expires_at: '2026-12-23T19:40:12+05:00',
    };
  };

  const checkCode = (
    app: AppId,
    phone: string,
    code: unknown,
  ): Reply | null => {
    if (code === CODE) {
      wrongTries.delete(`${app}${phone}`);
      return null;
    }
    const tries = (wrongTries.get(`${app}${phone}`) ?? 0) + 1;
    wrongTries.set(`${app}${phone}`, tries);
    return tries >= 5
      ? error(422, 'otp_attempts_exceeded', 'Too many wrong codes.')
      : error(422, 'otp_invalid', 'The code is incorrect.', {
          attempts_remaining: 5 - tries,
        });
  };

  const route = (call: Call): Reply => {
    // /api/v1/{customer|driver}/...
    const [, api, version, app, ...rest] = call.path.split('/') as [
      string,
      string,
      string,
      AppId,
      ...string[],
    ];
    if (api !== 'api' || version !== 'v1' || !(app in accounts)) {
      return [404, { message: 'Not found.' }];
    }
    const endpoint = `${call.method} ${rest.join('/')}`;
    const body = call.body ?? {};
    const phone = String(body.phone ?? '');

    switch (endpoint) {
      case 'GET agreements':
        return [200, { data: CURRENT[app] }];
      case 'POST auth/otp':
        return [
          200,
          {
            message: 'Verification code sent.',
            data: {
              phone,
              registered: accounts[app].has(phone),
              expires_in: 300,
              resend_in: 45,
              debug_code: CODE,
            },
          },
        ];
      case 'POST auth/register': {
        if (accounts[app].has(phone)) {
          return error(
            409,
            'account_exists',
            'This number is already registered.',
          );
        }
        const accepted = (body.accepted_agreement_ids as number[]) ?? [];
        const missing = CURRENT[app]
          .map(item => item.id)
          .filter(id => !accepted.includes(id));
        if (missing.length > 0) {
          return error(422, 'agreements_required', 'Please accept the terms.', {
            required_agreement_ids: missing,
          });
        }
        const wrong = checkCode(app, phone, body.code);
        if (wrong) {
          return wrong;
        }
        const created = newAccount(app, nextId++, phone, {
          name: (body.name as string | undefined) ?? null,
        });
        accounts[app].set(phone, created);
        return [
          201,
          {
            message: 'Account created.',
            data: {
              account: created,
              tokens: issue(app, phone),
              pending_agreements: [],
            },
          },
        ];
      }
      case 'POST auth/login': {
        const found = accounts[app].get(phone);
        if (!found) {
          return error(
            404,
            'account_not_found',
            'No account with this number.',
          );
        }
        if (disabled.has(`${app}${phone}`)) {
          return error(403, 'account_disabled', 'This account is suspended.');
        }
        const wrong = checkCode(app, phone, body.code);
        if (wrong) {
          return wrong;
        }
        return [
          200,
          {
            message: 'Signed in.',
            data: {
              account: found,
              tokens: issue(app, phone),
              pending_agreements: pending[app],
            },
          },
        ];
      }
      case 'POST auth/refresh': {
        const token = String(body.refresh_token);
        const owner = refresh.get(token);
        if (!owner) {
          return error(401, 'refresh_token_invalid', 'Please sign in again.');
        }
        refresh.delete(token);
        return [
          200,
          {
            message: 'Token refreshed.',
            data: { tokens: issue(owner.app, owner.phone) },
          },
        ];
      }
    }

    const token = call.headers.Authorization?.replace('Bearer ', '') ?? '';
    const owner = access.get(token);
    if (!owner) {
      return error(401, 'unauthenticated', 'Unauthenticated.');
    }
    if (owner.app !== app) {
      return error(403, 'wrong_app', 'This token belongs to the other app.');
    }
    if (disabled.has(`${app}${owner.phone}`)) {
      return error(403, 'account_disabled', 'This account is suspended.');
    }
    const account = accounts[app].get(owner.phone)!;

    switch (endpoint) {
      case 'GET me':
        return [200, { data: { account, pending_agreements: pending[app] } }];
      case 'POST agreements/accept': {
        const ids = (body.agreement_ids as number[]) ?? [];
        pending[app] = pending[app].filter(item => !ids.includes(item.id));
        return [
          200,
          {
            message: 'Agreements accepted.',
            data: { pending_agreements: pending[app] },
          },
        ];
      }
      case 'POST auth/logout':
        access.delete(token);
        return [200, { message: 'Signed out.' }];
      case 'POST auth/logout-all':
        [access, refresh].forEach(tokens =>
          tokens.forEach((value, key) => {
            if (value.app === app && value.phone === owner.phone) {
              tokens.delete(key);
            }
          }),
        );
        return [200, { message: 'Signed out from all devices.' }];
      case 'PATCH profile': {
        if (app === 'driver') {
          const cnic = String(body.cnic ?? '').replace(/\D/g, '');
          if (cnic && takenCnics.has(cnic)) {
            return error(
              409,
              'cnic_already_registered',
              'This CNIC is registered to another driver.',
            );
          }
        }
        const updated =
          app === 'driver'
            ? patchDriver(account as Driver, body)
            : ({ ...account, ...body } as Customer);
        accounts[app].set(owner.phone, updated);
        return [200, { message: 'Profile saved.', data: { account: updated } }];
      }
    }
    return [404, { message: 'Not found.' }];
  };

  const fetch = async (
    input: RequestInfo | URL,
    init: RequestInit = {},
  ): Promise<Response> => {
    const call: Call = {
      method: init.method ?? 'GET',
      path: String(input).slice(API_ORIGIN.length),
      body: init.body ? JSON.parse(String(init.body)) : undefined,
      headers: (init.headers ?? {}) as Record<string, string>,
    };
    calls.push(call);
    const [status, json] = route(call);
    return {
      ok: status >= 200 && status < 300,
      status,
      headers: { get: () => null },
      text: async () => JSON.stringify(json),
    } as unknown as Response;
  };

  return {
    fetch,
    calls,
    // `phone` in E.164, e.g. +923001234567.
    addAccount(app: AppId, phone: string, fields: Partial<Account> = {}) {
      const created = newAccount(app, nextId++, phone, fields);
      accounts[app].set(phone, created);
      return created;
    },
    account: (app: AppId, phone: string) => accounts[app].get(phone),
    // A new version of a document that signed-in users must accept.
    publishAgreement(app: AppId, item: Agreement) {
      pending[app].push(item);
    },
    disable: (app: AppId, phone: string) => disabled.add(`${app}${phone}`),
    takeCnic: (digits: string) => takenCnics.add(digits),
    // Access tokens stop working; refresh tokens still do.
    expireAccessTokens: () => access.clear(),
    // Every token stops working.
    revokeAll() {
      access.clear();
      refresh.clear();
    },
    callsTo: (method: string, path: string) =>
      calls.filter(call => call.method === method && call.path === path),
  };
}

export type FakeApi = ReturnType<typeof createFakeApi>;
