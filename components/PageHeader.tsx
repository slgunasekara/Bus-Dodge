import React from 'react'
import {Text, TouchableOpacity, View} from 'react-native'
import {MaterialIcons} from '@expo/vector-icons'

export default function PageHeader({title, description, onBack}: {
    title: string;
    description?: string;
    onBack?: () => void
}) {
    return (
        <View className='mb-4 flex-row items-center'>
            {onBack && <TouchableOpacity onPress={onBack} accessibilityLabel='Back'
                                         className='mr-1 h-11 w-11 items-center justify-center'><MaterialIcons
                name='arrow-back' size={26} color='#F4F6FA'/></TouchableOpacity>}
            <View className='flex-1'>
                <Text className='text-3xl font-display text-[#F4F6FA]'>{title}</Text>
                {!!description && <Text className='mt-0.5 text-sm text-[#9AA3B5]'>{description}</Text>}
            </View>
        </View>
    )
}
