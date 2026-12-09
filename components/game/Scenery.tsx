import React, {memo} from 'react'
import {View} from 'react-native'
import Animated, {SharedValue, useAnimatedStyle} from 'react-native-reanimated'
import {useSvgId} from '@/utils/svgId'
import Svg, {Rect, Circle, Ellipse, Polyline, Defs, LinearGradient, Stop} from 'react-native-svg'

// small seeded random
const rng = (seed: number) => () => ((seed = (seed * 16807) % 2147483647) / 2147483647)
const PALETTES = [['#2E6B24', '#3E8230', '#67B34F'], ['#4B6B2A', '#6B8E3A', '#8DB04E'], ['#B5532A', '#D9772F', '#F0A33A']]
const ROOFS = ['#C0563B', '#8B5E3C', '#4F7CB5', '#6F7F8C', '#B8860B', '#9C3D54']
const evenCount = (n: number) => {
    const r = Math.max(2, Math.round(n));
    return r % 2 ? r + 1 : r
}

type TileProps = { W: number; H: number; roadL: number; roadW: number }
type E = React.ReactElement

const tree = (k: string, x: number, y: number, s: number, pal: string[]): E[] => [
    <Circle key={k + 's'} cx={x + 5} cy={y + 6} r={s} fill="#000" opacity={0.25}/>,
    <Circle key={k + 'a'} cx={x} cy={y} r={s} fill={pal[0]}/>,
    <Circle key={k + 'b'} cx={x - 1.5} cy={y - 1.5} r={s * 0.72} fill={pal[1]}/>,
    <Circle key={k + 'c'} cx={x - 3} cy={y - 3} r={s * 0.38} fill={pal[2]}/>]
const bush = (k: string, x: number, y: number, s: number): E[] => [
    <Circle key={k + 's'} cx={x + 2} cy={y + 3} r={s} fill="#000" opacity={0.2}/>,
    <Circle key={k + 'a'} cx={x} cy={y} r={s} fill="#3F8F2F"/>,
    <Circle key={k + 'b'} cx={x - 1.5} cy={y - 1.5} r={s * 0.55} fill="#6DBB55"/>]
const rock = (k: string, x: number, y: number): E[] => [
    <Ellipse key={k + 'a'} cx={x} cy={y} rx={5} ry={4} fill="#8A8F98"/>,
    <Ellipse key={k + 'b'} cx={x - 1} cy={y - 1} rx={2} ry={1.5} fill="#B3B8C2"/>]

// small house
const house = (k: string, x: number, y: number, w: number, h: number, ci: number): E[] => {
    const roof = ROOFS[ci % ROOFS.length]
    return [
        <Rect key={k + 's'} x={x + 4} y={y + 5} width={w} height={h} rx={3} fill="#000" opacity={0.25}/>,
        <Rect key={k + 'w'} x={x} y={y} width={w} height={h} rx={3} fill="#F4EBDD"/>,
        <Rect key={k + 'a'} x={x + 2} y={y + 2} width={w / 2 - 2} height={h - 4} rx={2} fill={roof}/>,
        <Rect key={k + 'b'} x={x + w / 2} y={y + 2} width={w / 2 - 2} height={h - 4} rx={2} fill={roof}/>,
        <Rect key={k + 'd'} x={x + w / 2} y={y + 2} width={w / 2 - 2} height={h - 4} rx={2} fill="#000"
              opacity={0.22}/>,
        <Rect key={k + 'r'} x={x + w / 2 - 1} y={y + 2} width={2} height={h - 4} fill="#fff" opacity={0.4}/>,
        ...[0.2, 0.4, 0.6, 0.8].map((f, i) => <Rect key={k + 't' + i} x={x + 2} y={y + h * f} width={w - 4} height={0.8}
                                                    fill="#000" opacity={0.12}/>),
        <Rect key={k + 'c'} x={x + w * 0.18} y={y + h * 0.22} width={5} height={5} fill="#5A4636"/>]
}
// flat-roof shop with coloured awning
const shop = (k: string, x: number, y: number, w: number, h: number, awning: string, side: 'L' | 'R'): E[] => [
    <Rect key={k + 's'} x={x + 4} y={y + 5} width={w} height={h} rx={3} fill="#000" opacity={0.25}/>,
    <Rect key={k + 'w'} x={x} y={y} width={w} height={h} rx={3} fill="#D9D5CC"/>,
    <Rect key={k + 'p'} x={x + 3} y={y + 3} width={w - 6} height={h - 6} rx={2} fill="#B9B5AB"/>,
    <Rect key={k + 'a1'} x={x + 8} y={y + 9} width={13} height={10} rx={2} fill="#EDEDED"/>,
    <Circle key={k + 'a2'} cx={x + 14.5} cy={y + 14} r={3.2} fill="#9AA3B5"/>,
    <Rect key={k + 'a3'} x={x + 8} y={y + h - 22} width={13} height={10} rx={2} fill="#EDEDED"/>,
    <Circle key={k + 'a4'} cx={x + 14.5} cy={y + h - 17} r={3.2} fill="#9AA3B5"/>,
    <Rect key={k + 'aw'} x={side === 'L' ? x + w - 7 : x} y={y + 4} width={7} height={h - 8} rx={1} fill={awning}/>,
    <Rect key={k + 'sg'} x={x + w / 2 - 6} y={y + h / 2 - 8} width={12} height={16} rx={2} fill="#fff" opacity={0.55}/>]
