import {useCallback, useMemo, useRef, useState} from 'react'
import {FlatList, Modal, Text, TextInput, TouchableOpacity, View} from 'react-native'
import {useFocusEffect} from 'expo-router'
import {useSafeAreaInsets} from 'react-native-safe-area-context'
import {MaterialIcons} from '@expo/vector-icons'
import Animated, {FadeInDown} from 'react-native-reanimated'
import ReanimatedSwipeable, {SwipeableMethods} from 'react-native-gesture-handler/ReanimatedSwipeable'
import {useScores} from '@/hooks/useScores'
import {Score} from '@/types/score'
import {showToast} from '@/utils/notifications'
import {confirmDialog} from '@/utils/dialog'
import {SkeletonList} from '@/components/Skeleton'
import EmptyState from '@/components/EmptyState'
import PageHeader from '@/components/PageHeader'
import Pagination from '@/components/Pagination'

const PAGE_SIZE = 8

type RowProps = {
    item: Score;
    onEdit: () => void;
    onDelete: (close: () => void) => void;
    onFavorite: () => void;
    onHide: () => void
}

export function RunRow({item, onEdit, onDelete, onFavorite, onHide}: RowProps) {
    const ref = useRef<SwipeableMethods>(null)
    return (
        <ReanimatedSwipeable ref={ref} overshootRight={false} containerStyle={{marginBottom: 12}}
                             renderRightActions={() => <View
                                 className='ml-2 w-20 items-center justify-center rounded-2xl bg-[#E5484D]'><MaterialIcons
                                 name='delete' size={28} color='#fff'/></View>}
                             onSwipeableOpen={() => onDelete(() => ref.current?.close())}>
            <TouchableOpacity onPress={onEdit} accessibilityLabel={`Run ${item.score} metres. Tap to edit note`}
                              className='flex-row items-center rounded-2xl bg-[#1B2130] p-4'>
                <View className='flex-1'>
                    <View className='flex-row items-center'>
                        <Text className='text-xl font-display text-[#FFC933]'>{item.score} m</Text>
                        {!!item.coins && <Text className='ml-3 text-sm text-[#9AA3B5]'>● {item.coins}</Text>}
                        {item.hidden ? <View className='ml-3 rounded-md bg-[#F59E0B]/25 px-2 py-0.5'><Text
                            className='text-xs font-display text-[#F59E0B]'>HIDDEN</Text></View> : null}
                    </View>
                    <Text className='text-sm text-[#9AA3B5]'>{new Date(item.createdAt).toLocaleString()}</Text>
                    {!!item.note && <Text className='mt-1 text-[#F4F6FA]'>{item.note}</Text>}
                </View>
                <TouchableOpacity onPress={onFavorite}
                                  accessibilityLabel={item.favorite ? 'Remove favourite' : 'Mark as favourite'}
                                  className='h-11 w-11 items-center justify-center'>
                    <MaterialIcons name={item.favorite ? 'star' : 'star-border'} size={26}
                                   color={item.favorite ? '#FFC933' : '#9AA3B5'}/>
                </TouchableOpacity>
                <TouchableOpacity onPress={onHide}
                                  accessibilityLabel={item.hidden ? 'Show on leaderboard' : 'Hide from leaderboard'}
                                  className='h-11 w-11 items-center justify-center'>
                    <MaterialIcons name={item.hidden ? 'visibility-off' : 'visibility'} size={24}
                                   color={item.hidden ? '#F59E0B' : '#9AA3B5'}/>
                </TouchableOpacity>
            </TouchableOpacity>
        </ReanimatedSwipeable>
    )
}


function FilterChip({active, label, onPress}: { active: boolean; label: string; onPress: () => void }) {
    return (
        <TouchableOpacity onPress={onPress} accessibilityRole='button'
                          className={`mr-2 h-10 justify-center rounded-full px-4 ${active ? 'bg-[#FFC933]' : 'bg-[#1B2130]'}`}>
            <Text className={`font-display ${active ? 'text-[#12161F]' : 'text-[#F4F6FA]'}`}>{label}</Text>
        </TouchableOpacity>
    )
}

