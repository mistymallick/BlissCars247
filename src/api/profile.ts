import { authRequest } from './client';
import { CUSTOMER_ENDPOINTS, DRIVER_ENDPOINTS } from './endpoints';
import type {
  Customer,
  CustomerProfileUpdate,
  Driver,
  DriverProfileUpdate,
} from './types';

type AccountData<T> = { message?: string; data: { account: T } };

// Sections 6 and 7 of the API reference. Send only the fields that change.

export async function updateCustomerProfile(
  update: CustomerProfileUpdate,
): Promise<Customer> {
  const body = await authRequest<AccountData<Customer>>(
    'PATCH',
    CUSTOMER_ENDPOINTS.profile,
    update,
  );
  return body.data.account;
}

// Partial updates are allowed, so registration saves step by step. Errors:
// profile_locked, cnic_already_registered, validation.
export async function updateDriverProfile(
  update: DriverProfileUpdate,
): Promise<Driver> {
  const body = await authRequest<AccountData<Driver>>(
    'PATCH',
    DRIVER_ENDPOINTS.profile,
    update,
  );
  return body.data.account;
}
