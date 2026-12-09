import {useCallback} from 'react'
import {FlatList, Text, View} from 'react-native'
import Animated, {FadeInDown} from 'react-native-reanimated'
import {useFocusEffect} from 'expo-router'
import {useSafeAreaInsets} from 'react-native-safe-area-context'
import {useScores} from '@/hooks/useScores'
import {useAuth} from '@/hooks/useAuth'
import {SkeletonList} from '@/components/Skeleton'
import EmptyState from '@/components/EmptyState'
import Podium from '@/components/Podium'
import Avatar from '@/components/Avatar'
import PageHeader from '@/components/PageHeader'

export default function Leaderboard() {
    const {leaderboard, myRank, fetchLeaderboard, loading, error} = useScores();
    const {user} = useAuth();
    const {top, bottom} = useSafeAreaInsets()
    useFocusEffect(useCallback(() => {
        fetchLeaderboard()
    }, [fetchLeaderboard]))
    const outside = !!myRank && myRank.rank > 10
    const rest = leaderboard.slice(3)
    return (
        <View className='flex-1 px-5' style={{paddingTop: top + 16}}>
            <PageHeader title='Top 10 Drivers' description='Best run of every player'/>
            {error && <Text className='mb-2 text-[#FF8A8A]'>{error}</Text>}
            {loading && !leaderboard.length ? <SkeletonList/> : (
                <FlatList data={rest} keyExtractor={i => i.id} refreshing={loading} onRefresh={fetchLeaderboard}
                          contentContainerStyle={{paddingBottom: (outside ? 170 : 100) + bottom}}
                          ListHeaderComponent={leaderboard.length ?
                              <Podium top3={leaderboard.slice(0, 3)} myId={user?.uid}/> : undefined}
                          ListEmptyComponent={!leaderboard.length ? <EmptyState title='No runs yet'
                                                                                subtitle='Be the first driver on the board. Hit PLAY!'/> : undefined}
                          renderItem={({item, index}) => {
                              const mine = item.userId === user?.uid
                              return (
                                  <Animated.View entering={FadeInDown.delay(Math.min(index, 8) * 70)}
                                                 className={`mb-3 flex-row items-center rounded-2xl p-3 ${mine ? 'border border-[#FFC933] bg-[#2A3350]' : 'bg-[#1B2130]'}`}>
                                      <Text
                                          className='w-8 text-center text-lg font-display text-[#9AA3B5]'>{index + 4}</Text>
                                      <View className='mr-3'><Avatar name={item.playerName} photo={item.photo}
                                                                     size={36}/></View>
                                      <View className='flex-1 flex-row items-center'>
                                          <Text className='shrink text-base font-semi text-[#F4F6FA]'
                                                numberOfLines={1}>{item.playerName}</Text>
                                          {mine && <View className='ml-2 rounded-full bg-[#FFC933] px-2 py-0.5'><Text
                                              className='text-xs font-display text-[#12161F]'>YOU</Text></View>}
                                      </View>
                                      <Text className='text-lg font-display text-[#FFC933]'>{item.score} m</Text>
                                  </Animated.View>)
                          }}/>)}
            {!loading && (
                <View className='absolute left-5 right-5 rounded-2xl border border-[#FFC933] bg-[#1B2130] p-4' style={{
                    bottom: 90 + bottom,
                    display: outside || (!myRank && leaderboard.length > 0) ? 'flex' : 'none'
                }}>
                    <Text
                        className='text-base font-display text-[#FFC933]'>{myRank ? `Your rank: #${myRank.rank}` : 'You are not ranked yet'}</Text>
                    <Text
                        className='text-sm text-[#9AA3B5]'>{myRank ? `Best run: ${myRank.score} m. Keep going!` : 'Play a run to enter the ranking.'}</Text>
                </View>)}
        </View>
    )
}
