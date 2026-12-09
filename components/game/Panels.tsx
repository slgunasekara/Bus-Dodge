import React, {useEffect} from 'react'
import {Share, Text, View} from 'react-native'
import Animated, {
    FadeInUp,
    useAnimatedStyle,
    useSharedValue,
    withDelay,
    withRepeat,
    withSequence,
    withSpring,
    withTiming
} from 'react-native-reanimated'
import {MaterialIcons} from '@expo/vector-icons'
import GameButton from '@/components/ui/GameButton'
import GlassCard from '@/components/ui/GlassCard'
import CountUp from '@/components/ui/CountUp'

const TIERS = [
    {min: 1500, title: 'Legend of the Road', color: '#B388FF'}, {min: 800, title: 'Highway Hero', color: '#FFC933'},
    {min: 400, title: 'Road Warrior', color: '#C0C7D4'}, {min: 150, title: 'City Cruiser', color: '#CD8B4A'}, {
        min: 0,
        title: 'Rookie Driver',
        color: '#7C879C'
    }
]
export const tierOf = (m: number) => TIERS.find(t => m >= t.min) ?? TIERS[TIERS.length - 1]

const Overlay = ({children}: { children: React.ReactNode }) => (
    <View style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(8,10,16,0.72)',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 24
    }}>{children}</View>
)
const Stat = ({icon, value, label}: { icon: keyof typeof MaterialIcons.glyphMap; value: number; label: string }) => (
    <View className='flex-1 items-center rounded-2xl bg-[#12161F]/80 py-3'>
        <MaterialIcons name={icon} size={18} color='#9AA3B5'/><CountUp value={value}
                                                                       className='mt-1 text-xl font-display text-[#F4F6FA]'/><Text
        className='text-xs text-[#9AA3B5]'>{label}</Text>
    </View>
)


function Badge({gold}: { gold: boolean }) {
    const scale = useSharedValue(0), ring = useSharedValue(0), star = useSharedValue(0)
    useEffect(() => {
        scale.set(withSpring(1, {damping: 7, stiffness: 120}))
        if (gold) {
            ring.set(withRepeat(withTiming(1, {duration: 1300}), -1, false));
            star.set(withDelay(300, withRepeat(withSequence(withTiming(1, {duration: 500}), withTiming(0.2, {duration: 500})), -1, false)))
        }
    }, [gold, scale, ring, star])
    const badge = useAnimatedStyle(() => ({transform: [{scale: scale.value}]}))
    const ringS = useAnimatedStyle(() => ({
        opacity: 0.55 * (1 - ring.value),
        transform: [{scale: 1 + ring.value * 0.8}]
    }))
    const starS = useAnimatedStyle(() => ({opacity: star.value, transform: [{scale: 0.6 + star.value * 0.6}]}))
    return (
        <View className='mb-2 h-24 w-24 items-center justify-center'>
            {gold && <Animated.View style={[{
                position: 'absolute',
                width: 80,
                height: 80,
                borderRadius: 40,
                backgroundColor: '#FFC933'
            }, ringS]}/>}
            <Animated.View style={[{
                width: 80,
                height: 80,
                borderRadius: 40,
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: gold ? '#FFC933' : '#2A3350'
            }, badge]}>
                <MaterialIcons name={gold ? 'emoji-events' : 'car-crash'} size={44}
                               color={gold ? '#12161F' : '#F4F6FA'}/>
            </Animated.View>
            {gold && [{t: 0, l: 4}, {t: 6, l: 76}, {t: 70, l: 0}].map((p, i) => <Animated.View key={i} style={[{
                position: 'absolute',
                top: p.t,
                left: p.l
            }, starS]}><MaterialIcons name='star' size={16} color='#FFE08A'/></Animated.View>)}
        </View>
    )
}

