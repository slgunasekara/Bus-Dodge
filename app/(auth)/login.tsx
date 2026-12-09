import {useRef, useState} from 'react'
import type {TextInputRef} from '@/types/ui'
import {
    View,
    Text,
    TouchableOpacity,
    TouchableWithoutFeedback,
    Keyboard,
    KeyboardAvoidingView,
    Platform,
    ScrollView
} from 'react-native'
import {useRouter} from 'expo-router'
import {useSafeAreaInsets} from 'react-native-safe-area-context'
import {useAuth} from '@/hooks/useAuth'
import {useSettings} from '@/hooks/useSettings'
import {showToast} from '@/utils/notifications'
import {friendlyError} from '@/utils/errors'
import {resetPassword} from '@/services/authService'
import {Bus} from '@/components/game/Vehicles'
import FormInput from '@/components/FormInput'
import GameButton from '@/components/ui/GameButton'
import RoadBackdrop from '@/components/game/RoadBackdrop'
import PasswordInput from '@/components/PasswordInput'
import {skinColor} from '@/constants/palette'
import {isEmail} from '@/utils/validation'


export default function Login() {
    const router = useRouter();
    const {login, loading, startGuest, guestLogin} = useAuth();
    const {skin} = useSettings();
    const {top, bottom} = useSafeAreaInsets()
    const passwordRef = useRef<TextInputRef>(null)
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('')
    const [emailTouched, setEmailTouched] = useState(false);
    const [submitted, setSubmitted] = useState(false)

    const [guestOpen, setGuestOpen] = useState(false);
    const [guestCode, setGuestCode] = useState('')

    const handleGuest = async () => {
        try {
            const code = await startGuest();
            router.replace(`/guest-code?code=${code}`)
        } catch (e) {
            showToast('error', 'Could not start guest', friendlyError(e))
        }
    }
    const handleGuestCode = async () => {
        try {
            await guestLogin(guestCode);
            router.replace('/')
        } catch (e) {
            showToast('error', 'Guest login failed', friendlyError(e))
        }
    }

    const emailError = (emailTouched || submitted) && !isEmail(email) ? 'Enter a valid email, like name@mail.com' : undefined
    const passwordError = submitted && !password ? 'Enter your password' : undefined

    const handleLogin = async () => {
        setSubmitted(true)
        if (!isEmail(email) || !password) return
        try {
            await login(email.trim(), password);
            router.replace('/')
        } catch {
        }
    }
    const handleForgot = async () => {
        setEmailTouched(true)
        if (!isEmail(email)) return showToast('info', 'Type your email first', 'We will send the reset link there')
        try {
            await resetPassword(email.trim());
            showToast('success', 'Reset link sent', 'Check your inbox (and spam folder)')
        } catch (e) {
            showToast('error', 'Could not send', friendlyError(e))
        }
    }

    return (
        <View className='flex-1'>
            <RoadBackdrop dim={0.8}/>
            <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} className='flex-1'>
                <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
                    <ScrollView contentContainerStyle={{
                        flexGrow: 1,
                        justifyContent: 'center',
                        padding: 24,
                        paddingTop: top + 20,
                        paddingBottom: bottom + 24
                    }} keyboardShouldPersistTaps='handled'>
                        <View className='items-center mb-8'>
                            <Bus w={70} h={160} color={skinColor(skin)}/>
                            <Text className='mt-4 text-5xl font-display text-[#FFC933]' style={{
                                textShadowColor: '#000',
                                textShadowRadius: 8,
                                textShadowOffset: {width: 0, height: 3}
                            }}>BUS DODGE</Text>
                            <Text className='mt-1 text-[#9AA3B5]'>Weave through traffic. Go the distance.</Text>
                        </View>
                        <FormInput label='Email' placeholder='name@mail.com' value={email} onChangeText={setEmail}
                                   onBlur={() => setEmailTouched(true)} error={emailError}
                                   autoCapitalize='none' autoCorrect={false} keyboardType='email-address'
                                   returnKeyType='next' onSubmitEditing={() => passwordRef.current?.focus()}/>
                        <PasswordInput ref={passwordRef} label='Password' placeholder='Your password' value={password}
                                       onChangeText={setPassword} error={passwordError}
                                       returnKeyType='done' onSubmitEditing={handleLogin}/>
                        <TouchableOpacity onPress={handleForgot} className='self-end h-11 justify-center'
                                          accessibilityRole='button'><Text className='text-[#FFC933]'>Forgot
                            password?</Text></TouchableOpacity>
                        <GameButton label='Login' size='lg' onPress={handleLogin} loading={loading}
                                    style={{marginTop: 4}}/>
                        <View className='my-4 flex-row items-center'><View className='h-px flex-1 bg-[#2A3350]'/><Text
                            className='mx-3 text-[#9AA3B5]'>or</Text><View className='h-px flex-1 bg-[#2A3350]'/></View>
                        <GameButton label='Play as Guest' variant='ghost' onPress={handleGuest} disabled={loading}/>
                        <TouchableOpacity onPress={() => setGuestOpen(!guestOpen)} accessibilityRole='button'
                                          className='h-11 items-center justify-center'>
                            <Text className='text-[#9AA3B5]'>I have a guest code</Text>
                        </TouchableOpacity>
                        {guestOpen && (
                            <View>
                                <FormInput label='Guest code' placeholder='XXXX-XXXX-XXXX' value={guestCode}
                                           onChangeText={setGuestCode} autoCapitalize='characters' autoCorrect={false}
                                           returnKeyType='done' onSubmitEditing={handleGuestCode}/>
                                <TouchableOpacity onPress={handleGuestCode} disabled={loading}
                                                  accessibilityRole='button'
                                                  className='items-center rounded-2xl bg-[#2A3350] py-4'>
                                    <Text className='text-lg font-display text-[#F4F6FA]'>Continue as this guest</Text>
                                </TouchableOpacity>
                            </View>)}
                        <View className='flex-row justify-center items-center mt-2'>
                            <Text className='text-[#9AA3B5]'>New driver? </Text>
                            <TouchableOpacity onPress={() => router.replace('/(auth)/register')}
                                              className='h-11 justify-center'><Text
                                className='text-[#FFC933] font-semi'>Register</Text></TouchableOpacity>
                        </View>
                    </ScrollView>
                </TouchableWithoutFeedback>
            </KeyboardAvoidingView>
        </View>
    )
}