export default function MyScores() {
    const {
        myScores,
        fetchMyScores,
        updateNote,
        removeScore,
        toggleFavorite,
        toggleHidden,
        loading,
        error
    } = useScores();
    const {top, bottom} = useSafeAreaInsets()
    const [editing, setEditing] = useState<Score | null>(null);
    const [note, setNote] = useState('')
    const [filter, setFilter] = useState<'all' | 'fav'>('all');
    const [page, setPage] = useState(1)
    useFocusEffect(useCallback(() => {
        fetchMyScores()
    }, [fetchMyScores]))

    const list = useMemo(() => (filter === 'fav' ? myScores.filter(s => s.favorite) : myScores), [myScores, filter])
    const totalPages = Math.max(1, Math.ceil(list.length / PAGE_SIZE)), current = Math.min(page, totalPages)
    const pageItems = list.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE)

    const save = async () => {
        if (editing) {
            await updateNote(editing.id, note);
            showToast('success', 'Note saved')
        }
        setEditing(null)
    }

    const confirmDelete = (s: Score, close: () => void) => confirmDialog('Delete this run?', `${s.score} m`,
        async () => {
            await removeScore(s.id);
            showToast('success', 'Run deleted')
        }, {confirmText: 'Delete', destructive: true, onCancel: close})

    return (
        <View className='flex-1 px-5' style={{paddingTop: top + 16}}>
            <PageHeader title='My Runs'
                        description='Tap = note · Swipe left = delete · Star = favourite · Eye = leaderboard'/>
            <View className='mb-3 flex-row'>
                <FilterChip active={filter === 'all'} label={`All (${myScores.length})`} onPress={() => {
                    setFilter('all');
                    setPage(1)
                }}/>
                <FilterChip active={filter === 'fav'} label='★ Favourites' onPress={() => {
                    setFilter('fav');
                    setPage(1)
                }}/>
            </View>
            {error && <Text className='mb-2 text-[#FF8A8A]'>{error}</Text>}
            {loading && !myScores.length ? <SkeletonList/> : (
                <FlatList data={pageItems} keyExtractor={i => i.id} refreshing={loading} onRefresh={fetchMyScores}
                          contentContainerStyle={{paddingBottom: 100 + bottom}}
                          ListEmptyComponent={<EmptyState title={filter === 'fav' ? 'No favourites yet' : 'No runs yet'}
                                                          subtitle={filter === 'fav' ? 'Tap the star on a run to keep it here.' : 'Your runs will show up here after your first crash. Hit PLAY!'}/>}
                          ListFooterComponent={<Pagination page={current} totalPages={totalPages} setPage={setPage}/>}
                          renderItem={({item, index}) => (
                              <Animated.View entering={FadeInDown.delay(Math.min(index, 8) * 70)}>
                                  <RunRow item={item} onEdit={() => {
                                      setEditing(item);
                                      setNote(item.note)
                                  }} onDelete={close => confirmDelete(item, close)}
                                          onFavorite={() => toggleFavorite(item)} onHide={() => toggleHidden(item)}/>
                              </Animated.View>)}/>)}
            <Modal visible={!!editing} transparent animationType='slide' onRequestClose={() => setEditing(null)}>
                <View className='flex-1 justify-end bg-black/60'><View className='rounded-t-3xl bg-[#1B2130] p-6'>
                    <Text className='mb-3 text-lg font-display text-[#F4F6FA]'>Edit note</Text>
                    <TextInput value={note} onChangeText={setNote} maxLength={60} placeholder='e.g. new record!'
                               placeholderTextColor='#9AA3B5' className='rounded-xl bg-[#12161F] p-4 text-[#F4F6FA]'/>
                    <TouchableOpacity onPress={save} accessibilityRole='button'
                                      className='mt-4 items-center rounded-2xl bg-[#FFC933] py-4'><Text
                        className='font-display text-[#12161F]'>Save</Text></TouchableOpacity>
                    <TouchableOpacity onPress={() => setEditing(null)}
                                      className='mt-2 h-12 items-center justify-center'><Text
                        className='text-[#9AA3B5]'>Cancel</Text></TouchableOpacity>
                </View></View>
            </Modal>
        </View>
    )
}
