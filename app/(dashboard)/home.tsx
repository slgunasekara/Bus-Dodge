import {useCallback, useEffect} from 'react'
import {Text, View, useWindowDimensions} from 'react-native'
import Animated, {
    FadeInDown,
    FadeInUp,
    useAnimatedStyle,
    useSharedValue,
    withRepeat,
    withTiming
} from 'react-native-reanimated'
import {router, useFocusEffect} from 'expo-router'
import {MaterialIcons} from '@expo/vector-icons'
import {useSafeAreaInsets} from 'react-native-safe-area-context'
import {Bus, Cone} from '@/components/game/Vehicles'
import RoadBackdrop, {roadWidth} from '@/components/game/RoadBackdrop'
import GameButton from '@/components/ui/GameButton'
import GlassCard from '@/components/ui/GlassCard'
import CountUp from '@/components/ui/CountUp'
import {useAuth} from '@/hooks/useAuth'
import {useScores} from '@/hooks/useScores'
import {useSettings} from '@/hooks/useSettings'
import {skinColor} from '@/constants/palette'
import {tierOf} from '@/components/game/Panels'

const Chip = ({icon, value, label}: { icon: keyof typeof MaterialIcons.glyphMap; value: number; label: string }) => (
    <GlassCard style={{flex: 1}}>
        <View className='items-center'><MaterialIcons name={icon} size={20} color='#FFC933'/><CountUp value={value}
                                                                                                      className='mt-1 text-2xl font-display text-[#F4F6FA]'/><Text
            className='text-xs text-[#9AA3B5]'>{label}</Text></View>
    </GlassCard>
)

export default function Home() {
    const {user} = useAuth();
    const {bestScore, myScores, fetchMyScores} = useScores();
    const {skin} = useSettings()
    const {width: W} = useWindowDimensions();
    const {top, bottom} = useSafeAreaInsets();
    const busW = (roadWidth(W) / 3) * 0.7
    useFocusEffect(useCallback(() => {
        fetchMyScores()
    }, [fetchMyScores]))
    const pulse = useSharedValue(1)
    useEffect(() => {
        pulse.set(withRepeat(withTiming(1.04, {duration: 800}), -1, true))
    }, [pulse])
    const pulseStyle = useAnimatedStyle(() => ({transform: [{scale: pulse.value}]}))
    const tier = tierOf(bestScore)

    return (
        <View className='flex-1'>
            <RoadBackdrop dim={0.28}/>
            <View className='flex-1 items-center justify-between px-6'
                  style={{paddingTop: top + 18, paddingBottom: 100 + bottom}}>
                <View className='w-full items-center'>
                    <Animated.Text entering={FadeInDown.springify()} className='text-5xl font-display text-[#FFC933]'
                                   style={{
                                       textShadowColor: '#000',
                                       textShadowRadius: 8,
                                       textShadowOffset: {width: 0, height: 3}
                                   }}>BUS DODGE</Animated.Text>
                    <Animated.View entering={FadeInDown.delay(100)}
                                   className='mt-1 flex-row items-center rounded-full bg-[#12161F]/85 px-4 py-1'>
                        <Text
                            className='text-base text-[#F4F6FA]'>Hey {user?.displayName?.split(' ')[0] ?? 'driver'} · </Text>
                        <MaterialIcons name='military-tech' size={16} color={tier.color}/><Text
                        className='ml-1 text-sm font-display' style={{color: tier.color}}>{tier.title}</Text>
                    </Animated.View>
                    <Animated.View entering={FadeInUp.delay(200)} className='mt-4 w-full flex-row gap-3'>
                        <Chip icon='star' value={bestScore} label='BEST (m)'/><Chip icon='history'
                                                                                    value={myScores.length}
                                                                                    label='RUNS'/>
                    </Animated.View>
                </View>
                <Animated.View entering={FadeInUp.delay(300).springify()} className='items-center'><Cone w={busW * 2.2}
                                                                                                         h={busW * 2.4}/><Bus
                    w={busW} h={busW * 2.2} color={skinColor(skin)}/></Animated.View>
                <Animated.View entering={FadeInUp.delay(400)} style={{width: '100%'}}>
                    <Animated.View style={[{width: '100%'}, pulseStyle]}>
                        <GameButton label='PLAY' size='lg'
                                    icon={<MaterialIcons name='play-arrow' size={32} color='#12161F'/>}
                                    onPress={() => router.push('/game')}/>
                    </Animated.View>
                </Animated.View>
            </View>
        </View>
    )
}
