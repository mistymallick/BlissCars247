// Blisscars247 Mobile API server; each route in endpoints.ts starts with
// /api/v1. Staging until the production URL is announced.
export const API_ORIGIN = 'https://api.blisscars247.pk';

// The app is English-only for now; the API also speaks Urdu ('ur').
export const API_LOCALE = 'en';

// Give up on a request that has not answered in this time.
export const REQUEST_TIMEOUT_MS = 20000;

// Refresh an access token this close to expiry before using it, rather than
// sending it and waiting for the 401.
export const ACCESS_TOKEN_MARGIN_MS = 30000;
