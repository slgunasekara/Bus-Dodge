import React from 'react'
import { Text, TouchableOpacity, View } from 'react-native'
import { MaterialIcons } from '@expo/vector-icons'

// round arrow button (defined outside Pagination so it is not re-created on every render)
function ArrowButton ({ icon, disabled, onPress, label }: { icon: 'chevron-left' | 'chevron-right'; disabled: boolean; onPress: () => void; label: string }) {
  return (
    <TouchableOpacity onPress={onPress} disabled={disabled} accessibilityLabel={label} className='h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-[#1B2130]' style={{ opacity: disabled ? 0.35 : 1 }}>
      <MaterialIcons name={icon} size={24} color='#F4F6FA' />
    </TouchableOpacity>
  )
}

// Previous / Page x of y / Next (same as Pagination in the article web app)
export default function Pagination ({ page, totalPages, setPage }: { page: number; totalPages: number; setPage: (p: number) => void }) {
  if (totalPages <= 1) return null
  return (
    <View className='flex-row items-center justify-center gap-4 py-3'>
      <ArrowButton icon='chevron-left' label='Previous page' disabled={page <= 1} onPress={() => setPage(page - 1)} />
      <Text className='text-sm text-[#9AA3B5]'>Page {page} of {totalPages}</Text>
      <ArrowButton icon='chevron-right' label='Next page' disabled={page >= totalPages} onPress={() => setPage(page + 1)} />
    </View>
  )
}
