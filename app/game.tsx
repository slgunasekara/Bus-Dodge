import {useCallback, useEffect, useMemo, useRef, useState} from 'react'
import RequireAuth from '@/components/RequireAuth'
import {AppState, BackHandler, Pressable, Text, View, useWindowDimensions} from 'react-native'
import Animated, {
    Easing,
    FadeInDown,
    FadeOut,
    ZoomIn,
    useAnimatedStyle,
    useFrameCallback,
    useSharedValue,
    withTiming
} from 'react-native-reanimated'
import {scheduleOnRN} from 'react-native-worklets'
import {haptic} from '@/utils/haptics'
import {router} from 'expo-router'
import {useSafeAreaInsets} from 'react-native-safe-area-context'
import {MaterialIcons as MaterialIcon} from '@expo/vector-icons'
import {Scenery} from '@/components/game/Scenery'
import {CrashFx} from '@/components/game/CrashFx'
import Objects, {ObjectsHandle} from '@/components/game/Objects'
import Confetti from '@/components/game/Confetti'
import {roadWidth} from '@/components/game/RoadBackdrop'
import {PausePanel, GameOverPanel} from '@/components/game/Panels'
import {useScores} from '@/hooks/useScores'
import {useSettings} from '@/hooks/useSettings'
import {play, preloadAudio, setEngineRate, startEngine, startMusic, stopEngine, stopMusic} from '@/utils/audio'
import {C, skinColor} from '@/constants/palette'


const SLOT_LOOKS = [{bus: true, c: '#E5484D'}, {bus: false, c: '#3B82F6'}, {bus: false, c: '#F5F5F5'}, {
    bus: true,
    c: '#2F9E6F'
}, {bus: false, c: '#F59E0B'}, {bus: false, c: '#8B5CF6'}]
const COIN_SLOTS = 8
type Ob = { on: boolean; x: number; y: number; p: boolean }
type Pt = { on: boolean; x: number; y: number }
type PopT = { id: number; x: number; y: number; text: string; color: string }
const LEVEL_METRES = 500

export default function GameScreen() {
    const [run, setRun] = useState(0)
    return <RequireAuth><Game key={run} onRestart={() => setRun((r) => r + 1)}/></RequireAuth>
}

