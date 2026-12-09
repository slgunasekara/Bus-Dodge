import React from 'react'
import {useSvgId} from '@/utils/svgId'
import Svg, {Defs, RadialGradient, Rect, Stop} from 'react-native-svg'

export default function Vignette({W, H}: { W: number; H: number }) {
    const id = useSvgId('vig')
    return (
        <Svg pointerEvents="none" width={W} height={H} style={{position: 'absolute', top: 0, left: 0}}>
            <Defs><RadialGradient id={id} cx="50%" cy="50%" r="75%"><Stop offset="0.55" stopColor="#000"
                                                                          stopOpacity="0"/><Stop offset="1"
                                                                                                 stopColor="#000"
                                                                                                 stopOpacity="0.45"/></RadialGradient></Defs>
            <Rect width={W} height={H} fill={`url(#${id})`}/>
        </Svg>
    )
}
