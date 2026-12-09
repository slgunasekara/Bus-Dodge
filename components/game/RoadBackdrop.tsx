import React, {useEffect} from 'react'
import {View, useWindowDimensions} from 'react-native'
import Animated, {
    Easing,
    useAnimatedStyle,
    useSharedValue,
    withDelay,
    withRepeat,
    withTiming
} from 'react-native-reanimated'
import {Scenery} from './Scenery'
import Vignette from './Vignette'
import {Bus, Car} from './Vehicles'

export const roadWidth = (W: number) => Math.min(W * 0.6, 290)   // same road as in the game

type Look = { bus: boolean; c: string }

function Traffic({look, lane, dur, delay, laneW, roadL, H}: {
    look: Look;
    lane: number;
    dur: number;
    delay: number;
    laneW: number;
    roadL: number;
    H: number
}) {
    const w = laneW * (look.bus ? 0.68 : 0.56), h = w * (look.bus ? 2.3 : 1.9)
    const p = useSharedValue(0)
    useEffect(() => {
        p.set(withDelay(delay, withRepeat(withTiming(1, {duration: dur, easing: Easing.linear}), -1, false)))
    }, [p, dur, delay])
    const st = useAnimatedStyle(() => ({
        opacity: p.value > 0 ? 1 : 0,
        transform: [{translateX: roadL + laneW * lane + laneW / 2 - w / 2}, {translateY: -h + p.value * (H + 2 * h)}]
    }))
    return <Animated.View style={[{position: 'absolute', left: 0, top: 0, width: w, height: h}, st]}>{look.bus ?
        <Bus w={w} h={h} color={look.c}/> : <Car w={w} h={h} color={look.c}/>}</Animated.View>
}

export default function RoadBackdrop({dim = 0.5, traffic = true}: { dim?: number; traffic?: boolean }) {
    const {width: W, height: H} = useWindowDimensions()
    const scroll = useSharedValue(0)
    useEffect(() => {
        scroll.set(withRepeat(withTiming(H, {duration: 7000, easing: Easing.linear}), -1, false))
    }, [scroll, H])
    const roadW = roadWidth(W), roadL = (W - roadW) / 2, laneW = roadW / 3
    return (
        <View pointerEvents="none" style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: '#4F9D3A',
            overflow: 'hidden'
        }}>
            <Scenery scroll={scroll} W={W} H={H} roadL={roadL} roadW={roadW}/>
            {traffic && <>
                <Traffic look={{bus: false, c: '#3B82F6'}} lane={0} dur={14000} delay={0} laneW={laneW} roadL={roadL}
                         H={H}/>
                <Traffic look={{bus: true, c: '#E5484D'}} lane={2} dur={17000} delay={2500} laneW={laneW} roadL={roadL}
                         H={H}/>
                <Traffic look={{bus: false, c: '#F5F5F5'}} lane={0} dur={15000} delay={8000} laneW={laneW} roadL={roadL}
                         H={H}/>
                <Traffic look={{bus: false, c: '#F59E0B'}} lane={2} dur={13000} delay={9500} laneW={laneW} roadL={roadL}
                         H={H}/>
            </>}
            <Vignette W={W} H={H}/>
            <View style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                backgroundColor: `rgba(14,18,27,${dim})`
            }}/>
        </View>
    )
}
