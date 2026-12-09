import React from 'react'
import {Text, View} from 'react-native'
import {Bus, Car} from '@/components/game/Vehicles'

export default function EmptyState({title, subtitle}: { title: string; subtitle: string }) {
    return (
        <View className='mt-10 items-center px-6'>
            <View className='h-40 w-40 items-center justify-center rounded-full bg-[#1B2130]'>
                <View style={{transform: [{rotate: '-12deg'}]}}><Bus w={46} h={105} color='#FFC933'/></View>
                <View style={{position: 'absolute', right: 20, bottom: 14, transform: [{rotate: '14deg'}]}}><Car w={26}
                                                                                                                 h={48}
                                                                                                                 color='#3B82F6'/></View>
            </View>
            <Text className='mt-5 text-xl font-display text-[#F4F6FA]'>{title}</Text>
            <Text className='mt-1 text-center text-base text-[#9AA3B5]'>{subtitle}</Text>
        </View>
    )
}