// bus stop shelter with a bench
const busStop = (k: string, x: number, y: number): E[] => [
    <Rect key={k + 's'} x={x + 3} y={y + 4} width={16} height={34} rx={2} fill="#000" opacity={0.25}/>,
    <Rect key={k + 'a'} x={x} y={y} width={16} height={34} rx={2} fill="#3B82F6"/>,
    <Rect key={k + 'b'} x={x + 1.5} y={y + 1.5} width={6} height={31} rx={1.5} fill="#fff" opacity={0.3}/>,
    <Rect key={k + 'c'} x={x + 9} y={y + 10} width={5} height={14} rx={1} fill="#7A4B2A"/>,
    <Rect key={k + 'd'} x={x - 7} y={y + 4} width={3} height={8} rx={1} fill="#FFC933"/>]
// hill seen from above
const hill = (k: string, x: number, y: number, rx: number, ry: number, pal: string[]): E[] => [
    <Ellipse key={k + 's'} cx={x + 8} cy={y + 10} rx={rx} ry={ry} fill="#000" opacity={0.22}/>,
    <Ellipse key={k + 'a'} cx={x} cy={y} rx={rx} ry={ry} fill={pal[0]}/>,
    <Ellipse key={k + 'b'} cx={x - 3} cy={y - 4} rx={rx * 0.82} ry={ry * 0.82} fill={pal[1]}/>,
    <Ellipse key={k + 'c'} cx={x - 6} cy={y - 8} rx={rx * 0.58} ry={ry * 0.58} fill={pal[2]}/>,
    <Ellipse key={k + 'd'} cx={x - 9} cy={y - 12} rx={rx * 0.28} ry={ry * 0.28} fill={pal[3]}/>,
    <Ellipse key={k + 'e'} cx={x - 3} cy={y - 4} rx={rx * 0.7} ry={ry * 0.7} fill="none" stroke="#000"
             strokeOpacity={0.12} strokeWidth={1}/>,
    <Ellipse key={k + 'f'} cx={x - 6} cy={y - 8} rx={rx * 0.44} ry={ry * 0.44} fill="none" stroke="#000"
             strokeOpacity={0.12} strokeWidth={1}/>]
const ROCKY = ['#76795F', '#8A8F6E', '#A5A984', '#E6E4D4'], GREEN_HILL = ['#4A7F3A', '#5B9447', '#74AE5C', '#A4D186']
const pond = (k: string, x: number, y: number, rx: number, ry: number): E[] => [
    <Ellipse key={k + 'a'} cx={x} cy={y} rx={rx + 4} ry={ry + 4} fill="#B98B5E"/>,
    <Ellipse key={k + 'b'} cx={x} cy={y} rx={rx} ry={ry} fill="#3F8FCB"/>,
    <Ellipse key={k + 'c'} cx={x - 3} cy={y - 3} rx={rx * 0.78} ry={ry * 0.78} fill="#6DB5E8"/>,
    <Ellipse key={k + 'd'} cx={x - rx * 0.3} cy={y - ry * 0.35} rx={rx * 0.22} ry={ry * 0.1} fill="#fff"
             opacity={0.4}/>,
    <Circle key={k + 'e'} cx={x + rx * 0.4} cy={y + ry * 0.3} r={4} fill="#4F9D3A"/>,
    <Circle key={k + 'f'} cx={x + rx * 0.1} cy={y + ry * 0.55} r={3} fill="#5BAE45"/>]
