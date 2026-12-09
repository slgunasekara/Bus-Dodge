import React, {useEffect} from 'react'
import {Text, View} from 'react-native'
import Animated, {useAnimatedStyle, useSharedValue, withDelay, withTiming} from 'react-native-reanimated'
import {Score} from '@/types/score'

function Bar({value, max, delay, best}: { value: number; max: number; delay: number; best: boolean }) {
    const h = useSharedValue(0)
    useEffect(() => {
        h.set(withDelay(delay, withTiming(Math.max(6, (value / max) * 96), {duration: 650})))
    }, [h, value, max, delay])
    const st = useAnimatedStyle(() => ({height: h.value}))
    return (
        <View className='flex-1 items-center justify-end'>
            <Text className='mb-1 text-xs text-[#9AA3B5]'>{value}</Text>
            <Animated.View
                style={[{width: '62%', borderRadius: 7, backgroundColor: best ? '#FFC933' : '#3B82F6'}, st]}/>
        </View>
    )
}

export default function StatsChart({scores}: { scores: Score[] }) {
    const last = scores.slice(0, 7).reverse(), max = Math.max(1, ...last.map(s => s.score)),
        top = Math.max(0, ...last.map(s => s.score))
    if (!last.length) return <Text className='py-6 text-center text-[#9AA3B5]'>Play a few runs to see your progress
        here.</Text>
    return (
        <View>
            <View className='flex-row' style={{height: 130}}>{last.map((s, i) => <Bar key={s.id} value={s.score}
                                                                                      max={max} delay={i * 70}
                                                                                      best={s.score === top}/>)}</View>
            <View className='mt-2 flex-row'>{last.map((s, i) => <Text key={s.id}
                                                                      className='flex-1 text-center text-xs text-[#9AA3B5]'>#{i + 1}</Text>)}</View>
        </View>
    )
}
