import React, {createContext, useState, useEffect, ReactNode} from 'react'
import {onAuthStateChanged, User} from 'firebase/auth'
import {auth} from '@/services/firebaseConfig'
import {loginUser, logoutUser, createGuest, loginGuest, GUEST_DOMAIN} from '@/services/authService'
import {showToast} from '@/utils/notifications'
import {friendlyError} from '@/utils/errors'
import AsyncStorage from '@react-native-async-storage/async-storage'
import {useLoader} from '@/hooks/useLoader'
import {getProfile} from '@/services/userService'
import {UserProfile} from '@/types/user'

interface AuthContextType {
    user: User | null
    loading: boolean
    isGuest: boolean
    profile: UserProfile | null
    refreshProfile: () => Promise<void>
    login: (email: string, password: string) => Promise<void>
    logout: () => Promise<void>
    startGuest: () => Promise<string>
    guestLogin: (code: string) => Promise<void>
}

export const AuthContext = createContext<AuthContextType>({
    user: null,
    loading: false,
    isGuest: false,
    profile: null,
    refreshProfile: async () => {
    },
    login: async () => {
    },
    logout: async () => {
    },
    startGuest: async () => '',
    guestLogin: async () => {
    }
})

export const AuthProvider = ({children}: { children: ReactNode }) => {
    const {showLoader, hideLoader, isLoading} = useLoader()
    const [user, setUser] = useState<User | null>(null)
    const [profile, setProfile] = useState<UserProfile | null>(null)

    useEffect(() => {
        showLoader()
        const unsubscribe = onAuthStateChanged(auth, usr => {
            setUser(usr)
            hideLoader()
        })
        return () => unsubscribe()
    }, [])


    const refreshProfile = async () => {
        if (user) setProfile(await getProfile(user.uid).catch(() => null))
    }
    useEffect(() => {
        if (!user) {
            setProfile(null);
            return
        }
        getProfile(user.uid).catch(() => null).then(p => setProfile(p))
    }, [user])

    const isGuest = !!user?.email?.endsWith(GUEST_DOMAIN)

    const login = async (email: string, password: string) => {
        try {
            showLoader()
            await loginUser(email, password)
            showToast('success', 'Login Successful')
        } catch (err: any) {
            showToast('error', 'Login Failed', friendlyError(err))
            throw err
        } finally {
            hideLoader()
        }
    }

    const startGuest = async () => {
        try {
            showLoader();
            return await createGuest()
        } finally {
            hideLoader()
        }
    }
    const guestLogin = async (code: string) => {
        try {
            showLoader();
            await loginGuest(code)
        } finally {
            hideLoader()
        }
    }

    const logout = async () => {
        try {
            showLoader()
            await logoutUser()
            await AsyncStorage.removeItem('guestCode')
            showToast('success', 'Logged out successfully')
        } catch (err: any) {
            showToast('error', 'Logout Failed', err.message)
            throw err
        } finally {
            hideLoader()
        }
    }

    return (
        <AuthContext.Provider
            value={{user, loading: isLoading, isGuest, profile, refreshProfile, login, logout, startGuest, guestLogin}}>
            {children}
        </AuthContext.Provider>
    )
}
