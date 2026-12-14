import type { LatLng, Region } from 'react-native-maps';

// Google Maps Platform key for Places API (New), used for autocomplete and
// place details, and Routes API. The native map SDKs read the same key from
// android/app/src/main/AndroidManifest.xml and ios/Blisscars247/Info.plist
// (GMSApiKey); change all three together. Restrict the key in Google Cloud to
// the app's package and bundle IDs and to these APIs.
export const GOOGLE_API_KEY = 'AIzaSyDqOLImaDqgOeoTr-PnZfjAXMmB9Isl5Mw';

// Islamabad and Rawalpindi, the launch service area.
export const SERVICE_AREA_CENTER: LatLng = {
  latitude: 33.625,
  longitude: 73.04,
};

export const SERVICE_AREA: Region = {
  ...SERVICE_AREA_CENTER,
  latitudeDelta: 0.3,
  longitudeDelta: 0.3,
};

// Place suggestions stay in Pakistan and favour this radius around the area.
export const PLACES_COUNTRY = 'pk';
export const PLACES_BIAS_RADIUS_METERS = 40000;
