import * as Keychain from 'react-native-keychain';

// Where tokens and the device id are kept between launches: the iOS Keychain
// and, on Android, values encrypted with a Keystore key. The API requires
// this for tokens, never plain preferences.
//
// Each key is its own Keychain service holding one value. Items stay on this
// device (no backup to another phone) and are readable from the first unlock
// after a restart, so a background token refresh works with the screen
// locked. No biometric prompt guards them.

export type SecureStorage = {
  get: (key: string) => Promise<string | null>;
  set: (key: string, value: string) => Promise<void>;
  remove: (key: string) => Promise<void>;
};

export const secureStorage: SecureStorage = {
  get: async key => {
    const found = await Keychain.getGenericPassword({ service: key });
    return found ? found.password : null;
  },
  set: async (key, value) => {
    const saved = await Keychain.setGenericPassword(key, value, {
      service: key,
      accessible: Keychain.ACCESSIBLE.AFTER_FIRST_UNLOCK_THIS_DEVICE_ONLY,
      storage: Keychain.STORAGE_TYPE.AES_GCM_NO_AUTH,
    });
    if (!saved) {
      throw new Error(`Could not save ${key} to secure storage.`);
    }
  },
  remove: async key => {
    await Keychain.resetGenericPassword({ service: key });
  },
};
