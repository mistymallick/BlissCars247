// In-memory stand-in for react-native-keychain in Jest, which has no native
// Keychain or Keystore. Jest uses it automatically for every test.

type Options = { service?: string };

const items = new Map<string, { username: string; password: string }>();

const serviceOf = (options?: Options) => options?.service ?? 'default';

export const ACCESSIBLE = {
  WHEN_UNLOCKED: 'AccessibleWhenUnlocked',
  AFTER_FIRST_UNLOCK: 'AccessibleAfterFirstUnlock',
  WHEN_UNLOCKED_THIS_DEVICE_ONLY: 'AccessibleWhenUnlockedThisDeviceOnly',
  AFTER_FIRST_UNLOCK_THIS_DEVICE_ONLY:
    'AccessibleAfterFirstUnlockThisDeviceOnly',
};

export const STORAGE_TYPE = {
  AES_GCM_NO_AUTH: 'KeystoreAESGCM_NoAuth',
  AES_GCM: 'KeystoreAESGCM',
  RSA: 'KeystoreRSAECB',
};

export async function setGenericPassword(
  username: string,
  password: string,
  options?: Options,
) {
  const service = serviceOf(options);
  items.set(service, { username, password });
  return { service, storage: STORAGE_TYPE.AES_GCM_NO_AUTH };
}

export async function getGenericPassword(options?: Options) {
  const service = serviceOf(options);
  const item = items.get(service);
  return item
    ? { ...item, service, storage: STORAGE_TYPE.AES_GCM_NO_AUTH }
    : false;
}

export async function resetGenericPassword(options?: Options) {
  return items.delete(serviceOf(options));
}
