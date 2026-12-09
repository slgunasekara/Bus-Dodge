import React, {ReactNode} from 'react'
import {ActivityIndicator, View} from 'react-native'
import {Redirect} from 'expo-router'
import {useAuth} from '@/hooks/useAuth'
import {auth} from '@/services/firebaseConfig'

export default function RequireAuth({children}: { children: ReactNode }) {
    const {user, loading} = useAuth()
    if (loading || (!user && auth.currentUser)) return <View
        className='flex-1 items-center justify-center bg-[#12161F]'><ActivityIndicator color='#FFC933'
                                                                                       size='large'/></View>
    if (!user) return <Redirect href='/(auth)/login'/>
    return <>{children}</>
}
