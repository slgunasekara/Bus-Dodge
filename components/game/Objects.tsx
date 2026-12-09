import {RefObject, useImperativeHandle, useState} from 'react'
import {Image, View} from 'react-native'
import {Bus, Cone} from '@/components/game/Vehicles'


type Item = { on: boolean; x: number; y: number }
export type ObjectsHandle = { draw: (obs: Item[], coins: Item[], busX: number) => void }
const IMG = [require('../../assets/vehicles/v0.png'), require('../../assets/vehicles/v1.png'), require('../../assets/vehicles/v2.png'), require('../../assets/vehicles/v3.png'), require('../../assets/vehicles/v4.png'), require('../../assets/vehicles/v5.png')]
const COIN = require('../../assets/vehicles/coin.png')

type Props = {
    ref: RefObject<ObjectsHandle | null>;
    sizes: { w: number; h: number }[];
    coinSize: number;
    startX: number;
    busY: number;
    busW: number;
    busH: number;
    color: string;
    crashed: boolean
}

export default function Objects({ref, sizes, coinSize, startX, busY, busW, busH, color, crashed}: Props) {
    'use no memo'
    const [s, setS] = useState<{ obs: Item[]; coins: Item[]; x: number }>({obs: [], coins: [], x: startX})
    useImperativeHandle(ref, () => ({draw: (obs, coins, x) => setS({obs, coins, x})}), [])
    return (
        <View pointerEvents="none" collapsable={false}
              style={{position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, overflow: 'hidden'}}>
            {s.coins.map((c, i) => c.on && <Image key={'c' + i} source={COIN} fadeDuration={0} style={{
                position: 'absolute',
                left: c.x - coinSize / 2,
                top: c.y - coinSize / 2,
                width: coinSize,
                height: coinSize
            }}/>)}
            {s.obs.map((o, i) => o.on && <Image key={'v' + i} source={IMG[i]} fadeDuration={0} resizeMode="stretch"
                                                style={{
                                                    position: 'absolute',
                                                    left: o.x - sizes[i].w / 2,
                                                    top: o.y - sizes[i].h / 2,
                                                    width: sizes[i].w,
                                                    height: sizes[i].h
                                                }}/>)}
            <View style={{
                position: 'absolute',
                left: s.x - busW / 2,
                top: busY - busH / 2,
                width: busW,
                height: busH,
                transform: [{rotate: crashed ? '10deg' : '0deg'}]
            }}>
                <View style={{position: 'absolute', top: -busH * 1.1, left: -busW * 0.3}}><Cone w={busW * 1.6}
                                                                                                h={busH * 1.1}/></View>
                <Bus w={busW} h={busH} color={color}/>
            </View>
        </View>
    )
}
