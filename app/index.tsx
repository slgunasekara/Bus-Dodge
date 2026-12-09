import {useAuth} from '@/hooks/useAuth'
import {useSettings} from '@/hooks/useSettings'
import {Redirect} from 'expo-router'
import {auth} from '@/services/firebaseConfig'
import {View, ActivityIndicator} from 'react-native'

export default function Index() {
    const {user, loading} = useAuth()
    const {ready, onboardingSeen} = useSettings()

    if (loading || !ready || (!user && auth.currentUser)) {
        return <View className='flex-1 justify-center items-center bg-[#12161F]'><ActivityIndicator size='large'
                                                                                                    color='#FFC933'/></View>
    }
    if (!user) return <Redirect href='/(auth)/login'/>
    if (!onboardingSeen) return <Redirect href='/onboarding'/>
    return <Redirect href='/(dashboard)/home'/>
}
