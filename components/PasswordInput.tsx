import type {TextInputRef} from '@/types/ui'
import React, {useState} from 'react'
import {View, TextInputProps, TouchableOpacity} from 'react-native'
import {Ionicons} from '@expo/vector-icons'
import FormInput from './FormInput'

type Props = TextInputProps & { label?: string; error?: string; ref?: React.Ref<TextInputRef> }

export default function PasswordInput(props: Props) {
    const [secure, setSecure] = useState(true)
    return (
        <View className='relative w-full'>
            <FormInput {...props} secureTextEntry={secure} autoCapitalize='none'/>
            <TouchableOpacity onPress={() => setSecure(!secure)}
                              accessibilityLabel={secure ? 'Show password' : 'Hide password'}
                              className='absolute right-1 h-11 w-11 items-center justify-center'
                              style={{top: props.label ? 26 : 6}}>
                <Ionicons name={secure ? 'eye-off' : 'eye'} size={22} color='#9AA3B5'/>
            </TouchableOpacity>
        </View>
    )
}
