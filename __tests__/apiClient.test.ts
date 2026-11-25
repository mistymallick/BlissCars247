import * as Keychain from 'react-native-keychain';
import * as authApi from '../src/api/auth';
import {
  clearSession,
  onSessionEnded,
  restoreSession,
  startSession,
} from '../src/api/client';
import { NetworkError } from '../src/api/errors';
import type { AppId } from '../src/api/types';
import { forgetOtp, requestOtp } from '../src/auth/otp';
import { CODE, createFakeApi, type FakeApi } from '../testing/fakeApi';

const PHONE = '+923001234567';

let api: FakeApi;
const ended = jest.fn();

beforeEach(async () => {
  api = createFakeApi();
  globalThis.fetch = api.fetch;
  onSessionEnded(ended);
  forgetOtp();
  await clearSession();
});

afterEach(() => {
  onSessionEnded(() => undefined);
  jest.clearAllMocks();
});

const signIn = async (app: AppId = 'customer') => {
  api.addAccount(app, PHONE, { name: 'Ayesha Khan' });
  const result = await authApi.login(app, PHONE, CODE);
  await startSession(app, result.tokens);
  return result;
};

test('sends the documented headers and device details', async () => {
  await signIn();
  const [login] = api.callsTo('POST', '/api/v1/customer/auth/login');
  expect(login.headers).toEqual({
    Accept: 'application/json',
    'Accept-Language': 'en',
    'Content-Type': 'application/json',
  });
  expect(login.body).toEqual({
    phone: PHONE,
    code: CODE,
    device_name: expect.any(String),
    device_id: expect.stringMatching(/^[0-9a-f-]{36}$/),
    platform: expect.stringMatching(/^(android|ios)$/),
  });

  await authApi.getMe('customer');
  const [me] = api.callsTo('GET', '/api/v1/customer/me');
  expect(me.headers.Authorization).toBe('Bearer access-1');
  expect(me.headers['Content-Type']).toBeUndefined();
});

test('each app calls its own routes under /api/v1', async () => {
  const fetched = jest.fn(api.fetch);
  globalThis.fetch = fetched;
  await signIn('customer');
  api.addAccount('driver', PHONE);
  await authApi.login('driver', PHONE, CODE);
  expect(fetched.mock.calls.map(([url]) => String(url))).toEqual([
    'https://api.blisscars247.pk/api/v1/customer/auth/login',
    'https://api.blisscars247.pk/api/v1/driver/auth/login',
  ]);
});

test('keeps one device id across sign-ins', async () => {
  await signIn();
  await authApi.login('customer', PHONE, CODE);
  const [first, second] = api.callsTo('POST', '/api/v1/customer/auth/login');
  expect(second.body?.device_id).toBe(first.body?.device_id);
});

test('error bodies become ApiErrors with their code and meta', async () => {
  api.addAccount('customer', PHONE);
  await expect(
    authApi.login('customer', PHONE, '000000'),
  ).rejects.toMatchObject({
    status: 422,
    code: 'otp_invalid',
    message: 'The code is incorrect.',
    meta: { attempts_remaining: 4 },
  });
});

test('no answer at all is a NetworkError', async () => {
  globalThis.fetch = jest.fn(async () => {
    throw new TypeError('Network request failed');
  });
  await expect(authApi.getAgreements('customer')).rejects.toBeInstanceOf(
    NetworkError,
  );
});

test('a rejected access token is refreshed once and each request retried', async () => {
  await signIn();
  api.expireAccessTokens();

  const [first, second] = await Promise.all([
    authApi.getMe('customer'),
    authApi.getMe('customer'),
  ]);
  expect(first.account.name).toBe('Ayesha Khan');
  expect(second.account.name).toBe('Ayesha Khan');
  expect(api.callsTo('POST', '/api/v1/customer/auth/refresh')).toHaveLength(1);
  expect(api.callsTo('GET', '/api/v1/customer/me')).toHaveLength(4);
  expect(ended).not.toHaveBeenCalled();
});

test('a refresh token that no longer works ends the session', async () => {
  await signIn();
  api.revokeAll();

  await expect(authApi.getMe('customer')).rejects.toMatchObject({
    code: 'unauthenticated',
  });
  expect(ended).toHaveBeenCalledWith({ reason: 'expired' });
  // The tokens are gone, so the next launch starts signed out.
  expect(await restoreSession()).toBeNull();
});

test('a disabled account ends the session with the server message', async () => {
  await signIn();
  api.disable('customer', PHONE);

  await expect(authApi.getMe('customer')).rejects.toMatchObject({
    status: 403,
    code: 'account_disabled',
  });
  expect(ended).toHaveBeenCalledWith({
    reason: 'disabled',
    message: 'This account is suspended.',
  });
});

test('the next launch restores the saved tokens', async () => {
  await signIn('driver');
  expect(await restoreSession()).toBe('driver');
  await expect(authApi.getMe('driver')).resolves.toMatchObject({
    account: { type: 'driver', phone: PHONE },
  });
});

test('tokens are kept in the Keychain, on this device only', async () => {
  const save = jest.spyOn(Keychain, 'setGenericPassword');
  const reset = jest.spyOn(Keychain, 'resetGenericPassword');
  await signIn();
  expect(save).toHaveBeenCalledWith(
    'blisscars247.session',
    expect.stringContaining('"refreshToken":"refresh-1"'),
    {
      service: 'blisscars247.session',
      accessible: Keychain.ACCESSIBLE.AFTER_FIRST_UNLOCK_THIS_DEVICE_ONLY,
      storage: Keychain.STORAGE_TYPE.AES_GCM_NO_AUTH,
    },
  );

  await authApi.logout();
  expect(reset).toHaveBeenCalledWith({ service: 'blisscars247.session' });
  save.mockRestore();
  reset.mockRestore();
});

test('logout tells the server, then forgets the tokens', async () => {
  await signIn();
  await authApi.logout();
  expect(api.callsTo('POST', '/api/v1/customer/auth/logout')).toHaveLength(1);
  expect(await restoreSession()).toBeNull();

  await signIn('driver');
  await authApi.logout(true);
  expect(api.callsTo('POST', '/api/v1/driver/auth/logout-all')).toHaveLength(1);
});

test('a code just sent is reused until a fresh one is asked for', async () => {
  const first = await requestOtp('customer', '3001234567');
  expect(first).toMatchObject({ phone: PHONE, registered: false });
  expect(await requestOtp('customer', '3001234567')).toBe(first);
  expect(api.callsTo('POST', '/api/v1/customer/auth/otp')).toHaveLength(1);

  await requestOtp('customer', '3001234567', { fresh: true });
  await requestOtp('driver', '3001234567');
  expect(api.callsTo('POST', '/api/v1/customer/auth/otp')).toHaveLength(2);
  expect(api.callsTo('POST', '/api/v1/driver/auth/otp')).toHaveLength(1);
});
