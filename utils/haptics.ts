import { Platform, Vibration } from 'react-native'
import * as Haptics from 'expo-haptics'

type Kind = 'tap' | 'near' | 'crash'
let missing = false   // set when this phone / Expo Go build has no haptics module

const fallback = (kind: Kind) => { if (Platform.OS === 'android') Vibration.vibrate(kind === 'crash' ? 200 : kind === 'near' ? 25 : 10) }

export const haptic = (kind: Kind) => {
  if (missing) return fallback(kind)
  const run = async () => {
    if (kind === 'crash') await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error)
    else if (kind === 'near') await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)
    else await Haptics.selectionAsync()
  }
  run().catch(() => { missing = true; fallback(kind) })
}