const lamp = (k: string, x: number, y: number, towards: number): E[] => [
    <Circle key={k + 'g'} cx={x + towards * 8} cy={y} r={11} fill="#FFE9A0" opacity={0.16}/>,
    <Circle key={k + 'p'} cx={x} cy={y} r={2.2} fill="#2B2F36"/>,
    <Circle key={k + 'h'} cx={x + towards * 2.5} cy={y} r={2.6} fill="#FFD866"/>]

const Tile = memo(function Tile({W, H, roadL, roadW}: TileProps) {
    const roadGrad = useSvgId('road')
    const roadR = roadL + roadW, laneW = roadW / 3
    const nDash = Math.round(H / 110), period = H / nDash            // counts divide H, so the loop has no seam
    const nBand = evenCount(H / 70), bandH = H / nBand
    const nRumble = evenCount(H / 24), rumbleH = H / nRumble
    const bL = roadL - 26, bR = roadR + 26                          // where the roadside decoration starts
    const SEG = H / 6                                               // every side = 6 zones, each kept inside its own band (seamless)
    let n = 0;
    const k = () => 'e' + n++
    const ground: E[] = [], objs: E[] = [], top: E[] = [], road: E[] = []

    // grass with mowed stripes
    ground.push(<Rect key="gx" y={H - 1} width={W} height={3} fill="#4F9D3A"/>)
    for (let i = 0; i < nBand; i++) ground.push(<Rect key={`g${i}`} y={i * bandH} width={W} height={bandH + 0.5}
                                                      fill={i % 2 ? '#4F9D3A' : '#58A845'}/>)

    const TYPES: Record<'L' | 'R', string[]> = {
            L: ['village', 'forest', 'hills', 'town', 'forest', 'farm'],
            R: ['forest', 'hills', 'village', 'pond', 'town', 'forest']
        }
    ;(['L', 'R'] as const).forEach(side => {
        const L = side === 'L'
        TYPES[side].forEach((type, idx) => {
            const r = rng((L ? 311 : 977) + idx * 131), y0 = idx * SEG, y1 = y0 + SEG
            const cx = (depth: number) => (L ? bL - depth : bR + depth)                 // centre x at a depth from the road
            const left = (depth: number, w: number) => (L ? bL - depth - w : bR + depth)  // top-left x of a w-wide object
            const pathTo = (x: number, w: number, yc: number) => {                       // small dirt path from a building to the road
                const px = L ? x + w : roadR + 20, pw = L ? roadL - 20 - (x + w) : x - (roadR + 20)
                if (pw > 0) ground.push(<Rect key={k()} x={L ? px : px} y={yc - 3} width={pw} height={6} fill="#D8C8A6"
                                              opacity={0.9}/>)
            }
            const trees = (count: number, dMin: number, dMax: number, sMin: number, sMax: number) => {
                for (let i = 0; i < count; i++) top.push(...tree(k(), cx(dMin + r() * (dMax - dMin)), y0 + 12 + r() * (SEG - 24), sMin + r() * (sMax - sMin), PALETTES[(i + idx) % 5 === 4 ? 2 : i % 2]))
            }
            if (type === 'forest') {
                trees(10, 8, 80, 9, 16)
                for (let i = 0; i < 3; i++) top.push(...bush(k(), cx(r() * 40), y0 + 10 + r() * (SEG - 20), 5 + r() * 3))
                objs.push(...rock(k(), cx(10 + r() * 30), y0 + 14 + r() * (SEG - 28)))
            } else if (type === 'village') {
                const w1 = 38 + r() * 8, h1 = 32 + r() * 8, x1 = left(10 + r() * 8, w1), yy1 = y0 + 6
                pathTo(x1, w1, yy1 + h1 / 2);
                objs.push(...house(k(), x1, yy1, w1, h1, idx + (L ? 0 : 2)))
                if (!L) objs.push(...busStop(k(), left(1, 16), y0 + SEG * 0.62))           // bus stop on the right side
                else {
                    const w2 = 36 + r() * 8, h2 = 30 + r() * 8, x2 = left(12 + r() * 10, w2), yy2 = y0 + SEG * 0.58;
                    pathTo(x2, w2, yy2 + h2 / 2);
                    objs.push(...house(k(), x2, yy2, w2, h2, idx + 3))
                }
                trees(3, 60, 90, 8, 13)
            } else if (type === 'town') {
                const w = 52 + r() * 8, h = Math.min(SEG - 18, 60), x = left(8, w), yy = y0 + 8
                pathTo(x, w, yy + h / 2);
                objs.push(...shop(k(), x, yy, w, h, ['#E5484D', '#3B82F6', '#2F9E6F'][idx % 3], side))
                trees(2, 70, 95, 8, 12);
                top.push(...bush(k(), cx(2), y1 - 10, 5))
            } else if (type === 'hills') {
                const green = idx % 2 === 1, pal = green ? GREEN_HILL : ROCKY
                ground.push(...hill(k(), cx(48 + r() * 12), y0 + SEG * 0.4, 72 + r() * 22, SEG * 0.36, pal))
                ground.push(...hill(k(), cx(20 + r() * 10), y0 + SEG * 0.8, 34 + r() * 10, SEG * 0.17, green ? ROCKY : GREEN_HILL))
                trees(green ? 4 : 2, 30, 80, 6, 9)
            } else if (type === 'farm') {
                const fy = y0 + 6, fh = SEG - 12, fw = bL + 12, fx = L ? -12 : bR - 12      // field bleeds off the screen edge
                const wheat = idx % 2 === 0
                ground.push(<Rect key={k()} x={fx} y={fy} width={fw} height={fh} rx={4}
                                  fill={wheat ? '#B99F43' : '#4A8F3A'}/>)
                for (let i = 0; i < 9; i++) ground.push(<Rect key={k()} x={fx} y={fy + (i + 0.5) * (fh / 9) - 2.5}
                                                              width={fw} height={5} fill={wheat ? '#D8C068' : '#6DB955'}
                                                              opacity={0.75}/>)
                const bw = 26, bh = 30, bx = left(8, bw);
                objs.push(...house(k(), bx, y0 + SEG * 0.3, bw, bh, 0))
                trees(2, 70, 90, 8, 11)
            } else if (type === 'pond') {
                ground.push(...pond(k(), cx(42), y0 + SEG * 0.5, 34, Math.min(SEG * 0.36, 44)))
                trees(4, 0, 90, 7, 12);
                objs.push(...rock(k(), cx(8), y0 + SEG * 0.2))
            }
        })
    })


    road.push(<Rect key="d1" x={roadL - 20} width={13} height={H + 2} fill="#B98B5E"/>, <Rect key="d2" x={roadR + 7}
                                                                                              width={13} height={H + 2}
                                                                                              fill="#B98B5E"/>)
    for (let i = 0; i < nRumble; i++) {
        const c = i % 2 ? '#E5484D' : '#F5F5F5'
        road.push(<Rect key={`k1${i}`} x={roadL - 7} y={i * rumbleH} width={7} height={rumbleH + 0.5} fill={c}/>, <Rect
            key={`k2${i}`} x={roadR} y={i * rumbleH} width={7} height={rumbleH + 0.5} fill={c}/>)
    }
    // asphalt
    const r = rng(42)
    road.push(<Rect key="road0" x={roadL} width={roadW} height={H + 2} fill="#2B2F36"/>, <Rect key="road" x={roadL}
                                                                                               width={roadW}
                                                                                               height={H + 2}
                                                                                               fill={`url(#${roadGrad})`}/>)   // solid colour first: the road is never green
    for (let i = 0; i < 70; i++) road.push(<Circle key={`s${i}`} cx={roadL + r() * roadW} cy={r() * H}
                                                   r={0.7 + r() * 0.8} fill={i % 3 ? '#000' : '#fff'}
                                                   opacity={i % 3 ? 0.14 : 0.06}/>)
    for (let l = 0; l < 3; l++) for (const o of [-0.17, 0.17]) road.push(<Rect key={`m${l}${o}`}
                                                                               x={roadL + laneW * (l + 0.5) + o * laneW - 2}
                                                                               y={r() * H * 0.7} width={4}
                                                                               height={90 + r() * 70} rx={2} fill="#000"
                                                                               opacity={0.11}/>)
    for (let i = 0; i < 3; i++) {
        const x = roadL + 14 + r() * (roadW - 28), y = 40 + r() * (H - 100)
        road.push(<Polyline key={`c${i}`} points={`${x},${y} ${x + 6},${y + 14} ${x + 2},${y + 26} ${x + 9},${y + 42}`}
                            fill="none" stroke="#000" strokeWidth={1.2} opacity={0.25}/>)
    }
    road.push(<Rect key="e1" x={roadL + 4} width={3} height={H + 2} fill="#F5F5F5" opacity={0.95}/>, <Rect key="e2"
                                                                                                           x={roadR - 7}
                                                                                                           width={3}
                                                                                                           height={H + 2}
                                                                                                           fill="#F5F5F5"
                                                                                                           opacity={0.95}/>)
    for (let l = 1; l <= 2; l++) for (let i = 0; i < nDash; i++) road.push(<Rect key={`d${l}${i}`}
                                                                                 x={roadL + laneW * l - 2}
                                                                                 y={i * period + period * 0.2} width={4}
                                                                                 height={period * 0.5} rx={2}
                                                                                 fill="#F5F5F5"/>)
    const gap = H / 6
    for (let i = 0; i < 6; i++) road.push(...lamp(k(), roadL - 13.5, i * gap + gap / 2, 1), ...lamp(k(), roadR + 13.5, i * gap + gap / 2, -1))

    return (
        <Svg width={W} height={H + 2}>
            <Defs><LinearGradient id={roadGrad} x1="0" y1="0" x2="1" y2="0"><Stop offset="0" stopColor="#21242A"/><Stop
                offset="0.5" stopColor="#32363E"/><Stop offset="1" stopColor="#21242A"/></LinearGradient></Defs>
            {ground}{objs}{top}{road}
        </Svg>
    )
})


