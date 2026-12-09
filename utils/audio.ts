import {createAudioPlayer, AudioPlayer} from 'expo-audio'

export type Sfx = 'beep' | 'go' | 'tick' | 'near' | 'level' | 'crash' | 'click' | 'coin'
const SRC = {
    beep: require('../assets/sounds/beep.wav'),
    go: require('../assets/sounds/go.wav'),
    tick: require('../assets/sounds/tick.wav'),
    near: require('../assets/sounds/near.wav'),
    level: require('../assets/sounds/level.wav'),
    crash: require('../assets/sounds/crash.wav'),
    click: require('../assets/sounds/click.wav'),
    coin: require('../assets/sounds/coin.wav'),
    music: require('../assets/sounds/music.wav'),
    engine: require('../assets/sounds/engine.wav')
}
const cache: Partial<Record<keyof typeof SRC, AudioPlayer>> = {}
const get = (k: keyof typeof SRC) => (cache[k] ??= createAudioPlayer(SRC[k]))
let soundOn = true, musicOn = true

export const preloadAudio = () => {
    for (const k of Object.keys(SRC) as (keyof typeof SRC)[]) try {
        get(k)
    } catch {
    }
}

export const stopMusic = () => {
    try {
        cache.music?.pause()
    } catch {
    }
}
export const stopEngine = () => {
    try {
        cache.engine?.pause()
    } catch {
    }
}
export const configureAudio = (sound: boolean, music: boolean) => {
    soundOn = sound;
    musicOn = music;
    if (!sound) stopEngine();
    if (!music) stopMusic()
}

export const play = (name: Sfx) => {
    if (!soundOn) return;
    try {
        const p = get(name);
        p.seekTo(0)?.catch(() => {
        });
        p.play()
    } catch {
    }
}
export const startMusic = () => {
    if (!musicOn) return;
    try {
        const p = get('music');
        p.loop = true;
        p.volume = 0.35;
        p.play()
    } catch {
    }
}
export const startEngine = () => {
    if (!soundOn) return
    try {
        const p = get('engine');
        p.loop = true;
        p.volume = 0.22;
        p.shouldCorrectPitch = false;
        p.play()
    } catch {
    }
}
export const setEngineRate = (rate: number) => {
    try {
        cache.engine?.setPlaybackRate(rate)
    } catch {
    }
}
