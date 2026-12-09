import React, {useEffect} from 'react'
import Animated, {
    SharedValue,
    useAnimatedStyle,
    useSharedValue,
    withDelay,
    withRepeat,
    withTiming
} from 'react-native-reanimated'

const SPARKS = Array.from({length: 14}, (_, i) => ({
    a: (i / 14) * Math.PI * 2 + (i % 2) * 0.2,
    d: 40 + (i % 4) * 16,
    c: ['#FFC933', '#FF8A3D', '#FFFFFF', '#FF5C5C'][i % 4],
    s: 5 + (i % 3) * 2
}))

function Spark({crash, a, d, c, s}: { crash: SharedValue<number>; a: number; d: number; c: string; s: number }) {
    const st = useAnimatedStyle(() => ({
        opacity: crash.value > 0 && crash.value < 0.95 ? 1 - crash.value : 0,
        transform: [{translateX: Math.cos(a) * d * crash.value}, {translateY: Math.sin(a) * d * crash.value}, {scale: 1 - crash.value * 0.6}]
    }))
    return <Animated.View
        style={[{position: 'absolute', width: s, height: s, borderRadius: s / 2, backgroundColor: c}, st]}/>
}

export function CrashFx({crash, x, y}: { crash: SharedValue<number>; x: SharedValue<number>; y: number }) {
    const place = useAnimatedStyle(() => ({transform: [{translateX: x.value}, {translateY: y}]}))
    const smoke = useAnimatedStyle(() => ({
        opacity: crash.value > 0 ? 0.55 * (1 - crash.value * 0.7) : 0,
        transform: [{scale: 0.5 + crash.value * 2.4}]
    }))
    return (
        <Animated.View pointerEvents="none" style={[{position: 'absolute', left: 0, top: 0}, place]}>
            <Animated.View style={[{
                position: 'absolute',
                left: -28,
                top: -28,
                width: 56,
                height: 56,
                borderRadius: 28,
                backgroundColor: '#777'
            }, smoke]}/>
            {SPARKS.map((p, i) => <Spark key={i} crash={crash} {...p} />)}
        </Animated.View>
    )
}

function Puff({i}: { i: number }) {
    const p = useSharedValue(0)
    useEffect(() => {
        p.set(withDelay(i * 230, withRepeat(withTiming(1, {duration: 690}), -1, false)))
    }, [p, i])
    const st = useAnimatedStyle(() => ({
        opacity: (1 - p.value) * 0.32,
        transform: [{translateY: p.value * 34}, {scale: 0.6 + p.value * 1.1}]
    }))
    return <Animated.View
        style={[{position: 'absolute', width: 10, height: 10, borderRadius: 5, backgroundColor: '#E8E8E8'}, st]}/>
}

export const Exhaust = ({busW, busH}: { busW: number; busH: number }) => (
    <Animated.View pointerEvents="none"
                   style={{position: 'absolute', left: busW / 2 - 5, top: busH - 4}}>{[0, 1, 2].map(i => <Puff key={i}
                                                                                                               i={i}/>)}</Animated.View>
)
