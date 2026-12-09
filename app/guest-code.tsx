import {useState} from 'react'
import {Share, Text, TouchableOpacity, View} from 'react-native'
import {router, useLocalSearchParams} from 'expo-router'
import {useSafeAreaInsets} from 'react-native-safe-area-context'
import {MaterialIcons} from '@expo/vector-icons'
import {formatGuestCode} from '@/services/authService'

export default function GuestCode() {
    const {code} = useLocalSearchParams<{ code: string }>();
    const {top, bottom} = useSafeAreaInsets()
    const [saved, setSaved] = useState(false)
    const pretty = formatGuestCode(code ?? '')
    const share = () => Share.share({message: `My Bus Dodge guest code: ${pretty}`})

    return (
        <View className='flex-1 justify-between px-6' style={{paddingTop: top + 40, paddingBottom: bottom + 20}}>
            <View className='items-center'>
                <View className='h-20 w-20 items-center justify-center rounded-full bg-[#1B2130]'><MaterialIcons
                    name='vpn-key' size={40} color='#FFC933'/></View>
                <Text className='mt-5 text-3xl font-display text-[#F4F6FA]'>Your secret code</Text>
                <Text className='mt-2 text-center text-base text-[#9AA3B5]'>This code is how we know your scores are
                    yours. Write it down or share it to yourself.</Text>
                <View className='mt-6 w-full items-center rounded-3xl border border-[#FFC933] bg-[#1B2130] py-6'>
                    <Text selectable numberOfLines={1} adjustsFontSizeToFit
                          className='px-4 text-4xl font-display text-[#FFC933]'>{pretty}</Text>
                </View>
                <TouchableOpacity onPress={share} accessibilityRole='button'
                                  className='mt-4 h-12 flex-row items-center justify-center rounded-2xl border border-[#9AA3B5] px-6'>
                    <MaterialIcons name='share' size={20} color='#F4F6FA'/><Text
                    className='ml-2 font-semi text-[#F4F6FA]'>Share / copy code</Text>
                </TouchableOpacity>
                <Text className='mt-5 text-center text-sm text-[#FF8A8A]'>If you log out or change phone and lose this
                    code, your guest scores cannot be recovered.</Text>
            </View>
            <View>
                <TouchableOpacity onPress={() => setSaved(!saved)} accessibilityRole='checkbox'
                                  accessibilityState={{checked: saved}} className='mb-4 h-12 flex-row items-center'>
                    <MaterialIcons name={saved ? 'check-box' : 'check-box-outline-blank'} size={28} color='#FFC933'/>
                    <Text className='ml-3 flex-1 text-base text-[#F4F6FA]'>I saved my secret code</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => router.replace('/')} disabled={!saved} accessibilityRole='button'
                                  className={`items-center rounded-2xl py-4 ${saved ? 'bg-[#FFC933]' : 'bg-[#2A3350]'}`}>
                    <Text className={`text-lg font-display ${saved ? 'text-[#12161F]' : 'text-[#9AA3B5]'}`}>Start
                        playing</Text>
                </TouchableOpacity>
            </View>
        </View>
    )
}
