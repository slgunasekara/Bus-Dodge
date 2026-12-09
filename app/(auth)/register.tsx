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
import {useLoader} from '@/hooks/useLoader'
import {registerUser} from '@/services/authService'
import {showToast} from '@/utils/notifications'
import {friendlyError} from '@/utils/errors'
import FormInput from '@/components/FormInput'
import GameButton from '@/components/ui/GameButton'
import PasswordInput from '@/components/PasswordInput'
import {isEmail} from '@/utils/validation'

// 0 = too short, 1 = weak, 2 = okay, 3 = strong
const strength = (p: string) => {
    if (p.length < 6) return 0
    const kinds = [/[a-z]/, /[A-Z]/, /\d/, /[^A-Za-z0-9]/].filter(r => r.test(p)).length
    return p.length >= 10 && kinds >= 3 ? 3 : kinds >= 2 ? 2 : 1
}
const LABELS = ['Use 6+ characters', 'Weak', 'Okay', 'Strong']
const COLORS = ['#9AA3B5', '#FF5C5C', '#FFC933', '#4F9D3A']

export default function Register() {
    const router = useRouter();
    const {showLoader, hideLoader, isLoading} = useLoader();
    const {top, bottom} = useSafeAreaInsets()
    const emailRef = useRef<TextInputRef>(null);
    const passRef = useRef<TextInputRef>(null);
    const confirmRef = useRef<TextInputRef>(null)
    const [name, setName] = useState('');
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('');
    const [confirm, setConfirm] = useState('')
    const [emailTouched, setEmailTouched] = useState(false);
    const [submitted, setSubmitted] = useState(false)

    const s = strength(password)
    const nameError = submitted && !name.trim() ? 'Enter your name' : undefined
    const emailError = (emailTouched || submitted) && !isEmail(email) ? 'Enter a valid email, like name@mail.com' : undefined
    const passError = submitted && password.length < 6 ? 'Password needs at least 6 characters' : undefined
    const confirmError = (submitted || confirm) && confirm !== password ? 'Passwords do not match' : undefined

    const handleRegister = async () => {
        setSubmitted(true)
        if (!name.trim() || !isEmail(email) || password.length < 6 || confirm !== password) return
        showLoader()
        try {
            await registerUser(name.trim(), email.trim(), password)
            showToast('success', 'Welcome aboard!', 'Account created')
            router.replace('/')
        } catch (err) {
            showToast('error', 'Register Error', friendlyError(err))
        } finally {
            hideLoader()
        }
    }

    return (
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} className='flex-1'>
            <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
                <ScrollView contentContainerStyle={{
                    flexGrow: 1,
                    justifyContent: 'center',
                    padding: 24,
                    paddingTop: top + 20,
                    paddingBottom: bottom + 24
                }} keyboardShouldPersistTaps='handled'>
                    <Text className='text-4xl font-display text-[#FFC933] mb-1'>Create account</Text>
                    <Text className='text-[#9AA3B5] mb-8'>Join the road and climb the leaderboard.</Text>
                    <FormInput label='Full name' placeholder='Your name' value={name} onChangeText={setName}
                               maxLength={30} error={nameError} returnKeyType='next'
                               onSubmitEditing={() => emailRef.current?.focus()}/>
                    <FormInput ref={emailRef} label='Email' placeholder='name@mail.com' value={email}
                               onChangeText={setEmail} onBlur={() => setEmailTouched(true)} error={emailError}
                               autoCapitalize='none' autoCorrect={false} keyboardType='email-address'
                               returnKeyType='next' onSubmitEditing={() => passRef.current?.focus()}/>
                    <PasswordInput ref={passRef} label='Password' placeholder='At least 6 characters' value={password}
                                   onChangeText={setPassword} error={passError}
                                   returnKeyType='next' onSubmitEditing={() => confirmRef.current?.focus()}/>
                    <View className='-mt-2 mb-4'>
                        <View className='flex-row gap-1'>{[1, 2, 3].map(i => <View key={i}
                                                                                   className='h-1.5 flex-1 rounded-full'
                                                                                   style={{backgroundColor: s >= i ? COLORS[s] : '#2A3350'}}/>)}</View>
                        <Text className='mt-1 text-sm' style={{color: COLORS[s]}}>{LABELS[s]}</Text>
                    </View>
                    <PasswordInput ref={confirmRef} label='Confirm password' placeholder='Type it again' value={confirm}
                                   onChangeText={setConfirm} error={confirmError}
                                   returnKeyType='done' onSubmitEditing={handleRegister}/>
                    <GameButton label='Register' size='lg' onPress={handleRegister} loading={isLoading}/>
                    <View className='flex-row justify-center items-center mt-4'>
                        <Text className='text-[#9AA3B5]'>Already have an account? </Text>
                        <TouchableOpacity onPress={() => router.replace('/(auth)/login')}
                                          className='h-11 justify-center'><Text
                            className='text-[#FFC933] font-semi'>Login</Text></TouchableOpacity>
                    </View>
                </ScrollView>
            </TouchableWithoutFeedback>
        </KeyboardAvoidingView>
    )
}
