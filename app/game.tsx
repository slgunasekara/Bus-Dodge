import { useEffect, useRef, useState } from 'react'
import RequireAuth from '@/components/RequireAuth'
import { AppState, BackHandler, Pressable, Text, View, useWindowDimensions } from 'react-native'
import Animated, { Easing, FadeInDown, FadeOut, ZoomIn, useAnimatedStyle, useFrameCallback, useSharedValue, withTiming } from 'react-native-reanimated'
import { scheduleOnRN } from 'react-native-worklets'
import * as Haptics from 'expo-haptics'
import { router } from 'expo-router'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { MaterialIcons as MaterialIcon } from '@expo/vector-icons'
import { Bus, Car, Coin, Cone } from '@/components/game/Vehicles'
import { Scenery, SpeedLines } from '@/components/game/Scenery'
import { CrashFx, Exhaust } from '@/components/game/CrashFx'
import Confetti from '@/components/game/Confetti'
import Vignette from '@/components/game/Vignette'
import { roadWidth } from '@/components/game/RoadBackdrop'
import { PausePanel, GameOverPanel } from '@/components/game/Panels'
import { useScores } from '@/hooks/useScores'
import { useSettings } from '@/hooks/useSettings'
import { play, setEngineRate, startEngine, startMusic, stopEngine, stopMusic } from '@/utils/audio'
import { C, skinColor } from '@/constants/palette'

// Each pool slot has a fixed look, so spawning a random slot gives random-looking traffic.
const SLOT_LOOKS = [{ bus: true, c: '#E5484D' }, { bus: false, c: '#3B82F6' }, { bus: false, c: '#F5F5F5' }, { bus: true, c: '#2F9E6F' }, { bus: false, c: '#F59E0B' }, { bus: false, c: '#8B5CF6' }]
const COIN_SLOTS = 8
type Ob = { on: boolean; x: number; y: number; p: boolean }   // p = already passed the player (for near-miss check)
type Pt = { on: boolean; x: number; y: number }
type PopT = { id: number; x: number; y: number; text: string; color: string }
const LEVEL_METRES = 500

export default function GameScreen() {
  const [run, setRun] = useState(0)                      // changing the key restarts the whole game cleanly
  return <RequireAuth><Game key={run} onRestart={() => setRun((r) => r + 1)} /></RequireAuth>
}

