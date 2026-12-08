import React from 'react'
import { ActivityIndicator, Pressable, Text, View, ViewStyle } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import { play } from '@/utils/audio'

type Props = { label: string; onPress: () => void; variant?: 'primary' | 'ghost' | 'danger'; size?: 'md' | 'lg'; icon?: React.ReactNode; disabled?: boolean; loading?: boolean; style?: ViewStyle }
const THEME = {
  primary: { colors: ['#FFD84D', '#FFB300'] as const, edge: '#B87F00', text: '#12161F' },
  danger: { colors: ['#FF7A7A', '#E5484D'] as const, edge: '#9E2A30', text: '#FFFFFF' },
  ghost: { colors: ['#2A3350', '#222A42'] as const, edge: '#10131B', text: '#F4F6FA' }
}

// Chunky "arcade" button: gradient face, a darker bottom edge, and it sinks when pressed
export default function GameButton ({ label, onPress, variant = 'primary', size = 'md', icon, disabled, loading, style }: Props) {
  const t = THEME[variant]
  return (
    <Pressable onPress={() => { play('click'); onPress() }} disabled={disabled} accessibilityRole='button' accessibilityLabel={label}
      style={({ pressed }) => [{ opacity: disabled || loading ? 0.6 : 1, transform: [{ translateY: pressed ? 3 : 0 }] }, style]}>
      {({ pressed }) => (
        <View style={{ borderRadius: 18, backgroundColor: t.edge, paddingBottom: pressed ? 1 : 4 }}>
          <LinearGradient colors={t.colors} style={{ borderRadius: 16, paddingVertical: size === 'lg' ? 17 : 13, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
            <View style={{ position: 'absolute', top: 2, left: 14, right: 14, height: 2, borderRadius: 1, backgroundColor: 'rgba(255,255,255,0.35)' }} />
            {loading ? <ActivityIndicator color={t.text} style={{ marginRight: 8 }} /> : icon}
            <Text style={{ fontFamily: 'Fredoka_700Bold', fontSize: size === 'lg' ? 24 : 18, color: t.text, marginLeft: icon && !loading ? 8 : 0, letterSpacing: size === 'lg' ? 1 : 0.3 }}>{loading ? 'Processing…' : label}</Text>
          </LinearGradient>
        </View>)}
    </Pressable>
  )
}
