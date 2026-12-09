import React, {createContext, useCallback, useEffect, useMemo, useState, ReactNode} from 'react'
import AsyncStorage from '@react-native-async-storage/async-storage'
import {SkinId} from '@/constants/palette'
import {configureAudio} from '@/utils/audio'

export interface Settings {
    sound: boolean;
    music: boolean;
    vibration: boolean;
    skin: SkinId;
    onboardingSeen: boolean
}

const defaults: Settings = {sound: true, music: true, vibration: true, skin: 'yellow', onboardingSeen: false}

interface Ctx extends Settings {
    ready: boolean;
    update: (patch: Partial<Settings>) => void
}

export const SettingsContext = createContext<Ctx>({
    ...defaults, ready: false, update: () => {
    }
})

export const SettingsProvider = ({children}: { children: ReactNode }) => {
    const [settings, setSettings] = useState<Settings>(defaults)
    const [ready, setReady] = useState(false)

    useEffect(() => {
        AsyncStorage.getItem('settings').then(v => {
            if (v) setSettings({...defaults, ...JSON.parse(v)})
        }).catch(() => {
        }).finally(() => setReady(true))   // a broken saved value must never block the app
    }, [])

    useEffect(() => {
        configureAudio(settings.sound, settings.music)
    }, [settings.sound, settings.music])

    const update = useCallback((patch: Partial<Settings>) => {
        setSettings(prev => {
            const next = {...prev, ...patch};
            AsyncStorage.setItem('settings', JSON.stringify(next));
            return next
        })
    }, [])

    const value = useMemo(() => ({...settings, ready, update}), [settings, ready, update])
    return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>
}