function Game({ onRestart }: { onRestart: () => void }) {
  'use no memo'
  const { width: W, height: H } = useWindowDimensions(); const { top } = useSafeAreaInsets()
  const { bestScore, createScore } = useScores(); const { vibration, skin } = useSettings()
  const roadW = roadWidth(W), laneW = roadW / 3, roadL = (W - roadW) / 2
  const busW = laneW * 0.62, busH = busW * 2.2, busY = H * 0.76, coinS = laneW * 0.42
  const laneX = (l: number) => { 'worklet'; return roadL + laneW * l + laneW / 2 }   // 'worklet': it is called inside the game loop, which runs on the UI thread
  const sizes = SLOT_LOOKS.map((l) => { const w = laneW * (l.bus ? 0.68 : 0.56); return { w, h: w * (l.bus ? 2.3 : 1.9) } })

  const lane = useSharedValue(1)
  const busX = useSharedValue(laneX(1)), tilt = useSharedValue(0)
  const scroll = useSharedValue(0), dist = useSharedValue(0), speed = useSharedValue(420), lv = useSharedValue(1)
  const crash = useSharedValue(0), slowmo = useSharedValue(0), over = useSharedValue(false), paused = useSharedValue(true)   // starts paused: the countdown runs first
  const spawnIn = useSharedValue(1), coinIn = useSharedValue(3), tick = useSharedValue(0)
  const intro = useSharedValue(0), idle = useSharedValue(true)  
  const combo = useSharedValue(0), sinceNear = useSharedValue(99)
  const obs = useSharedValue<Ob[]>(SLOT_LOOKS.map(() => ({ on: false, x: 0, y: -999, p: false })))
  const coinPts = useSharedValue<Pt[]>(Array.from({ length: COIN_SLOTS }, () => ({ on: false, x: 0, y: -999 })))

  const [startBest] = useState(bestScore)                 // best score BEFORE this run (to detect a new record)
  const [score, setScore] = useState(0), [final, setFinal] = useState<number | null>(null)
  const [count, setCount] = useState<number | null>(3)   // 3,2,1,0(=GO) then null (running)
  const [pause, setPause] = useState(false), [crashed, setCrashed] = useState(false), [save, setSave] = useState<'saving' | 'saved' | 'error'>('saving')
  const [hint, setHint] = useState(true), [level, setLevel] = useState(1), [kmh, setKmh] = useState(80)
  const [closeCalls, setCloseCalls] = useState(0), [coins, setCoins] = useState(0), coinsRef = useRef(0)
  const [banner, setBanner] = useState<string | null>(null), [toast, setToast] = useState<{ id: number; text: string } | null>(null), [pops, setPops] = useState<PopT[]>([])

  const buzz = (fn: () => void) => { if (vibration) fn() }

  // ---- 3-2-1-GO countdown (at start and after Resume) ----
  useEffect(() => { intro.set(withTiming(1, { duration: 1300, easing: Easing.out(Easing.cubic) })) }, [intro])   // the bus drives in
  useEffect(() => {
    if (count === null) return
    idle.set(true)                                      // the road keeps rolling slowly during the countdown
    play(count > 0 ? 'beep' : 'go')
    const t = setTimeout(() => {
      if (count > 0) setCount(count - 1)
      else { idle.set(false); paused.set(false); setCount(null) }
    }, count > 0 ? 850 : 600)
    return () => clearTimeout(t)
  }, [count]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (count !== null) return; const t = setTimeout(() => setHint(false), 2500); return () => clearTimeout(t) }, [count])

  // ---- music + engine: only while the bus is really driving ----
  useEffect(() => {
    if (count === null && !pause && !crashed) { startMusic(); startEngine() } else { stopEngine(); if (pause || crashed) stopMusic() }
  }, [count, pause, crashed])
  useEffect(() => () => { stopMusic(); stopEngine() }, [])

  // ---- events coming from the UI-thread game loop ----
  const onCrash = (m: number) => {
    setCrashed(true); buzz(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error)); play('crash')
    setScore(m); setTimeout(() => setFinal(m), 1100)
  }
  const onTick = (m: number, v: number) => { setScore(m); setKmh(v); setEngineRate(0.75 + (v - 80) / 160) }   // faster bus = higher engine pitch
  const onNearMiss = (c: number, bonus: number) => {
    setCloseCalls((n) => n + 1); play('near'); buzz(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light))
    setToast({ id: Date.now(), text: c > 1 ? `COMBO x${c} · +${bonus} m` : `Close call! +${bonus} m` }); setTimeout(() => setToast(null), 1000)
  }
  const burst = useRef<{ id: number; n: number; last: number; timer?: ReturnType<typeof setTimeout> }>({ id: 0, n: 0, last: 0 })
  const onCoin = () => {
    coinsRef.current += 1; setCoins(coinsRef.current); play('coin'); buzz(() => Haptics.selectionAsync())
    const b = burst.current, now = Date.now(), drop = (id: number) => setPops((p) => p.filter((q) => q.id !== id))
    if (b.id && now - b.last < 600) {                   // coins picked up in a row: one popup counting up (+1, +2, +3 ...)
      b.n += 1; b.last = now; clearTimeout(b.timer)
      setPops((p) => p.map((q) => (q.id === b.id ? { ...q, text: `+${b.n}` } : q))); b.timer = setTimeout(() => drop(b.id), 900)
    } else {
      const id = now + Math.random(); b.id = id; b.n = 1; b.last = now
      setPops((p) => [...p.slice(-2), { id, x: laneX(lane.get()), y: busY - busH * 1.15, text: '+1', color: '#FFC933' }]); b.timer = setTimeout(() => drop(id), 900)
    }
  }
  const onLevelUp = (l: number) => {
    setLevel(l); play('level'); setBanner(`Level ${l} · Speed up!`); setTimeout(() => setBanner(null), 1800)
  }

  const sendScore = (m: number) => { setSave('saving'); createScore(m, coinsRef.current).then(() => setSave('saved')).catch(() => setSave('error')) }
  useEffect(() => { if (final !== null) sendScore(final) }, [final]) // eslint-disable-line
  useEffect(() => {   // leaving the app pauses the game; Resume starts a new countdown
    const s = AppState.addEventListener('change', (st) => { if (st !== 'active' && !over.get()) { paused.set(true); idle.set(false); setCount(null); setPause(true) } })
    return () => s.remove()
  }, [paused, over, idle])

  // ---- GAME LOOP: runs every frame on the UI thread, no React re-renders ----
  useFrameCallback((f) => {
    const dt = Math.min((f.timeSincePreviousFrame ?? 16) / 1000, 0.05)
    if (over.value) {                                   // crash: the world keeps rolling in slow motion, then stops
      if (slowmo.value > 0.02) {
        slowmo.value -= slowmo.value * Math.min(1, dt * 2.5)
        const a = obs.value.map((o) => ({ ...o })); for (const o of a) if (o.on) o.y += speed.value * 0.6 * slowmo.value * dt
        obs.value = a; scroll.value += speed.value * slowmo.value * dt
      }
      return
    }
    if (paused.value) { if (idle.value) scroll.value += 150 * dt; return }

    const m = dist.value / 30
    const lvl = Math.floor(m / LEVEL_METRES) + 1
    if (lvl !== lv.value) { lv.value = lvl; scheduleOnRN(onLevelUp, lvl) }
    const target = Math.min(420 + (lvl - 1) * 75, 900)      // each level = faster road
    speed.value += (target - speed.value) * Math.min(1, dt * 2)
    scroll.value += speed.value * dt; dist.value += speed.value * dt
    sinceNear.value += dt

    const a = obs.value.map((o) => ({ ...o }))
    for (const o of a) if (o.on) { o.y += speed.value * 0.6 * dt; if (o.y > H + 200) o.on = false }

    // near miss: a vehicle passes the bus while squeezing closer than a full lane away. Quick repeats build a combo.
    for (const o of a) {
      if (o.on && !o.p && o.y > busY) {
        o.p = true
        if (Math.abs(o.x - busX.value) < laneW * 0.78) {
          const c = sinceNear.value < 4 ? combo.value + 1 : 1
          combo.value = c; sinceNear.value = 0
          const bonus = 5 * Math.min(c, 5); dist.value += bonus * 30
          scheduleOnRN(onNearMiss, c, bonus)
        }
      }
    }

    spawnIn.value -= dt
    if (spawnIn.value <= 0) {
      const l = Math.floor(Math.random() * 3), slot = Math.floor(Math.random() * a.length)
      const blocked: number[] = []                       // lanes already busy near the top
      for (let i = 0; i < a.length; i++) if (a[i].on && a[i].y < H * 0.35) { const bl = Math.round((a[i].x - roadL - laneW / 2) / laneW); if (!blocked.includes(bl)) blocked.push(bl) }
      if (!a[slot].on && !blocked.includes(l) && blocked.length < 2) {   // always leave a free lane
        a[slot] = { on: true, x: laneX(l), y: -sizes[slot].h, p: false }
        spawnIn.value = Math.max(0.45, 1.1 - (lvl - 1) * 0.1) + Math.random() * 0.4
      }
    }

    // coins: a trail of 4 coins in a lane that has no traffic near the top
    const cs = coinPts.value.map((c) => ({ ...c }))
    for (const c of cs) if (c.on) { c.y += speed.value * dt; if (c.y > H + 60) c.on = false }
    coinIn.value -= dt
    if (coinIn.value <= 0) {
      const l = Math.floor(Math.random() * 3); let clear = true
      for (let i = 0; i < a.length; i++) if (a[i].on && a[i].y < H * 0.55 && Math.abs(a[i].x - laneX(l)) < laneW * 0.5) clear = false
      if (clear) {
        let placed = 0
        for (let i = 0; i < cs.length && placed < 4; i++) if (!cs[i].on) { cs[i] = { on: true, x: laneX(l), y: -30 - placed * 70 }; placed++ }
        coinIn.value = 4 + Math.random() * 4
      } else coinIn.value = 0.4
    }
    const bx0 = busX.value
    for (let i = 0; i < cs.length; i++) {
      if (cs[i].on && Math.abs(cs[i].x - bx0) < laneW * 0.42 && Math.abs(cs[i].y - busY) < busH * 0.55) { cs[i].on = false; scheduleOnRN(onCoin) }
    }
    coinPts.value = cs

    // collision: rectangle overlap, bus hitbox shrunk 15% to feel fair
    const bx = busX.value
    for (let i = 0; i < a.length; i++) {
      if (!a[i].on) continue
      const hw = (busW * 0.85 + sizes[i].w * 0.85) / 2, hh = (busH * 0.85 + sizes[i].h * 0.85) / 2
      if (Math.abs(a[i].x - bx) < hw && Math.abs(a[i].y - busY) < hh) {
        over.set(true); slowmo.set(0.35); crash.set(withTiming(1, { duration: 900 })); scheduleOnRN(onCrash, Math.floor(m)); break
      }
    }
    obs.value = a
    tick.value += dt
    if (tick.value > 0.1) { tick.value = 0; scheduleOnRN(onTick, Math.floor(m), Math.round(speed.value * 0.2)) }
  })

  const move = (dir: -1 | 1) => {
    if (over.get() || paused.get()) return
    const n = Math.min(2, Math.max(0, lane.get() + dir)); if (n === lane.get()) return
    lane.set(n); setHint(false); play('tick'); buzz(() => Haptics.selectionAsync())
    busX.set(withTiming(laneX(n), { duration: 160 }))
    tilt.set(withTiming(dir * 7, { duration: 80 }, () => { tilt.set(withTiming(0, { duration: 140 })) }))
  }
  const doPause = () => { if (count !== null || over.get()) return; paused.set(true); setPause(true) }
  const doResume = () => { setPause(false); setCount(3) }

  // Android back button: while driving it PAUSES the game; on the pause / game-over panels it leaves; during the countdown it is ignored
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (final !== null || crashed || pause) return false
      if (count !== null) return true
      doPause(); return true
    })
    return () => sub.remove()
  }, [final, crashed, pause, count]) // eslint-disable-line react-hooks/exhaustive-deps

  const busStyle = useAnimatedStyle(() => ({ transform: [{ translateY: (1 - intro.value) * H * 0.3 }, { translateX: busX.value - busW / 2 + crash.value * 22 }, { rotate: `${tilt.value + crash.value * 38}deg` }] }))
  const shake = useAnimatedStyle(() => { const a = crash.value > 0 ? 1 - crash.value : 0; return { transform: [{ translateX: Math.sin(crash.value * 80) * 14 * a }, { translateY: Math.cos(crash.value * 60) * 10 * a }] } })
  const skid = useAnimatedStyle(() => ({ opacity: crash.value * 0.55, transform: [{ translateX: busX.value - busW / 2 }] }))
  const flash = useAnimatedStyle(() => ({ opacity: crash.value > 0 && crash.value < 0.4 ? 0.6 : 0 }))
  const mine = Math.max(bestScore, score)
  const isBest = final !== null && final > startBest && final > 0
  const fill = { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 } as const

  return (
    <View style={{ flex: 1, backgroundColor: C.green }}>
      <Animated.View style={[{ flex: 1 }, shake]}>
        <Scenery scroll={scroll} W={W} H={H} roadL={roadL} roadW={roadW} />
        <SpeedLines scroll={scroll} speed={speed} W={W} H={H} roadL={roadL} roadW={roadW} />
        {/* skid marks left behind by the crashing bus */}
        <Animated.View pointerEvents="none" style={[{ position: 'absolute', left: 0, top: busY + busH * 0.1, width: busW, height: 120 }, skid]}>
          <View style={{ position: 'absolute', left: busW * 0.15, width: 5, height: 120, borderRadius: 3, backgroundColor: '#0B0B0D', transform: [{ rotate: '-6deg' }] }} />
          <View style={{ position: 'absolute', right: busW * 0.15, width: 5, height: 120, borderRadius: 3, backgroundColor: '#0B0B0D', transform: [{ rotate: '-6deg' }] }} />
        </Animated.View>
        {Array.from({ length: COIN_SLOTS }, (_, i) => <CoinSlot key={i} i={i} pts={coinPts} s={coinS}><Coin size={coinS} /></CoinSlot>)}
        {SLOT_LOOKS.map((l, i) => <Slot key={i} i={i} obs={obs} w={sizes[i].w} h={sizes[i].h}>{l.bus ? <Bus w={sizes[i].w} h={sizes[i].h} color={l.c} /> : <Car w={sizes[i].w} h={sizes[i].h} color={l.c} />}</Slot>)}
        <Animated.View style={[{ position: 'absolute', left: 0, top: busY - busH / 2 }, busStyle]}>
          <View style={{ position: 'absolute', top: -busH * 1.1, left: -busW * 0.3 }}><Cone w={busW * 1.6} h={busH * 1.1} /></View>
          <Exhaust busW={busW} busH={busH} />
          <Bus w={busW} h={busH} color={skinColor(skin)} />
        </Animated.View>
        <CrashFx crash={crash} x={busX} y={busY} />
        {pops.map((p) => <Pop key={p.id + p.text} {...p} />)}
      </Animated.View>
      <Vignette W={W} H={H} />
      <Animated.View pointerEvents="none" style={[{ ...fill, backgroundColor: '#fff' }, flash]} />

      {/* tap zones: left half = lane left, right half = lane right */}
      <View style={{ ...fill, flexDirection: 'row' }}>
        <Pressable style={{ flex: 1 }} onPressIn={() => move(-1)} accessibilityLabel="Steer left" />
        <Pressable style={{ flex: 1 }} onPressIn={() => move(1)} accessibilityLabel="Steer right" />
      </View>
      {hint && <View pointerEvents="none" style={{ position: 'absolute', top: H * 0.5, left: 0, right: 0, flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 20 }}>
        <MaterialIcon name="chevron-left" size={64} color="#fff" style={{ opacity: 0.5 }} /><MaterialIcon name="chevron-right" size={64} color="#fff" style={{ opacity: 0.5 }} /></View>}

      <View pointerEvents="box-none" style={{ position: 'absolute', top: top + 10, left: 16, right: 16 }}>
        <View pointerEvents="box-none" style={{ flexDirection: 'row', alignItems: 'center' }}>
          <View className="flex-row items-center rounded-full border border-white/15 bg-[#12161F]/80 px-4 py-2" style={{ shadowColor: '#000', shadowOpacity: 0.35, shadowRadius: 8, elevation: 6 }}>
            <MaterialIcon name="route" size={22} color={C.yellow} /><Text className="ml-2 text-3xl font-display text-[#F4F6FA]">{score}<Text className="text-base text-[#9AA3B5]"> m</Text></Text>
          </View>
          <View className="ml-2 rounded-full border border-white/15 bg-[#12161F]/80 px-3 py-2"><Text className="text-base font-display text-[#FFC933]">LV {level}</Text></View>
          <View className="ml-2 flex-row items-center rounded-full border border-white/15 bg-[#12161F]/80 px-3 py-2"><MaterialIcon name="speed" size={16} color="#9AA3B5" /><Text className="ml-1 text-base font-display text-[#F4F6FA]">{kmh}</Text></View>
          <View style={{ flex: 1 }} />
          <Pressable onPress={doPause} accessibilityRole="button" accessibilityLabel="Pause" className="h-12 w-12 items-center justify-center rounded-full border border-white/15 bg-[#12161F]/80"><MaterialIcon name="pause" size={26} color={C.text} /></Pressable>
        </View>
        <View className="mt-2 flex-row items-center" pointerEvents="none">
          <View className="mr-2 flex-row items-center rounded-full border border-white/15 bg-[#12161F]/80 px-2 py-0.5"><MaterialIcon name="monetization-on" size={16} color="#FFC933" /><Text className="ml-1 text-sm font-display text-[#F4F6FA]">{coins}</Text></View>
          <View className="flex-1 overflow-hidden rounded-full border border-white/20 bg-black/45" style={{ height: 10 }}><View className="h-full rounded-full bg-[#FFC933]" style={{ width: `${((score % LEVEL_METRES) / LEVEL_METRES) * 100}%` }} /></View>
          <Text className="ml-3 rounded-full bg-[#12161F]/70 px-2 py-0.5 text-xs font-semi text-[#F4F6FA]">BEST {mine}</Text>
        </View>
      </View>

      {banner && <Animated.View entering={FadeInDown} exiting={FadeOut} pointerEvents="none" style={{ position: 'absolute', top: H * 0.22, left: 0, right: 0, alignItems: 'center' }}>
        <View className="flex-row items-center rounded-full bg-[#FFC933] px-6 py-3" style={{ shadowColor: '#000', shadowOpacity: 0.4, shadowRadius: 10, elevation: 8 }}><MaterialIcon name="bolt" size={26} color="#12161F" /><Text className="ml-2 text-2xl font-display text-[#12161F]">{banner}</Text></View></Animated.View>}
      {toast && <Animated.View key={toast.id} entering={FadeInDown} exiting={FadeOut} pointerEvents="none" style={{ position: 'absolute', top: H * 0.32, left: 0, right: 0, alignItems: 'center' }}>
        <View className="flex-row items-center rounded-full border border-[#FFC933]/40 bg-[#12161F]/90 px-5 py-2"><MaterialIcon name="flash-on" size={20} color="#FFC933" /><Text className="ml-1 text-xl font-display text-[#FFC933]">{toast.text}</Text></View></Animated.View>}
      {count !== null && !pause && <View pointerEvents="none" style={{ ...fill, alignItems: 'center', justifyContent: 'center' }}>
        <Text className="mb-4 text-lg font-display tracking-widest text-white" style={{ textShadowColor: '#000', textShadowRadius: 6 }}>{count === 0 ? 'DRIVE!' : 'GET READY'}</Text>
        <Animated.View key={count} entering={ZoomIn.duration(260)} style={{ width: 160, height: 160, borderRadius: 80, borderWidth: 5, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(18,22,31,0.8)', borderColor: count === 0 ? C.yellow : '#fff' }}>
          <Text style={{ fontFamily: 'Fredoka_700Bold', fontSize: count === 0 ? 54 : 84, color: count === 0 ? C.yellow : '#fff' }}>{count === 0 ? 'GO!' : count}</Text>
        </Animated.View>
        {count === 3 && <View className="mt-6 flex-row items-center rounded-full bg-[#12161F]/75 px-5 py-2"><MaterialIcon name="chevron-left" size={24} color={C.yellow} /><Text className="mx-2 text-base text-white">Tap the sides to steer</Text><MaterialIcon name="chevron-right" size={24} color={C.yellow} /></View>}</View>}

      {pause && <PausePanel onResume={doResume} onQuit={() => router.back()} />}
      {final !== null && <GameOverPanel score={final} best={Math.max(startBest, bestScore, final)} isBest={isBest} level={level} closeCalls={closeCalls} coins={coins} save={save} onRetry={() => sendScore(final)} onAgain={onRestart} onHome={() => router.back()} />}
      {isBest && <Confetti />}
    </View>
  )
}

function Slot({ i, obs, w, h, children }: { i: number; obs: { value: Ob[] }; w: number; h: number; children: React.ReactNode }) {
  'use no memo'
  const s = useAnimatedStyle(() => { const o = obs.value[i]; return { opacity: o.on ? 1 : 0, transform: [{ translateX: o.x - w / 2 }, { translateY: o.y - h / 2 }] } })
  return <Animated.View pointerEvents="none" style={[{ position: 'absolute', left: 0, top: 0, width: w, height: h }, s]}>{children}</Animated.View>
}
function CoinSlot({ i, pts, s, children }: { i: number; pts: { value: Pt[] }; s: number; children: React.ReactNode }) {
  'use no memo'
  const st = useAnimatedStyle(() => { const c = pts.value[i]; return { opacity: c.on ? 1 : 0, transform: [{ translateX: c.x - s / 2 }, { translateY: c.y - s / 2 }] } })
  return <Animated.View pointerEvents="none" style={[{ position: 'absolute', left: 0, top: 0, width: s, height: s }, st]}>{children}</Animated.View>
}
// floating "+1" that rises and fades
function Pop({ x, y, text, color }: PopT) {
  const p = useSharedValue(0)
  useEffect(() => { p.set(withTiming(1, { duration: 800 })) }, [p])
  const st = useAnimatedStyle(() => ({ opacity: 1 - p.value * p.value, transform: [{ translateY: -60 * p.value }, { scale: 1 + 0.3 * (1 - p.value) }] }))
  return <Animated.View pointerEvents="none" style={[{ position: 'absolute', left: x - 40, top: y, width: 80, alignItems: 'center' }, st]}><Text style={{ fontFamily: 'Fredoka_700Bold', fontSize: 22, color, textShadowColor: '#000', textShadowRadius: 4 }}>{text}</Text></Animated.View>
}
