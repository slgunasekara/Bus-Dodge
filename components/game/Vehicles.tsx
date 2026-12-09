import {Fragment, memo} from 'react'
import {useSvgId} from '@/utils/svgId'
import Svg, {Rect, Circle, Polygon, Defs, LinearGradient, Stop} from 'react-native-svg'

type P = { w: number; h: number; color: string }

const Shine = ({id}: { id: string }) => (
    <Defs>
        <LinearGradient id={id} x1="0" y1="0" x2="1" y2="0">
            <Stop offset="0" stopColor="#fff" stopOpacity="0.38"/><Stop offset="0.5" stopColor="#fff"
                                                                        stopOpacity="0"/><Stop offset="1"
                                                                                               stopColor="#000"
                                                                                               stopOpacity="0.28"/>
        </LinearGradient>
    </Defs>
)

export const Bus = memo(function Bus({w, h, color}: P) {
    const shine = useSvgId('shine')
    return (
        <Svg width={w} height={h} viewBox="0 0 40 92" preserveAspectRatio="none">
            <Shine id={shine}/>
            <Rect x={4} y={5} width={36} height={86} rx={8} fill="#000" opacity={0.28}/>
            {[14, 62].map(y => (
                <Fragment key={y}><Rect x={0} y={y} width={4} height={14} rx={1.5} fill="#111"/><Rect x={36} y={y}
                                                                                                      width={4}
                                                                                                      height={14}
                                                                                                      rx={1.5}
                                                                                                      fill="#111"/></Fragment>))}
            <Rect x={2} y={1} width={36} height={88} rx={8} fill={color}/>
            <Rect x={2} y={1} width={36} height={88} rx={8} fill={`url(#${shine})`}/>
            <Rect x={11} y={1} width={18} height={2} rx={1} fill="#111" opacity={0.45}/>
            <Rect x={6} y={17} width={28} height={64} rx={4} fill="#fff" opacity={0.17}/>
            {[0, 1, 2, 3, 4, 5, 6, 7].map(i => <Rect key={i} x={6} y={21 + i * 7.5} width={28} height={0.8} fill="#000"
                                                     opacity={0.1}/>)}
            {[29, 54].map(y => (
                <Fragment key={y}><Rect x={12} y={y} width={16} height={11} rx={2.5} fill="#fff" opacity={0.32}/><Circle
                    cx={20} cy={y + 5.5} r={3} fill="#000" opacity={0.12}/></Fragment>))}
            <Rect x={5} y={3.5} width={30} height={11} rx={3} fill="#1E2A3A"/>
            <Polygon points="8,5 17,5 12,13.5 6.5,13.5" fill="#fff" opacity={0.22}/>
            {[0, 1, 2, 3, 4, 5].map(i => (
                <Fragment key={i}><Rect x={2.6} y={19 + i * 10} width={2.4} height={7} rx={1} fill="#1E2A3A"/><Rect
                    x={35} y={19 + i * 10} width={2.4} height={7} rx={1} fill="#1E2A3A"/></Fragment>))}
            <Rect x={7} y={83} width={26} height={4} rx={2} fill="#1E2A3A"/>
            <Rect x={-0.5} y={12} width={2.5} height={4} rx={1} fill="#222"/><Rect x={38} y={12} width={2.5} height={4}
                                                                                   rx={1} fill="#222"/>
            <Circle cx={8} cy={2.5} r={4.2} fill="#FFF6B0" opacity={0.25}/><Circle cx={32} cy={2.5} r={4.2}
                                                                                   fill="#FFF6B0" opacity={0.25}/>
            <Circle cx={8} cy={2.5} r={2.3} fill="#FFF6B0"/><Circle cx={32} cy={2.5} r={2.3} fill="#FFF6B0"/>
            <Rect x={4} y={87} width={7} height={2.4} rx={1.2} fill="#FF3B3B"/><Rect x={29} y={87} width={7}
                                                                                     height={2.4} rx={1.2}
                                                                                     fill="#FF3B3B"/>
        </Svg>
    )
})

