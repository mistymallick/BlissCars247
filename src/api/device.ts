import { Platform } from 'react-native';
import { uuidV4 } from '../utils/uuid';
import { secureStorage } from './secureStorage';
import type { DeviceInfo } from './types';

const DEVICE_ID_KEY = 'blisscars247.device-id';

let deviceId: Promise<string> | undefined;

// One id per install, created on first use. Signing in again with the same
// id ends this device's previous session on the server.
function loadDeviceId(): Promise<string> {
  if (!deviceId) {
    deviceId = (async () => {
      const stored = await secureStorage.get(DEVICE_ID_KEY).catch(() => null);
      if (stored) {
        return stored;
      }
      const created = uuidV4();
      await secureStorage.set(DEVICE_ID_KEY, created).catch(() => undefined);
      return created;
    })();
  }
  return deviceId;
}

const capitalize = (word: string) =>
  word.charAt(0).toUpperCase() + word.slice(1);

// A name the user would recognise in a list of signed-in devices,
// e.g. "Google Pixel 8" or "iPhone".
export function deviceName(): string {
  if (Platform.OS === 'android') {
    const { Brand, Model } = Platform.constants;
    const brand = capitalize(Brand ?? '');
    const name = Model?.toLowerCase().startsWith(brand.toLowerCase())
      ? Model
      : `${brand} ${Model ?? ''}`;
    return name.trim().slice(0, 100) || 'Android phone';
  }
  if (Platform.OS === 'ios') {
    return Platform.isPad ? 'iPad' : 'iPhone';
  }
  return 'Unknown device';
}

export async function deviceInfo(): Promise<DeviceInfo> {
  return {
    device_name: deviceName(),
    device_id: await loadDeviceId(),
    platform: Platform.OS === 'ios' ? 'ios' : 'android',
  };
}
