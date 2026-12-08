import * as ImagePicker from 'expo-image-picker'
import * as ImageManipulator from 'expo-image-manipulator'

// Take a photo or pick one from the gallery, crop it square, shrink it to 160px and return it as a small data URI.
// (Like the image upload in the article app, but small enough to live inside a Firestore document.)
export const pickPhoto = async (source: 'camera' | 'gallery'): Promise<string | null> => {
  const perm = source === 'camera' ? await ImagePicker.requestCameraPermissionsAsync() : await ImagePicker.requestMediaLibraryPermissionsAsync()
  if (!perm.granted) throw new Error('Permission denied. Allow access in your phone settings.')
  const opts = { allowsEditing: true, aspect: [1, 1] as [number, number], quality: 0.7 }
  const res = source === 'camera' ? await ImagePicker.launchCameraAsync(opts) : await ImagePicker.launchImageLibraryAsync({ ...opts, mediaTypes: ['images'] })
  if (res.canceled) return null
  const out = await ImageManipulator.manipulateAsync(res.assets[0].uri, [{ resize: { width: 160, height: 160 } }], { compress: 0.5, format: ImageManipulator.SaveFormat.JPEG, base64: true })
  return `data:image/jpeg;base64,${out.base64}`
}
