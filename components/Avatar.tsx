import React from 'react'
import { Image, Text, View } from 'react-native'
import { colorOf } from '@/utils/colors'

// Profile picture, or a coloured circle with the first letter when there is no picture
export default function Avatar ({ name, photo, size = 40, border }: { name: string; photo?: string; size?: number; border?: string }) {
  const frame = { width: size, height: size, borderRadius: size / 2, borderWidth: border ? 3 : 0, borderColor: border }
  if (photo) return <Image source={{ uri: photo }} style={frame} accessibilityLabel={`${name} profile picture`} />
  return (
    <View style={[frame, { backgroundColor: colorOf(name || '?'), alignItems: 'center', justifyContent: 'center' }]}>
      <Text style={{ fontFamily: 'Fredoka_700Bold', fontSize: size * 0.42, color: '#fff' }}>{(name || '?')[0].toUpperCase()}</Text>
    </View>
  )
}