export const Car = memo(function Car({w, h, color}: P) {
    const shine = useSvgId('shine')
    return (
        <Svg width={w} height={h} viewBox="0 0 30 56" preserveAspectRatio="none">
            <Shine id={shine}/>
            <Rect x={3} y={4} width={27} height={51} rx={10} fill="#000" opacity={0.28}/>
            {[9, 37].map(y => (
                <Fragment key={y}><Rect x={0} y={y} width={3} height={10} rx={1.2} fill="#111"/><Rect x={27} y={y}
                                                                                                      width={3}
                                                                                                      height={10}
                                                                                                      rx={1.2}
                                                                                                      fill="#111"/></Fragment>))}
            <Rect x={1} y={1} width={28} height={52} rx={10} fill={color}/>
            <Rect x={1} y={1} width={28} height={52} rx={10} fill={`url(#${shine})`}/>
            <Rect x={14.3} y={4} width={1.4} height={9} rx={0.7} fill="#000" opacity={0.14}/>
            <Rect x={5} y={14} width={20} height={10} rx={3} fill="#1E2A3A"/>
            <Polygon points="7,15.5 14,15.5 10.5,23 6,23" fill="#fff" opacity={0.22}/>
            <Rect x={6} y={25} width={18} height={14} rx={3.5} fill="#000" opacity={0.16}/>
            <Rect x={8} y={27} width={14} height={10} rx={2.5} fill="#fff" opacity={0.14}/>
            <Rect x={6} y={40} width={18} height={7} rx={3} fill="#1E2A3A"/>
            <Rect x={-0.5} y={15} width={2.5} height={3.5} rx={1} fill="#222"/><Rect x={28} y={15} width={2.5}
                                                                                     height={3.5} rx={1} fill="#222"/>
            <Circle cx={6} cy={3} r={3.6} fill="#FFF6B0" opacity={0.25}/><Circle cx={24} cy={3} r={3.6} fill="#FFF6B0"
                                                                                 opacity={0.25}/>
            <Circle cx={6} cy={3} r={2} fill="#FFF6B0"/><Circle cx={24} cy={3} r={2} fill="#FFF6B0"/>
            <Rect x={3} y={50} width={6} height={2} rx={1} fill="#FF3B3B"/><Rect x={21} y={50} width={6} height={2}
                                                                                 rx={1} fill="#FF3B3B"/>
        </Svg>
    )
})

export const Cone = memo(function Cone({w, h}: { w: number; h: number }) {
    const beam = useSvgId('beam')
    return (
        <Svg width={w} height={h}>
            <Defs><LinearGradient id={beam} x1="0" y1="1" x2="0" y2="0"><Stop offset="0" stopColor="#FFF6B0"
                                                                              stopOpacity="0.38"/><Stop offset="1"
                                                                                                        stopColor="#FFF6B0"
                                                                                                        stopOpacity="0"/></LinearGradient></Defs>
            <Polygon points={`${w * 0.3},${h} ${w * 0.7},${h} ${w},0 0,0`} fill={`url(#${beam})`}/>
        </Svg>
    )
})

export const Coin = memo(function Coin({size}: { size: number }) {
    return (
        <Svg width={size} height={size} viewBox="0 0 30 30">
            <Circle cx={16} cy={17} r={12} fill="#000" opacity={0.25}/>
            <Circle cx={15} cy={15} r={12} fill="#C98A00"/><Circle cx={15} cy={15} r={10} fill="#FFC933"/><Circle
            cx={15} cy={15} r={7} fill="#FFD866"/>
            <Rect x={13.6} y={9.5} width={2.8} height={11} rx={1.4} fill="#C98A00"/>
            <Polygon points="9,8 14,6 11,12" fill="#fff" opacity={0.45}/>
        </Svg>
    )
})
