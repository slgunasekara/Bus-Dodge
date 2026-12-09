import React, {useEffect} from 'react'
import {View, useWindowDimensions} from 'react-native'
import Animated, {useAnimatedStyle, useSharedValue, withDelay, withTiming} from 'react-native-reanimated'

const COLORS = ['#FFC933', '#E5484D', '#3B82F6', '#4F9D3A', '#F5F5F5']

function Piece({i, H}: { i: number; H: number }) {
    const p = useSharedValue(0)
    useEffect(() => {
        p.set(withDelay(i * 40, withTiming(1, {duration: 2200})))
    }, [p, i])
    const s = useAnimatedStyle(() => ({
        opacity: p.value > 0 && p.value < 1 ? 1 : 0,
        transform: [{translateY: p.value * H}, {translateX: Math.sin(p.value * 8 + i) * 24}, {rotate: `${p.value * 540}deg`}]
    }))
    return <Animated.View style={[{
        position: 'absolute',
        top: -20,
        left: `${(i * 37) % 100}%`,
        width: 10,
        height: 16,
        borderRadius: 2,
        backgroundColor: COLORS[i % 5]
    }, s]}/>
}

export default function Confetti() {
    const {height} = useWindowDimensions()
    return <View pointerEvents='none' style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0
    }}>{Array.from({length: 28}, (_, i) => <Piece key={i} i={i} H={height}/>)}</View>
}
