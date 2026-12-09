import {Switch, Text, TouchableOpacity, View} from 'react-native'
import RequireAuth from '@/components/RequireAuth'
import {router} from 'expo-router'
import {useSafeAreaInsets} from 'react-native-safe-area-context'
import {MaterialIcons} from '@expo/vector-icons'
import {useSettings} from '@/hooks/useSettings'

function Row({label, hint, value, onChange}: {
    label: string;
    hint: string;
    value: boolean;
    onChange: (v: boolean) => void
}) {
    return (
        <View className='mb-3 flex-row items-center rounded-2xl bg-[#1B2130] p-4'>
            <View className='flex-1 pr-3'><Text className='text-base font-semi text-[#F4F6FA]'>{label}</Text><Text
                className='text-sm text-[#9AA3B5]'>{hint}</Text></View>
            <Switch value={value} onValueChange={onChange} accessibilityLabel={label}
                    trackColor={{false: '#2A3350', true: '#FFC933'}} thumbColor='#fff'/>
        </View>
    )
}

function SettingsScreen() {
    const {top} = useSafeAreaInsets();
    const {sound, music, vibration, update} = useSettings()
    return (
        <View className='flex-1 px-5' style={{paddingTop: top + 12}}>
            <View className='mb-6 flex-row items-center'>
                <TouchableOpacity onPress={() => router.back()} accessibilityLabel='Back'
                                  className='h-11 w-11 items-center justify-center'><MaterialIcons name='arrow-back'
                                                                                                   size={26}
                                                                                                   color='#F4F6FA'/></TouchableOpacity>
                <Text className='ml-2 text-3xl font-display text-[#F4F6FA]'>Settings</Text>
            </View>
            <Row label='Sound effects' hint='Engine, countdown, crash and coin sounds' value={sound}
                 onChange={v => update({sound: v})}/>
            <Row label='Music' hint='Background music while you drive' value={music}
                 onChange={v => update({music: v})}/>
            <Row label='Vibration' hint='Haptic feedback when you steer or crash' value={vibration}
                 onChange={v => update({vibration: v})}/>
            <TouchableOpacity onPress={() => router.push('/onboarding?from=settings')} accessibilityRole='button'
                              className='mt-2 flex-row items-center rounded-2xl bg-[#1B2130] p-4'>
                <MaterialIcons name='help-outline' size={24} color='#FFC933'/><Text
                className='ml-3 flex-1 text-base font-semi text-[#F4F6FA]'>How to play</Text><MaterialIcons
                name='chevron-right' size={24} color='#9AA3B5'/>
            </TouchableOpacity>
        </View>
    )
}

export default function Settings() {
    return <RequireAuth><SettingsScreen/></RequireAuth>
}
