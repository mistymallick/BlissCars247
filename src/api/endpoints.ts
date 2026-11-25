import type { AppId } from './types';

// Every route of the Blisscars247 Mobile API v1, spelled out per app and
// appended to API_ORIGIN. The customer (passenger) and driver apps have
// separate accounts and tokens: a customer token on a driver route is
// rejected with `wrong_app`.

export type AppEndpoints = {
  agreements: string;
  acceptAgreements: string;
  otp: string;
  register: string;
  login: string;
  refresh: string;
  logout: string;
  logoutAll: string;
  me: string;
  profile: string;
};

export const CUSTOMER_ENDPOINTS: AppEndpoints = {
  agreements: '/api/v1/customer/agreements',
  acceptAgreements: '/api/v1/customer/agreements/accept',
  otp: '/api/v1/customer/auth/otp',
  register: '/api/v1/customer/auth/register',
  login: '/api/v1/customer/auth/login',
  refresh: '/api/v1/customer/auth/refresh',
  logout: '/api/v1/customer/auth/logout',
  logoutAll: '/api/v1/customer/auth/logout-all',
  me: '/api/v1/customer/me',
  profile: '/api/v1/customer/profile',
};

export const DRIVER_ENDPOINTS: AppEndpoints = {
  agreements: '/api/v1/driver/agreements',
  acceptAgreements: '/api/v1/driver/agreements/accept',
  otp: '/api/v1/driver/auth/otp',
  register: '/api/v1/driver/auth/register',
  login: '/api/v1/driver/auth/login',
  refresh: '/api/v1/driver/auth/refresh',
  logout: '/api/v1/driver/auth/logout',
  logoutAll: '/api/v1/driver/auth/logout-all',
  me: '/api/v1/driver/me',
  profile: '/api/v1/driver/profile',
};

export const ENDPOINTS: Record<AppId, AppEndpoints> = {
  customer: CUSTOMER_ENDPOINTS,
  driver: DRIVER_ENDPOINTS,
};