export function PausePanel({onResume, onQuit}: { onResume: () => void; onQuit: () => void }) {
    return (
        <Overlay>
            <GlassCard style={{width: '100%'}} intensity={50}>
                <View className='items-center p-2'>
                    <View
                        className='mb-2 h-16 w-16 items-center justify-center rounded-full bg-[#2A3350]'><MaterialIcons
                        name='pause' size={36} color='#F4F6FA'/></View>
                    <Text className='mb-5 text-3xl font-display text-[#F4F6FA]'>Paused</Text>
                    <GameButton label='Resume' size='lg'
                                icon={<MaterialIcons name='play-arrow' size={28} color='#12161F'/>} onPress={onResume}
                                style={{width: '100%'}}/>
                    <GameButton label='Quit' variant='ghost' onPress={onQuit} style={{width: '100%', marginTop: 12}}/>
                </View>
            </GlassCard>
        </Overlay>
    )
}

type OverProps = {
    score: number;
    best: number;
    isBest: boolean;
    level: number;
    closeCalls: number;
    coins: number;
    save: 'saving' | 'saved' | 'error' | 'offline';
    onRetry: () => void;
    onAgain: () => void;
    onHome: () => void
}

export function GameOverPanel({
                                  score,
                                  best,
                                  isBest,
                                  level,
                                  closeCalls,
                                  coins,
                                  save,
                                  onRetry,
                                  onAgain,
                                  onHome
                              }: OverProps) {
    const tier = tierOf(score)
    const share = () => Share.share({message: `I scored ${score} m in Bus Dodge 🚌💨 (${tier.title}). Can you beat me?`})
    return (
        <Overlay>
            <GlassCard style={[{width: '100%'}, isBest ? {
                shadowColor: '#FFC933',
                shadowOpacity: 0.8,
                shadowRadius: 26
            } : null]} intensity={50}>
                <View className='items-center'>
                    <Badge gold={isBest}/>
                    <Animated.Text entering={FadeInUp.delay(150)}
                                   className='text-3xl font-display text-[#F4F6FA]'>{isBest ? 'New record!' : 'Crash!'}</Animated.Text>
                    <View className='flex-row items-end'><CountUp value={score} duration={1100}
                                                                  className='text-6xl font-display text-[#FFC933]'/><Text
                        className='mb-2 ml-1 text-2xl font-display text-[#9AA3B5]'>m</Text></View>
                    <View className='mt-1 flex-row items-center rounded-full px-4 py-1'
                          style={{backgroundColor: tier.color + '33'}}>
                        <MaterialIcons name='military-tech' size={18} color={tier.color}/><Text
                        className='ml-1 text-sm font-display' style={{color: tier.color}}>{tier.title}</Text>
                    </View>
                    <View className='mt-4 w-full flex-row gap-2'>
                        <Stat icon='star' value={best} label='Best (m)'/><Stat icon='monetization-on' value={coins}
                                                                               label='Coins'/><Stat icon='flash-on'
                                                                                                    value={closeCalls}
                                                                                                    label='Close calls'/>
                    </View>
                    <Text className='my-3 text-sm'
                          style={{color: save === 'error' ? '#FF8A8A' : '#9AA3B5'}}>{save === 'saving' ? 'Saving your run…' : save === 'saved' ? `✓ Saved · Level ${level}` : save === 'offline' ? 'No connection to server yet. Keep the app open' : 'Could not save. Check your internet'}</Text>
                    {save === 'error' && <GameButton label='Retry save' variant='ghost' onPress={onRetry}
                                                     style={{width: '100%', marginBottom: 10}}/>}
                    <GameButton label='Play again' size='lg'
                                icon={<MaterialIcons name='replay' size={26} color='#12161F'/>} onPress={onAgain}
                                style={{width: '100%'}}/>
                    <View className='mt-3 w-full flex-row gap-3'>
                        <GameButton label='Share' variant='ghost'
                                    icon={<MaterialIcons name='share' size={20} color='#F4F6FA'/>} onPress={share}
                                    style={{flex: 1}}/>
                        <GameButton label='Home' variant='ghost'
                                    icon={<MaterialIcons name='home' size={22} color='#F4F6FA'/>} onPress={onHome}
                                    style={{flex: 1}}/>
                    </View>
                </View>
            </GlassCard>
        </Overlay>
    )
}