function Game({onRestart}: { onRestart: () => void }) {
    'use no memo'
    const {width: W, height: winH} = useWindowDimensions();
    const [viewH, setViewH] = useState(0);
    const H = viewH || winH;
    const {top} = useSafeAreaInsets()
    const {bestScore, createScore} = useScores();
    const {vibration, skin} = useSettings()
    const roadW = roadWidth(W), laneW = roadW / 3, roadL = (W - roadW) / 2
    const busW = laneW * 0.62, busH = busW * 2.2, busY = H * 0.8, coinS = laneW * 0.42
    const laneX = (l: number) => {
        'worklet';
        return roadL + laneW * l + laneW / 2
    }
    const sizes = SLOT_LOOKS.map((l) => {
        const w = laneW * (l.bus ? 0.68 : 0.56);
        return {w, h: w * (l.bus ? 2.3 : 1.9)}
    })

    const lane = useSharedValue(1)
    const objects = useRef<ObjectsHandle>(null)
    const busX = useSharedValue(laneX(1))
    const scroll = useSharedValue(0), dist = useSharedValue(0), speed = useSharedValue(300), lv = useSharedValue(1)
    const crash = useSharedValue(0), slowmo = useSharedValue(0), over = useSharedValue(false),
        paused = useSharedValue(true)   // starts paused: the countdown runs first
    const spawnIn = useSharedValue(1), coinIn = useSharedValue(3), tick = useSharedValue(0)
    const idle = useSharedValue(true)
    const combo = useSharedValue(0), sinceNear = useSharedValue(99)
    const obs = useSharedValue<Ob[]>(SLOT_LOOKS.map(() => ({on: false, x: 0, y: -999, p: false})))
    const coinPts = useSharedValue<Pt[]>(Array.from({length: COIN_SLOTS}, () => ({on: false, x: 0, y: -999})))

    const [startBest] = useState(bestScore)                 // best score BEFORE this run (to detect a new record)
    const [score, setScore] = useState(0), [final, setFinal] = useState<number | null>(null)
    const [count, setCount] = useState<number | null>(3)   // 3,2,1,0(=GO) then null (running)
    const [pause, setPause] = useState(false), [crashed, setCrashed] = useState(false), [save, setSave] = useState<'saving' | 'saved' | 'error' | 'offline'>('saving')
    const [hint, setHint] = useState(true), [level, setLevel] = useState(1), [kmh, setKmh] = useState(60)
    const [closeCalls, setCloseCalls] = useState(0), [coins, setCoins] = useState(0), coinsRef = useRef(0)
    const [banner, setBanner] = useState<string | null>(null), [toast, setToast] = useState<{
        id: number;
        text: string
    } | null>(null), [pops, setPops] = useState<PopT[]>([])

    const buzz = (type: Parameters<typeof haptic>[0]) => {
        if (vibration) haptic(type)
    }
    const [ready, setReady] = useState(false)
    useEffect(() => {
        preloadAudio();
        const t = setTimeout(() => setReady(true), 500);
        return () => clearTimeout(t)
    }, [])

    // ---- 3-2-1-GO countdown (at start and after Resume) ----
    useEffect(() => {
        if (!ready || count === null) return
        idle.set(true)
        play(count > 0 ? 'beep' : 'go')
        const t = setTimeout(() => {
            if (count > 0) setCount(count - 1)
            else {
                idle.set(false);
                paused.set(false);
                setCount(null)
            }
        }, count > 0 ? 850 : 600)
        return () => clearTimeout(t)
    }, [count, ready])
    useEffect(() => {
        if (count !== null) return;
        const t = setTimeout(() => setHint(false), 2500);
        return () => clearTimeout(t)
    }, [count])


    useEffect(() => {
        if (count === null && !pause && !crashed) {
            startMusic();
            startEngine()
        } else {
            stopEngine();
            if (pause || crashed) stopMusic()
        }
    }, [count, pause, crashed])
    useEffect(() => () => {
        stopMusic();
        stopEngine()
    }, [])


    const timers = useRef(new Set<ReturnType<typeof setTimeout>>())
    const later = (fn: () => void, ms: number) => {
        const t = setTimeout(() => {
            timers.current.delete(t);
            fn()
        }, ms);
        timers.current.add(t)
    }
    useEffect(() => {
        const all = timers.current;
        return () => all.forEach(clearTimeout)
    }, [])
    const onCrash = (m: number) => {
        setCrashed(true);
        buzz('crash');
        play('crash')
        setScore(m);
        sendScore(m);
        later(() => setFinal(m), 1100)
    }
    const onTick = (m: number, v: number) => {
        setScore(m);
        setKmh(v);
        setEngineRate(0.75 + (v - 60) / 160)
    }   // faster bus = higher engine pitch
    const onNearMiss = (c: number, bonus: number) => {
        setCloseCalls((n) => n + 1);
        play('near');
        buzz('near')
        const id = Date.now()
        setToast({id, text: c > 1 ? `COMBO x${c} · +${bonus} m` : `Close call! +${bonus} m`});
        later(() => setToast((t) => (t?.id === id ? null : t)), 1000)
    }
    const burst = useRef<{ id: number; n: number; last: number; timer?: ReturnType<typeof setTimeout> }>({
        id: 0,
        n: 0,
        last: 0
    })
    const onCoin = () => {
        coinsRef.current += 1;
        setCoins(coinsRef.current);
        play('coin');
        buzz('tap')
        const b = burst.current, now = Date.now(), drop = (id: number) => setPops((p) => p.filter((q) => q.id !== id))
        if (b.id && now - b.last < 600) {                   // coins picked up in a row: one popup counting up (+1, +2, +3 ...)
            b.n += 1;
            b.last = now;
            clearTimeout(b.timer)
            setPops((p) => p.map((q) => (q.id === b.id ? {...q, text: `+${b.n}`} : q)));
            b.timer = setTimeout(() => drop(b.id), 900)
        } else {
            const id = now + Math.random();
            b.id = id;
            b.n = 1;
            b.last = now
            setPops((p) => [...p.slice(-2), {
                id,
                x: laneX(lane.get()),
                y: busY - busH * 1.15,
                text: '+1',
                color: '#FFC933'
            }]);
            b.timer = setTimeout(() => drop(id), 900)
        }
    }
    const onLevelUp = (l: number) => {
        setLevel(l);
        play('level');
        setBanner(`Level ${l} · Speed up!`);
        later(() => setBanner(null), 1800)
    }

    const sendScore = (m: number) => {
        setSave('saving');
        later(() => setSave((v) => (v === 'saving' ? 'offline' : v)), 8000);
        createScore(m, coinsRef.current).then(() => setSave('saved')).catch(() => setSave('error'))
    }
    useEffect(() => {   // leaving the app pauses the game; Resume starts a new countdown
        const s = AppState.addEventListener('change', (st) => {
            if (st !== 'active' && !over.get()) {
                paused.set(true);
                idle.set(false);
                setCount(null);
                setPause(true)
            }
        })
        return () => s.remove()
    }, [paused, over, idle])

    // The game loop must not be re-registered on every re-render, so it calls these stable functions.
    const events = useRef({onCrash, onTick, onNearMiss, onCoin, onLevelUp})
    useEffect(() => {
        events.current = {onCrash, onTick, onNearMiss, onCoin, onLevelUp}
    })
    const jsCrash = useCallback((m: number) => events.current.onCrash(m), [])
    const jsTick = useCallback((m: number, v: number) => events.current.onTick(m, v), [])
    const jsNear = useCallback((c: number, b: number) => events.current.onNearMiss(c, b), [])
    const jsCoin = useCallback(() => events.current.onCoin(), [])
    const jsLevel = useCallback((l: number) => events.current.onLevelUp(l), [])

    const jsDraw = useCallback((o: Ob[], c: Pt[], x: number) => objects.current?.draw(o, c, x), [])


    const frame = useCallback((f: { timeSincePreviousFrame: number | null }) => {
        'worklet'
        const gap = f.timeSincePreviousFrame ?? 16
        const dt = gap > 100 ? 1 / 60 : Math.min(gap / 1000, 0.034)
        if (over.value) {
            if (slowmo.value > 0.02) {
                slowmo.value -= slowmo.value * Math.min(1, dt * 2.5)
                const a = obs.value.map((o) => ({...o}));
                for (const o of a) if (o.on) o.y += speed.value * 0.6 * slowmo.value * dt
                obs.value = a;
                scroll.value += speed.value * slowmo.value * dt
            }
            return
        }
        if (paused.value) {
            if (idle.value) scroll.value += 150 * dt;
            return
        }

        const m = dist.value / 30
        const lvl = Math.floor(m / LEVEL_METRES) + 1
        if (lvl !== lv.value) {
            lv.value = lvl;
            scheduleOnRN(jsLevel, lvl)
        }
        const target = Math.min(300 + (lvl - 1) * 60, 780)      // each level = faster road
        speed.value += (target - speed.value) * Math.min(1, dt * 2)
        scroll.value += speed.value * dt;
        dist.value += speed.value * dt
        sinceNear.value += dt

        const a = obs.value.map((o) => ({...o}))
        for (const o of a) if (o.on) {
            o.y += speed.value * 0.6 * dt;
            if (o.y > H + 200) o.on = false
        }


        for (const o of a) {
            if (o.on && !o.p && o.y > busY) {
                o.p = true
                if (Math.abs(o.x - busX.value) < laneW * 0.78) {
                    const c = sinceNear.value < 4 ? combo.value + 1 : 1
                    combo.value = c;
                    sinceNear.value = 0
                    const bonus = 5 * Math.min(c, 5);
                    dist.value += bonus * 30
                    scheduleOnRN(jsNear, c, bonus)
                }
            }
        }

        spawnIn.value -= dt
        if (spawnIn.value <= 0) {
            const l = Math.floor(Math.random() * 3), slot = Math.floor(Math.random() * a.length)
            const room = busH * 1.4 + speed.value * 0.6 * 0.3
            let crowded = false
            for (let i = 0; i < a.length; i++) if (a[i].on && a[i].y - sizes[i].h / 2 < room) crowded = true
            for (const c of coinPts.value) if (c.on && c.y < 0 && Math.abs(c.x - laneX(l)) < laneW * 0.5) crowded = true
            if (!a[slot].on && !crowded) {
                a[slot] = {on: true, x: laneX(l), y: -sizes[slot].h / 2, p: false}
                spawnIn.value = Math.max(0.5, 1.4 - (lvl - 1) * 0.12) + Math.random() * 0.4
            }
        }

        // coins
        const cs = coinPts.value.map((c) => ({...c}))
        for (const c of cs) if (c.on) {
            c.y += speed.value * dt;
            if (c.y > H + 60) c.on = false
        }
        coinIn.value -= dt
        if (coinIn.value <= 0) {
            const l = Math.floor(Math.random() * 3);
            let clear = true
            for (let i = 0; i < a.length; i++) if (a[i].on && a[i].y < H * 0.55 && Math.abs(a[i].x - laneX(l)) < laneW * 0.5) clear = false
            if (clear) {
                let placed = 0
                for (let i = 0; i < cs.length && placed < 4; i++) if (!cs[i].on) {
                    cs[i] = {on: true, x: laneX(l), y: -30 - placed * 70};
                    placed++
                }
                coinIn.value = 4 + Math.random() * 4
            } else coinIn.value = 0.4
        }
        const bx0 = busX.value
        for (let i = 0; i < cs.length; i++) {
            if (cs[i].on && Math.abs(cs[i].x - bx0) < laneW * 0.42 && Math.abs(cs[i].y - busY) < busH * 0.46) {
                cs[i].on = false;
                scheduleOnRN(jsCoin)
            }
        }
        coinPts.value = cs


        const bx = busX.value
        for (let i = 0; i < a.length; i++) {
            if (!a[i].on) continue
            const hw = (busW + sizes[i].w) * 0.45, hh = (busH * 0.96 + sizes[i].h * 0.95) / 2
            if (Math.abs(a[i].x - bx) < hw && Math.abs(a[i].y - busY) < hh) {
                over.set(true);
                slowmo.set(0);
                crash.set(withTiming(1, {duration: 900}));
                scheduleOnRN(jsCrash, Math.floor(m));
                break
            }
        }
        obs.value = a
        scheduleOnRN(jsDraw, a, cs, busX.value)
        tick.value += dt
        if (tick.value > 0.25) {
            tick.value = 0;
            scheduleOnRN(jsTick, Math.floor(m), Math.round(speed.value * 0.2))
        }
    }, [W, H])
    useFrameCallback(frame)

    const move = (dir: -1 | 1) => {
        if (over.get() || paused.get()) return
        const n = Math.min(2, Math.max(0, lane.get() + dir));
        if (n === lane.get()) return
        lane.set(n);
        setHint(false);
        play('tick');
        buzz('tap')
        busX.set(withTiming(laneX(n), {duration: 160}))
    }
    const doPause = () => {
        if (count !== null || over.get()) return;
        paused.set(true);
        setPause(true)
    }
    const doResume = () => {
        setPause(false);
        setCount(3)
    }

    useEffect(() => {
        const sub = BackHandler.addEventListener('hardwareBackPress', () => {
            if (final !== null || crashed || pause) return false
            if (count !== null) return true
            doPause();
            return true
        })
        return () => sub.remove()
    }, [final, crashed, pause, count])

    const shake = useAnimatedStyle(() => {
        const a = crash.value > 0 ? 1 - crash.value : 0;
        return {transform: [{translateX: Math.sin(crash.value * 80) * 14 * a}, {translateY: Math.cos(crash.value * 60) * 10 * a}]}
    })
    const skid = useAnimatedStyle(() => ({
        opacity: crash.value * 0.55,
        transform: [{translateX: busX.value - busW / 2}]
    }))
    const flash = useAnimatedStyle(() => ({opacity: crash.value > 0 && crash.value < 0.4 ? 0.6 : 0}))
    const mine = Math.max(bestScore, score)
    const isBest = final !== null && final > startBest && final > 0
    const fill = {position: 'absolute', top: 0, left: 0, right: 0, bottom: 0} as const


    const world = useMemo(() => (
        <>
            <Scenery scroll={scroll} W={W} H={H} roadL={roadL} roadW={roadW}/>
            {/* skid marks left behind by the crashing bus */}
            <Animated.View pointerEvents="none" style={[{
                position: 'absolute',
                left: 0,
                top: busY + busH * 0.1,
                width: busW,
                height: 120
            }, skid]}>
                <View style={{
                    position: 'absolute',
                    left: busW * 0.15,
                    width: 5,
                    height: 120,
                    borderRadius: 3,
                    backgroundColor: '#0B0B0D',
                    transform: [{rotate: '-6deg'}]
                }}/>
                <View style={{
                    position: 'absolute',
                    right: busW * 0.15,
                    width: 5,
                    height: 120,
                    borderRadius: 3,
                    backgroundColor: '#0B0B0D',
                    transform: [{rotate: '-6deg'}]
                }}/>
            </Animated.View>
            {crashed && <CrashFx crash={crash} x={busX} y={busY}/>}
        </>
    ), [W, H, skin, crashed])

    return (
        <View style={{flex: 1, backgroundColor: C.green}} onLayout={(e) => setViewH(e.nativeEvent.layout.height)}>
            <Animated.View style={[{flex: 1}, shake]}>
                {world}
                {pops.map((p) => <Pop key={p.id + p.text} {...p} />)}
            </Animated.View>
            <Objects ref={objects} sizes={sizes} coinSize={coinS} startX={laneX(1)} busY={busY} busW={busW} busH={busH}
                     color={skinColor(skin)} crashed={crashed}/>
            <Animated.View pointerEvents="none" style={[{...fill, backgroundColor: '#fff'}, flash]}/>

            {/* tap zones: left half = lane left, right half = lane right */}
            <View style={{...fill, flexDirection: 'row'}}>
                <Pressable style={{flex: 1}} onPressIn={() => move(-1)} accessibilityLabel="Steer left"/>
                <Pressable style={{flex: 1}} onPressIn={() => move(1)} accessibilityLabel="Steer right"/>
            </View>
            {hint && <View pointerEvents="none" style={{
                position: 'absolute',
                top: H * 0.5,
                left: 0,
                right: 0,
                flexDirection: 'row',
                justifyContent: 'space-between',
                paddingHorizontal: 20
            }}>
                <MaterialIcon name="chevron-left" size={64} color="#fff" style={{opacity: 0.5}}/><MaterialIcon
                name="chevron-right" size={64} color="#fff" style={{opacity: 0.5}}/></View>}

            <View pointerEvents="box-none" style={{position: 'absolute', top: top + 10, left: 16, right: 16}}>
                <View pointerEvents="box-none" style={{flexDirection: 'row', alignItems: 'center'}}>
                    <View
                        className="flex-row items-center rounded-full border border-white/15 bg-[#12161F]/80 px-4 py-2"
                        style={{shadowColor: '#000', shadowOpacity: 0.35, shadowRadius: 8, elevation: 6}}>
                        <MaterialIcon name="route" size={22} color={C.yellow}/><Text
                        className="ml-2 text-3xl font-display text-[#F4F6FA]">{score}<Text
                        className="text-base text-[#9AA3B5]"> m</Text></Text>
                    </View>
                    <View className="ml-2 rounded-full border border-white/15 bg-[#12161F]/80 px-3 py-2"><Text
                        className="text-base font-display text-[#FFC933]">LV {level}</Text></View>
                    <View
                        className="ml-2 flex-row items-center rounded-full border border-white/15 bg-[#12161F]/80 px-3 py-2"><MaterialIcon
                        name="speed" size={16} color="#9AA3B5"/><Text
                        className="ml-1 text-base font-display text-[#F4F6FA]">{kmh}</Text></View>
                    <View style={{flex: 1}}/>
                    <Pressable onPress={doPause} accessibilityRole="button" accessibilityLabel="Pause"
                               className="h-12 w-12 items-center justify-center rounded-full border border-white/15 bg-[#12161F]/80"><MaterialIcon
                        name="pause" size={26} color={C.text}/></Pressable>
                </View>
                <View className="mt-2 flex-row items-center" pointerEvents="none">
                    <View
                        className="mr-2 flex-row items-center rounded-full border border-white/15 bg-[#12161F]/80 px-2 py-0.5"><MaterialIcon
                        name="monetization-on" size={16} color="#FFC933"/><Text
                        className="ml-1 text-sm font-display text-[#F4F6FA]">{coins}</Text></View>
                    <View className="flex-1 overflow-hidden rounded-full border border-white/20 bg-black/45"
                          style={{height: 10}}><View className="h-full rounded-full bg-[#FFC933]"
                                                     style={{width: `${((score % LEVEL_METRES) / LEVEL_METRES) * 100}%`}}/></View>
                    <Text
                        className="ml-3 rounded-full bg-[#12161F]/70 px-2 py-0.5 text-xs font-semi text-[#F4F6FA]">BEST {mine}</Text>
                </View>
            </View>

            {banner && <Animated.View entering={FadeInDown} exiting={FadeOut} pointerEvents="none" style={{
                position: 'absolute',
                top: H * 0.22,
                left: 0,
                right: 0,
                alignItems: 'center'
            }}>
                <View className="flex-row items-center rounded-full bg-[#FFC933] px-6 py-3"
                      style={{shadowColor: '#000', shadowOpacity: 0.4, shadowRadius: 10, elevation: 8}}><MaterialIcon
                    name="bolt" size={26} color="#12161F"/><Text
                    className="ml-2 text-2xl font-display text-[#12161F]">{banner}</Text></View></Animated.View>}
            {toast && <Animated.View key={toast.id} entering={FadeInDown} exiting={FadeOut} pointerEvents="none"
                                     style={{
                                         position: 'absolute',
                                         top: H * 0.32,
                                         left: 0,
                                         right: 0,
                                         alignItems: 'center'
                                     }}>
                <View
                    className="flex-row items-center rounded-full border border-[#FFC933]/40 bg-[#12161F]/90 px-5 py-2"><MaterialIcon
                    name="flash-on" size={20} color="#FFC933"/><Text
                    className="ml-1 text-xl font-display text-[#FFC933]">{toast.text}</Text></View></Animated.View>}
            {ready && count !== null && !pause &&
                <View pointerEvents="none" style={{...fill, alignItems: 'center', justifyContent: 'center'}}>
                    <Text className="mb-4 text-lg font-display tracking-widest text-white" style={{
                        textShadowColor: '#000',
                        textShadowRadius: 6
                    }}>{count === 0 ? 'DRIVE!' : 'GET READY'}</Text>
                    <Animated.View key={count} entering={ZoomIn.duration(260)} style={{
                        width: 160,
                        height: 160,
                        borderRadius: 80,
                        borderWidth: 5,
                        alignItems: 'center',
                        justifyContent: 'center',
                        backgroundColor: 'rgba(18,22,31,0.8)',
                        borderColor: count === 0 ? C.yellow : '#fff'
                    }}>
                        <Text style={{
                            fontFamily: 'Fredoka_700Bold',
                            fontSize: count === 0 ? 54 : 84,
                            color: count === 0 ? C.yellow : '#fff'
                        }}>{count === 0 ? 'GO!' : count}</Text>
                    </Animated.View>
                    {count === 3 && <View className="mt-6 flex-row items-center rounded-full bg-[#12161F]/75 px-5 py-2"><MaterialIcon
                        name="chevron-left" size={24} color={C.yellow}/><Text className="mx-2 text-base text-white">Tap
                        the sides to steer</Text><MaterialIcon name="chevron-right" size={24} color={C.yellow}/></View>}
                </View>}

            {pause && <PausePanel onResume={doResume} onQuit={() => router.back()}/>}
            {final !== null &&
                <GameOverPanel score={final} best={Math.max(startBest, bestScore, final)} isBest={isBest} level={level}
                               closeCalls={closeCalls} coins={coins} save={save} onRetry={() => sendScore(final)}
                               onAgain={onRestart} onHome={() => router.back()}/>}
            {isBest && <Confetti/>}
        </View>
    )
}


function Pop({x, y, text, color}: PopT) {
    const p = useSharedValue(0)
    useEffect(() => {
        p.set(withTiming(1, {duration: 800}))
    }, [p])
    const st = useAnimatedStyle(() => ({
        opacity: 1 - p.value * p.value,
        transform: [{translateY: -60 * p.value}, {scale: 1 + 0.3 * (1 - p.value)}]
    }))
    return <Animated.View pointerEvents="none" style={[{
        position: 'absolute',
        left: x - 40,
        top: y,
        width: 80,
        alignItems: 'center'
    }, st]}><Text style={{
        fontFamily: 'Fredoka_700Bold',
        fontSize: 22,
        color,
        textShadowColor: '#000',
        textShadowRadius: 4
    }}>{text}</Text></Animated.View>
}
