// Error codes documented for v1. Branch on these, never on the message.
export type ApiErrorCode =
  | 'unauthenticated'
  | 'wrong_app'
  | 'account_disabled'
  | 'otp_resend_too_soon'
  | 'otp_rate_limited'
  | 'sms_delivery_failed'
  | 'otp_invalid'
  | 'otp_attempts_exceeded'
  | 'otp_expired'
  | 'account_exists'
  | 'account_not_found'
  | 'agreements_required'
  | 'agreement_not_current'
  | 'refresh_token_already_rotated'
  | 'refresh_token_reused'
  | 'refresh_token_expired'
  | 'refresh_token_invalid'
  | 'profile_locked'
  | 'cnic_already_registered';

type ErrorBody = {
  message?: string;
  code?: string;
  meta?: Record<string, unknown>;
  errors?: Record<string, string[]>;
};

const GENERIC_MESSAGE = 'Something went wrong. Please try again.';

// The server answered with an error status.
export class ApiError extends Error {
  readonly status: number;
  // Absent on validation errors (422) and general rate limiting (429).
  readonly code?: ApiErrorCode;
  readonly meta: Record<string, unknown>;
  // Validation messages per request field, e.g. { phone: ['...'] }.
  readonly fieldErrors: Record<string, string[]>;
  // Seconds, from meta.retry_after or the Retry-After header.
  readonly retryAfter?: number;

  constructor(status: number, body: unknown, retryAfterHeader?: string | null) {
    const parsed: ErrorBody =
      body && typeof body === 'object' ? (body as ErrorBody) : {};
    super(parsed.message || GENERIC_MESSAGE);
    this.name = 'ApiError';
    this.status = status;
    this.code = parsed.code as ApiErrorCode | undefined;
    this.meta = parsed.meta ?? {};
    this.fieldErrors = parsed.errors ?? {};
    const retryAfter = Number(this.meta.retry_after ?? retryAfterHeader);
    this.retryAfter = Number.isFinite(retryAfter) ? retryAfter : undefined;
  }

  get isValidation(): boolean {
    return this.status === 422 && !this.code;
  }

  // The first validation message for a request field.
  fieldError(field: string): string | undefined {
    return this.fieldErrors[field]?.[0];
  }
}

// No answer: offline, DNS, TLS or the request timed out.
export class NetworkError extends Error {
  constructor(readonly underlying?: unknown) {
    super('Could not reach Blisscars247. Check your connection and try again.');
    this.name = 'NetworkError';
  }
}

export function isApiError(
  error: unknown,
  code?: ApiErrorCode,
): error is ApiError {
  return (
    error instanceof ApiError && (code === undefined || error.code === code)
  );
}

// A message fit to show the user for any error a request can throw.
export function errorMessage(error: unknown): string {
  if (error instanceof ApiError || error instanceof NetworkError) {
    return error.message;
  }
  return GENERIC_MESSAGE;
}
