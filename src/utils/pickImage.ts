import { Alert } from 'react-native';
import {
  type CameraOptions,
  type ImagePickerResponse,
  launchCamera,
  launchImageLibrary,
} from 'react-native-image-picker';

export type PickedImage = {
  uri: string;
  fileName?: string;
};

// Downscaled so document photos stay readable without huge uploads.
const OPTIONS: CameraOptions = {
  mediaType: 'photo',
  quality: 0.8,
  maxWidth: 2000,
  maxHeight: 2000,
};

// Offers camera or gallery and resolves with the photo, or null if cancelled.
export function pickImage(title: string): Promise<PickedImage | null> {
  return new Promise(resolve => {
    const done = (response: ImagePickerResponse) => {
      if (response.errorCode) {
        Alert.alert(
          'Could not add photo',
          response.errorMessage ?? 'Please try again.',
        );
        resolve(null);
        return;
      }
      const asset = response.assets?.[0];
      resolve(asset?.uri ? { uri: asset.uri, fileName: asset.fileName } : null);
    };
    const cancel = () => resolve(null);

    Alert.alert(
      title,
      'Use a clear photo that shows the whole document.',
      [
        {
          text: 'Take photo',
          onPress: () => launchCamera(OPTIONS).then(done, cancel),
        },
        {
          text: 'Choose from gallery',
          onPress: () => launchImageLibrary(OPTIONS).then(done, cancel),
        },
        { text: 'Cancel', style: 'cancel', onPress: cancel },
      ],
      { cancelable: true, onDismiss: cancel },
    );
  });
}
