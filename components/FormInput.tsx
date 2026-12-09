import type { TextInputRef } from '@/types/ui'
import React from 'react'
import { View, Text, TextInput, TextInputProps } from 'react-native'

type Props = TextInputProps & { label?: string; error?: string; ref?: React.Ref<TextInputRef> }

// Dark input with a label and an inline red error message
export default function FormInput ({ label, error, ref, ...rest }: Props) {
  return (
    <View className='mb-4 w-full'>
      {label && <Text className='mb-1 text-sm text-[#9AA3B5]'>{label}</Text>}
      <TextInput ref={ref} placeholderTextColor='#9AA3B5' accessibilityLabel={label ?? rest.placeholder}
        className={`rounded-2xl border bg-[#1B2130] p-4 text-base text-white ${error ? 'border-[#FF5C5C]' : 'border-transparent'}`} {...rest} />
      {error && <Text className='mt-1 text-sm text-[#FF8A8A]'>{error}</Text>}
    </View>
  )
}