export const Scenery = ({scroll, ...p}: { scroll: SharedValue<number> } & TileProps) => {
    const st = useAnimatedStyle(() => ({transform: [{translateY: (scroll.value % p.H) - p.H}]}))
    return (
        <Animated.View pointerEvents="none"
                       style={[{position: 'absolute', top: 0, left: 0, width: p.W, height: p.H * 2 + 2}, st]}>
            <View style={{position: 'absolute', top: 0, left: 0}}><Tile {...p} /></View>
            <View style={{position: 'absolute', top: p.H, left: 0}}><Tile {...p} /></View>
        </Animated.View>
    )
}

const Streaks = memo(function Streaks({W, H, roadL, roadW}: TileProps) {
    const r = rng(7);
    const els: React.ReactElement[] = []
    for (let i = 0; i < 16; i++) els.push(<Rect key={i} x={i % 2 ? roadL + r() * roadW : r() * W} y={r() * H}
                                                width={1.6} height={46 + r() * 60} rx={0.8} fill="#fff" opacity={0.5}/>)
    return <Svg width={W} height={H}>{els}</Svg>
})
export const SpeedLines = ({scroll, speed, ...p}: {
    scroll: SharedValue<number>;
    speed: SharedValue<number>
} & TileProps) => {
    const st = useAnimatedStyle(() => ({
        opacity: Math.min(1, Math.max(0, (speed.value - 520) / 380)) * 0.55,
        transform: [{translateY: ((scroll.value * 1.6) % p.H) - p.H}]
    }))
    return (
        <Animated.View pointerEvents="none"
                       style={[{position: 'absolute', top: 0, left: 0, width: p.W, height: p.H * 2}, st]}>
            <View style={{position: 'absolute', top: 0, left: 0}}><Streaks {...p} /></View>
            <View style={{position: 'absolute', top: p.H, left: 0}}><Streaks {...p} /></View>
        </Animated.View>
    )
}
