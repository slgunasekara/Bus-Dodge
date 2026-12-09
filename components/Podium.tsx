import React from 'react'
import {Text, View} from 'react-native'
import Animated, {FadeInUp} from 'react-native-reanimated'
import {MaterialIcons} from '@expo/vector-icons'
import {Score} from '@/types/score'
import Avatar from '@/components/Avatar'

const META = {
    1: {h: 112, col: '#FFC933', av: 66, delay: 260},
    2: {h: 80, col: '#C0C7D4', av: 54, delay: 130},
    3: {h: 58, col: '#CD8B4A', av: 54, delay: 0}
} as const

function Place({s, rank, mine}: { s?: Score; rank: 1 | 2 | 3; mine: boolean }) {
    const m = META[rank];
    const name = s?.playerName ?? '—'
    return (
        <Animated.View entering={FadeInUp.delay(m.delay).springify()} className='flex-1 items-center'>
            {rank === 1 && <MaterialIcons name='workspace-premium' size={30} color='#FFC933'/>}
            <Avatar name={name} photo={s?.photo} size={m.av} border={mine ? '#fff' : m.col}/>
            <Text numberOfLines={1} className='mt-1 w-24 text-center text-sm font-semi text-[#F4F6FA]'>{name}</Text>
            <Text className='mb-1 text-base font-display text-[#FFC933]'>{s ? `${s.score} m` : ''}</Text>
            <View style={{
                height: m.h,
                width: '88%',
                borderTopLeftRadius: 14,
                borderTopRightRadius: 14,
                backgroundColor: m.col,
                alignItems: 'center',
                paddingTop: 8
            }}>
                <Text className='text-4xl font-display text-[#12161F]'>{rank}</Text>
            </View>
        </Animated.View>
    )
}

export default function Podium({top3, myId}: { top3: Score[]; myId?: string }) {
    return (
        <View className='mb-4 flex-row items-end gap-2'>
            <Place s={top3[1]} rank={2} mine={!!top3[1] && top3[1].userId === myId}/>
            <Place s={top3[0]} rank={1} mine={!!top3[0] && top3[0].userId === myId}/>
            <Place s={top3[2]} rank={3} mine={!!top3[2] && top3[2].userId === myId}/>
        </View>
    )
}
