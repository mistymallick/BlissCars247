import { PermissionsAndroid, Platform } from 'react-native';

// Android asks at runtime here. On iOS the map asks the first time it shows
// the user's position, using NSLocationWhenInUseUsageDescription.
export async function requestLocationPermission(): Promise<boolean> {
  if (Platform.OS !== 'android') {
    return true;
  }
  const permission = PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION;
  if (await PermissionsAndroid.check(permission)) {
    return true;
  }
  const result = await PermissionsAndroid.request(permission, {
    title: 'Share your location',
    message:
      'Blisscars247 shows you on the map and shares your position with dispatch while you are online.',
    buttonPositive: 'Allow',
    buttonNegative: 'Not now',
  });
  return result === PermissionsAndroid.RESULTS.GRANTED;
}
