import {
  ACCESS_TOKEN_MARGIN_MS,
  API_ORIGIN,
  API_LOCALE,
  REQUEST_TIMEOUT_MS,
} from './config';
import { ENDPOINTS } from './endpoints';
import { ApiError, NetworkError } from './errors';
import { secureStorage } from './secureStorage';
import type { AppId, Tokens } from './types';

type Method = 'GET' | 'POST' | 'PATCH';

// Why the server ended the session on its own.
export type SessionEnd = { reason: 'expired' | 'disabled'; message?: string };

type StoredSession = {
  app: AppId;
  accessToken: string;
  // Local clock, so a skewed phone clock does not matter.
  accessExpiresAt: number;
  refreshToken: string;
};

const SESSION_KEY = 'blisscars247.session';

let session: StoredSession | null = null;
// Bumped whenever a session starts or ends, so work begun for an older
// session (a slow refresh, a background logout) cannot touch a newer one.
let generation = 0;
let refreshing: Promise<boolean> | null = null;
let sessionEnded: (end: SessionEnd) => void = () => undefined;

// Called when a refresh fails for good or the account is disabled: the
// tokens are already cleared and the user has to sign in again.
export function onSessionEnded(handler: (end: SessionEnd) => void) {
  sessionEnded = handler;
}

export function currentApp(): AppId | null {
  return session?.app ?? null;
}

// Identifies the current session, for clearSession(id).
export function sessionId(): number {
  return generation;
}

// Loads the tokens saved by an earlier launch; returns their app, if any.
export async function restoreSession(): Promise<AppId | null> {
  generation += 1;
  refreshing = null;
  session = null;
  try {
    const saved = await secureStorage.get(SESSION_KEY);
    const parsed: StoredSession | null = saved ? JSON.parse(saved) : null;
    if (parsed?.app && parsed.accessToken && parsed.refreshToken) {
      session = parsed;
    }
  } catch {
    // Unreadable storage counts as signed out.
  }
  return session?.app ?? null;
}

// Starts a session from a register or login response.
export async function startSession(app: AppId, tokens: Tokens) {
  generation += 1;
  refreshing = null;
  await saveTokens(app, tokens);
}

// Forgets the tokens. With an id from sessionId(), only if that session is
// still the current one.
export async function clearSession(id?: number) {
  if (id !== undefined && id !== generation) {
    return;
  }
  generation += 1;
  refreshing = null;
  session = null;
  await secureStorage.remove(SESSION_KEY).catch(() => undefined);
}

async function saveTokens(app: AppId, tokens: Tokens) {
  session = {
    app,
    accessToken: tokens.access_token,
    accessExpiresAt: Date.now() + tokens.expires_in * 1000,
    refreshToken: tokens.refresh_token,
  };
  await secureStorage.set(SESSION_KEY, JSON.stringify(session));
}

function endSession(error: ApiError) {
  clearSession();
  sessionEnded(
    error.code === 'account_disabled'
      ? { reason: 'disabled', message: error.message }
      : { reason: 'expired' },
  );
}

async function send<T>(
  method: Method,
  path: string,
  body?: unknown,
  accessToken?: string,
): Promise<T> {
  const headers: Record<string, string> = {
    Accept: 'application/json',
    'Accept-Language': API_LOCALE,
  };
  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }
  if (accessToken) {
    headers.Authorization = `Bearer ${accessToken}`;
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  let response: Response;
  let text: string;
  try {
    response = await fetch(`${API_ORIGIN}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: controller.signal,
    });
    text = await response.text();
  } catch (error) {
    throw new NetworkError(error);
  } finally {
    clearTimeout(timer);
  }

  let json: unknown = null;
  try {
    json = text ? JSON.parse(text) : null;
  } catch {
    // Not JSON, e.g. a proxy's error page.
  }
  if (!response.ok) {
    throw new ApiError(
      response.status,
      json,
      response.headers.get('Retry-After'),
    );
  }
  return json as T;
}

// A route that needs no token.
export function publicRequest<T>(
  method: Method,
  path: string,
  body?: unknown,
): Promise<T> {
  return send<T>(method, path, body);
}

// Rotates both tokens. Only one refresh runs at a time; callers share it.
// Resolves true when the caller may retry with the current tokens.
function refresh(): Promise<boolean> {
  if (!refreshing) {
    const running = rotate().finally(() => {
      if (refreshing === running) {
        refreshing = null;
      }
    });
    refreshing = running;
  }
  return refreshing;
}

async function rotate(): Promise<boolean> {
  const current = session;
  const started = generation;
  if (!current) {
    return false;
  }
  try {
    const body = await send<{ data: { tokens: Tokens } }>(
      'POST',
      ENDPOINTS[current.app].refresh,
      { refresh_token: current.refreshToken },
    );
    if (started !== generation) {
      return false;
    }
    // The old refresh token is used up: keep the new pair in memory even if
    // storage fails, so this launch can carry on.
    await saveTokens(current.app, body.data.tokens).catch(() => undefined);
    return true;
  } catch (error) {
    if (started !== generation) {
      return false;
    }
    if (error instanceof ApiError) {
      // A retried refresh already succeeded: use the newest tokens held.
      if (error.code === 'refresh_token_already_rotated') {
        return true;
      }
      // Expired, reused, invalid or a disabled account: sign in again.
      if (error.status === 401 || error.status === 403) {
        endSession(error);
        return false;
      }
    }
    throw error;
  }
}

const unauthenticated = () =>
  new ApiError(401, {
    message: 'Please sign in again.',
    code: 'unauthenticated',
  });

async function sendWithToken<T>(
  method: Method,
  path: string,
  body: unknown,
  accessToken: string,
): Promise<T> {
  try {
    return await send<T>(method, path, body, accessToken);
  } catch (error) {
    if (
      error instanceof ApiError &&
      (error.code === 'account_disabled' || error.code === 'wrong_app')
    ) {
      endSession(error);
    }
    throw error;
  }
}

// A route that needs the access token. A 401 refreshes the tokens and retries
// the request once.
export async function authRequest<T>(
  method: Method,
  path: string,
  body?: unknown,
): Promise<T> {
  if (refreshing) {
    await refreshing.catch(() => false);
  }
  if (
    session &&
    session.accessExpiresAt - ACCESS_TOKEN_MARGIN_MS <= Date.now()
  ) {
    await refresh();
  }
  const current = session;
  if (!current) {
    throw unauthenticated();
  }

  try {
    return await sendWithToken<T>(method, path, body, current.accessToken);
  } catch (error) {
    if (!(error instanceof ApiError && error.code === 'unauthenticated')) {
      throw error;
    }
    // Another request may have rotated the tokens while this one was out.
    const rotated =
      session !== null && session.accessToken !== current.accessToken;
    if (!rotated && !(await refresh())) {
      throw error;
    }
    if (!session) {
      throw error;
    }
    return sendWithToken<T>(method, path, body, session.accessToken);
  }
}
