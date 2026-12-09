import {useState} from 'react'
import {Text, TouchableOpacity, View} from 'react-native'
import Animated, {FadeIn} from 'react-native-reanimated'
import RequireAuth from '@/components/RequireAuth'
import {router, useLocalSearchParams} from 'expo-router'
import {useSafeAreaInsets} from 'react-native-safe-area-context'
import {MaterialIcons} from '@expo/vector-icons'
import {Bus, Car} from '@/components/game/Vehicles'
import GameButton from '@/components/ui/GameButton'
import {useSettings} from '@/hooks/useSettings'
import {skinColor} from '@/constants/palette'

function OnboardingScreen() {
    const {top, bottom} = useSafeAreaInsets()
    const {from} = useLocalSearchParams<{ from?: string }>();
    const {update, skin} = useSettings()
    const [index, setIndex] = useState(0)

    const slides = [
        {
            title: 'Tap to steer', text: 'Tap the left side of the screen to move left, the right side to move right.',
            visual: (<View className='flex-row h-52 w-64 overflow-hidden rounded-3xl border border-[#2A3350]'>
                <View className='flex-1 items-center justify-center bg-[#1B2130]'><MaterialIcons name='chevron-left'
                                                                                                 size={56}
                                                                                                 color='#FFC933'/><Text
                    className='text-[#9AA3B5]'>LEFT</Text></View>
                <View className='w-px bg-[#2A3350]'/>
                <View className='flex-1 items-center justify-center bg-[#1B2130]'><MaterialIcons name='chevron-right'
                                                                                                 size={56}
                                                                                                 color='#FFC933'/><Text
                    className='text-[#9AA3B5]'>RIGHT</Text></View></View>)
        },
        {
            title: 'Dodge the traffic',
            text: 'Cars and buses come down the 3 lanes. Switch lanes to avoid them. One crash and it is over!',
            visual: (<View className='flex-row items-end h-52 w-64 justify-around rounded-3xl bg-[#2B2F36] pb-4'>
                <Car w={34} h={64} color='#3B82F6'/><Bus w={42} h={96} color={skinColor(skin)}/><Car w={34} h={64}
                                                                                                     color='#E5484D'/></View>)
        },
        {
            title: 'Go the distance',
            text: 'Every metre is a point. Close calls give +5 m, and every 500 m the road gets faster.',
            visual: (<View className='h-52 w-64 items-center justify-center rounded-3xl bg-[#1B2130]'>
                <MaterialIcons name='emoji-events' size={72} color='#FFC933'/><Text
                className='mt-2 text-3xl font-display text-[#FFC933]'>1250 m</Text><Text className='text-[#9AA3B5]'>Climb
                the leaderboard</Text></View>)
        }
    ]
    const last = index === slides.length - 1
    const finish = () => {
        update({onboardingSeen: true});
        if (from === 'settings') router.back(); else router.replace('/(dashboard)/home')
    }
    const next = () => (last ? finish() : setIndex(index + 1))
    const slide = slides[index]

    return (
        <View className='flex-1' style={{paddingTop: top, paddingBottom: bottom + 16}}>
            <View className='h-12 items-end justify-center px-4'>
                {!last && <TouchableOpacity onPress={finish} accessibilityRole='button'
                                            className='h-11 justify-center px-3'><Text
                    className='text-base text-[#9AA3B5]'>Skip</Text></TouchableOpacity>}
            </View>
            <Animated.View key={slide.title} entering={FadeIn.duration(250)}
                           className='flex-1 items-center justify-center px-8'>
                {slide.visual}
                <Text className='mt-10 text-center text-3xl font-display text-[#F4F6FA]'>{slide.title}</Text>
                <Text className='mt-3 text-center text-base text-[#9AA3B5]'>{slide.text}</Text>
            </Animated.View>
            <View className='flex-row justify-center gap-2 mb-6'>{slides.map((s, i) => <TouchableOpacity key={s.title}
                                                                                                         onPress={() => setIndex(i)}
                                                                                                         hitSlop={10}
                                                                                                         accessibilityLabel={`Slide ${i + 1}`}
                                                                                                         className='h-2 rounded-full'
                                                                                                         style={{
                                                                                                             width: i === index ? 24 : 8,
                                                                                                             backgroundColor: i === index ? '#FFC933' : '#2A3350'
                                                                                                         }}/>)}</View>
            <GameButton label={last ? "Let's drive!" : 'Next'} size='lg' onPress={next} style={{marginHorizontal: 24}}/>
        </View>
    )
}

export default function Onboarding() {
    return <RequireAuth><OnboardingScreen/></RequireAuth>
}
