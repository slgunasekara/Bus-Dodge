import {useCallback, useState} from 'react'
import {
    ActivityIndicator,
    Alert,
    Platform,
    ScrollView,
    Share,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from 'react-native'
import AsyncStorage from '@react-native-async-storage/async-storage'
import {useFocusEffect, useRouter} from 'expo-router'
import {useSafeAreaInsets} from 'react-native-safe-area-context'
import {MaterialIcons} from '@expo/vector-icons'
import {useAuth} from '@/hooks/useAuth'
import {useScores} from '@/hooks/useScores'
import {useSettings} from '@/hooks/useSettings'
import {auth} from '@/services/firebaseConfig'
import {updateUserProfile, formatGuestCode} from '@/services/authService'
import {savePhoto} from '@/services/userService'
import {pickPhoto} from '@/utils/image'
import {showToast, showConfirmation} from '@/utils/notifications'
import {friendlyError} from '@/utils/errors'
import {Bus} from '@/components/game/Vehicles'
import Avatar from '@/components/Avatar'
import GlassCard from '@/components/ui/GlassCard'
import CountUp from '@/components/ui/CountUp'
import StatsChart from '@/components/StatsChart'
import {SKINS} from '@/constants/palette'

const StatCard = ({value, label}: { value: number; label: string }) => (
    <GlassCard style={{flex: 1}}><View className='items-center'><CountUp value={value}
                                                                         className='text-3xl font-display text-[#FFC933]'/><Text
        className='text-[#9AA3B5]'>{label}</Text></View></GlassCard>
)

export default function Profile() {
    const {user, logout, isGuest, profile, refreshProfile} = useAuth();
    const {myScores, bestScore, fetchMyScores} = useScores();
    const {skin, update} = useSettings()
    const {top, bottom} = useSafeAreaInsets();
    const router = useRouter()
    const [name, setName] = useState(user?.displayName ?? '');
    const [code, setCode] = useState<string | null>(null);
    const [showCode, setShowCode] = useState(false);
    const [uploading, setUploading] = useState(false)

    useFocusEffect(useCallback(() => {
        fetchMyScores()
    }, [fetchMyScores]))

    const saveName = async () => {
        if (!auth.currentUser || !name.trim()) return showToast('error', 'Name is empty', 'Type a display name first')
        try {
            await updateUserProfile(auth.currentUser, name.trim());
            showToast('success', 'Name updated')
        } catch (e) {
            showToast('error', 'Update failed', friendlyError(e))
        }
    }

    const changePhoto = () => Platform.OS === 'web' ? upload('gallery') : Alert.alert('Profile picture', 'Choose a source', [
        {text: 'Take a photo', onPress: () => upload('camera')}, {
            text: 'Choose from gallery',
            onPress: () => upload('gallery')
        }, {text: 'Cancel', style: 'cancel'}
    ])
    const upload = async (source: 'camera' | 'gallery') => {
        if (!user) return
        try {
            const photo = await pickPhoto(source);
            if (!photo) return
            setUploading(true);
            await savePhoto(user.uid, user.displayName ?? 'Player', photo);
            await refreshProfile();
            showToast('success', 'Profile picture updated')
        } catch (e) {
            showToast('error', 'Could not update picture', friendlyError(e))
        } finally {
            setUploading(false)
        }
    }
    const doLogout = async () => {
        await logout();
        router.replace('/(auth)/login')
    }
    const handleLogout = () => (isGuest ? showConfirmation('Log out of guest account?', 'Make sure you saved your secret code. It is the only way to get your scores back.', doLogout) : doLogout())
    const revealCode = async () => {
        setCode(await AsyncStorage.getItem('guestCode'));
        setShowCode(true)
    }

    const average = myScores.length ? Math.round(myScores.reduce((a, r) => a + r.score, 0) / myScores.length) : 0
    const totalM = myScores.reduce((a, r) => a + r.score, 0)
    const shownName = user?.displayName ?? user?.email ?? '?'

    return (
        <ScrollView className='flex-1 px-6' contentContainerStyle={{paddingTop: top + 30, paddingBottom: 110 + bottom}}
                    keyboardShouldPersistTaps='handled'>
            <View className='items-center'>
                <TouchableOpacity onPress={changePhoto} accessibilityLabel='Change profile picture'>
                    <Avatar name={shownName} photo={profile?.photo} size={96} border='#FFC933'/>
                    <View
                        className='absolute bottom-0 right-0 h-9 w-9 items-center justify-center rounded-full border-2 border-[#12161F] bg-[#FFC933]'>
                        {uploading ? <ActivityIndicator size='small' color='#12161F'/> :
                            <MaterialIcons name='photo-camera' size={18} color='#12161F'/>}
                    </View>
                </TouchableOpacity>
                <Text className='mt-3 text-[#9AA3B5]'>{isGuest ? 'Guest player' : user?.email}</Text>
            </View>

            <View className='mt-6 flex-row gap-3'><StatCard value={bestScore} label='Best (m)'/><StatCard
                value={average} label='Average (m)'/></View>
            <View className='mt-3 flex-row gap-3'><StatCard value={totalM} label='Total distance (m)'/><StatCard
                value={myScores.length} label='Runs'/></View>
            <GlassCard style={{marginTop: 12}}><Text className='mb-3 text-base font-semi text-[#F4F6FA]'>Last 7
                runs</Text><StatsChart scores={myScores}/></GlassCard>

            {isGuest && (
                <View className='mt-6 rounded-2xl border border-[#FFC933] bg-[#1B2130] p-4'>
                    <Text className='text-base font-display text-[#FFC933]'>Guest account</Text>
                    <Text className='mt-1 text-sm text-[#9AA3B5]'>Your secret code keeps your scores safe. Keep it
                        somewhere you can find it.</Text>
                    {showCode ? (
                        code ? (<>
                                <Text selectable
                                      className='mt-3 text-2xl font-display tracking-widest text-[#F4F6FA]'>{formatGuestCode(code)}</Text>
                                <TouchableOpacity
                                    onPress={() => Share.share({message: `My Bus Dodge guest code: ${formatGuestCode(code)}`})}
                                    className='mt-2 h-11 justify-center'><Text className='font-semi text-[#FFC933]'>Share /
                                    copy code</Text></TouchableOpacity>
                            </>) :
                            <Text className='mt-3 text-sm text-[#FF8A8A]'>The code is not stored on this phone. Use the
                                one you saved.</Text>
                    ) : (
                        <TouchableOpacity onPress={revealCode} accessibilityRole='button'
                                          className='mt-3 h-11 items-center justify-center rounded-xl bg-[#2A3350]'><Text
                            className='font-semi text-[#F4F6FA]'>Show my secret code</Text></TouchableOpacity>
                    )}
                </View>)}

            <Text className='mb-2 mt-6 text-base font-semi text-[#F4F6FA]'>Choose your bus</Text>
            <View className='flex-row gap-3'>
                {SKINS.map(s => (
                    <TouchableOpacity key={s.id} onPress={() => update({skin: s.id})} accessibilityRole='button'
                                      accessibilityLabel={`${s.name} bus`}
                                      accessibilityState={{selected: skin === s.id}}
                                      className={`flex-1 items-center rounded-2xl bg-[#1B2130] py-3 ${skin === s.id ? 'border-2 border-[#FFC933]' : 'border-2 border-transparent'}`}>
                        <Bus w={30} h={68} color={s.color}/><Text
                        className='mt-1 text-sm text-[#F4F6FA]'>{s.name}</Text>
                    </TouchableOpacity>))}
            </View>

            <Text className='mb-2 mt-6 text-base font-semi text-[#F4F6FA]'>Display name</Text>
            <TextInput value={name} onChangeText={setName} maxLength={30} placeholder='Your name'
                       placeholderTextColor='#9AA3B5' className='rounded-2xl bg-[#1B2130] p-4 text-base text-white'
                       returnKeyType='done' onSubmitEditing={saveName}/>
            <TouchableOpacity onPress={saveName} accessibilityRole='button'
                              className='mt-3 items-center rounded-2xl bg-[#FFC933] py-4'><Text
                className='font-display text-[#12161F]'>Save name</Text></TouchableOpacity>

            <TouchableOpacity onPress={() => router.push('/settings')} accessibilityRole='button'
                              className='mt-4 flex-row items-center rounded-2xl bg-[#1B2130] p-4'>
                <MaterialIcons name='settings' size={24} color='#FFC933'/><Text
                className='ml-3 flex-1 text-base font-semi text-[#F4F6FA]'>Settings</Text><MaterialIcons
                name='chevron-right' size={24} color='#9AA3B5'/>
            </TouchableOpacity>
            <TouchableOpacity onPress={handleLogout} accessibilityRole='button'
                              className='mt-4 items-center rounded-2xl border border-[#FF5C5C] py-4'><Text
                className='font-display text-[#FF8A8A]'>Log out</Text></TouchableOpacity>
        </ScrollView>
    )
}
