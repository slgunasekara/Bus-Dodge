import React from 'react'
import {LogBox, View} from 'react-native'
import {StatusBar} from 'expo-status-bar'
import {Stack} from 'expo-router'
import {GestureHandlerRootView} from 'react-native-gesture-handler'
import Animated from 'react-native-reanimated'
import {cssInterop} from 'nativewind'
import Toast, {BaseToast} from 'react-native-toast-message'
import {useFonts, Fredoka_500Medium, Fredoka_700Bold} from '@expo-google-fonts/fredoka'
import '../globals.css'
import {AuthProvider} from '@/context/AuthContext'
import {LoaderProvider} from '@/context/LoaderContext'
import {ScoresProvider} from '@/context/ScoresContext'
import {SettingsProvider} from '@/context/SettingsContext'


cssInterop(Animated.View, {className: 'style'})
cssInterop(Animated.Text, {className: 'style'})


LogBox.ignoreLogs(['Could not reach Cloud Firestore backend'])


const toast = (color: string) => function ToastView(props: any) {
    return (
        <BaseToast {...props}
                   style={{borderLeftColor: color, borderLeftWidth: 6, backgroundColor: '#1B2130', borderRadius: 14}}
                   contentContainerStyle={{paddingHorizontal: 14}}
                   text1Style={{color: '#F4F6FA', fontSize: 15, fontFamily: 'Fredoka_700Bold'}}
                   text2Style={{color: '#9AA3B5', fontSize: 13}}/>
    )
}
const toastConfig = {success: toast('#4F9D3A'), error: toast('#E5484D'), info: toast('#3B82F6')}

export default function RootLayout() {
    const [fontsLoaded] = useFonts({Fredoka_500Medium, Fredoka_700Bold})
    if (!fontsLoaded) return <View style={{flex: 1, backgroundColor: '#12161F'}}/>
    return (
        <GestureHandlerRootView style={{flex: 1}}>
            <LoaderProvider>
                <SettingsProvider>
                    <AuthProvider>
                        <ScoresProvider>
                            <View className='flex-1 bg-[#12161F]'>
                                <StatusBar style='light'/>
                                <Stack screenOptions={{
                                    headerShown: false,
                                    animation: 'fade',
                                    contentStyle: {backgroundColor: '#12161F'}
                                }}>
                                    <Stack.Screen name='game' options={{gestureEnabled: false, animation: 'fade'}}/>
                                    <Stack.Screen name='onboarding'
                                                  options={{gestureEnabled: false, animation: 'fade'}}/>
                                    <Stack.Screen name='settings' options={{animation: 'slide_from_right'}}/>
                                </Stack>
                            </View>
                            <Toast config={toastConfig}/>
                        </ScoresProvider>
                    </AuthProvider>
                </SettingsProvider>
            </LoaderProvider>
        </GestureHandlerRootView>
    )
}
