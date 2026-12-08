import React, { useEffect } from 'react'
import { View } from 'react-native'
import Animated, { useAnimatedStyle, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated'

function Row () {
  const o = useSharedValue(0.35)
  useEffect(() => { o.set(withRepeat(withTiming(0.8, { duration: 800 }), -1, true)) }, [o])
  const s = useAnimatedStyle(() => ({ opacity: o.value }))
  return (
    <Animated.View style={s} className='mb-3 flex-row items-center rounded-2xl bg-[#1B2130] p-4'>
      <View className='h-9 w-9 rounded-full bg-[#2A3350]' />
      <View className='ml-4 flex-1'><View className='h-4 w-2/3 rounded bg-[#2A3350]' /><View className='mt-2 h-3 w-1/3 rounded bg-[#2A3350]' /></View>
      <View className='h-5 w-14 rounded bg-[#2A3350]' />
    </Animated.View>
  )
}
// Grey card-shaped placeholders shown while data is loading
export const SkeletonList = ({ count = 6 }: { count?: number }) => <View>{Array.from({ length: count }, (_, i) => <Row key={i} />)}</View>
