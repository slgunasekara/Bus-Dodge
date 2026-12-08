import React from 'react'
import { StyleProp, View, ViewStyle } from 'react-native'
import { BlurView } from 'expo-blur'

// Frosted-glass card: blurred background, soft border and a consistent shadow
export default function GlassCard ({ children, style, intensity = 35 }: { children: React.ReactNode; style?: StyleProp<ViewStyle>; intensity?: number }) {
  return (
    <View style={[{ borderRadius: 20, shadowColor: '#000', shadowOpacity: 0.3, shadowRadius: 14, shadowOffset: { width: 0, height: 6 }, elevation: 6 }, style]}>
      <View style={{ borderRadius: 20, overflow: 'hidden', borderWidth: 1, borderColor: 'rgba(255,255,255,0.14)' }}>
        <BlurView intensity={intensity} tint='dark' style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }} />
        <View style={{ backgroundColor: 'rgba(18,22,31,0.62)', padding: 14 }}>{children}</View>
      </View>
    </View>
  )
}
