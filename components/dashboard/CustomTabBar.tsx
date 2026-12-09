import React, {useEffect, useState} from 'react'
import {View, StyleSheet, Animated, LayoutChangeEvent} from 'react-native'
import {BlurView} from 'expo-blur'
import {router} from 'expo-router'
import {useSafeAreaInsets} from 'react-native-safe-area-context'
import TabButton from './TabButton'
import ActiveIndicator from './ActiveIndicator'

interface Tab {
    name: string
    icon: string
    title: string
}

interface Props {
    state: any
    tabs: Tab[]
}

export default function CustomTabBar({state, tabs}: Props) {
    const {bottom} = useSafeAreaInsets()   // the phone's own navigation bar (edge-to-edge): the tab bar must sit above it
    const [translateX] = useState(() => new Animated.Value(0))   // created once (the lint does not allow reading a ref while rendering)
    const [tabWidths, setTabWidths] = useState<number[]>([])

    const onTabLayout = (index: number) => (event: LayoutChangeEvent) => {
        const width = event.nativeEvent.layout.width
        setTabWidths(prev => {
            const newWidths = [...prev]
            newWidths[index] = width
            return newWidths
        })
    }

    useEffect(() => {
        if (tabWidths.length === tabs.length) {
            const offset = tabWidths
                .slice(0, state.index)
                .reduce((acc, w) => acc + w, 0)
            Animated.spring(translateX, {
                toValue: offset,
                useNativeDriver: true
            }).start()
        }
    }, [state.index, tabWidths, tabs.length, translateX])

    return (
        <View style={[styles.tabBarStyle, {bottom: 5 + bottom}]}>
            <BlurView intensity={50} tint="dark" style={StyleSheet.absoluteFill}/>
            {tabWidths.length === tabs.length && (
                <ActiveIndicator
                    width={tabWidths[state.index]}
                    translateX={translateX}
                />
            )}
            <View style={styles.tabButtonsWrapper}>
                {tabs.map((tab, index) => (
                    <TabButton
                        key={tab.name}
                        icon={tab.icon}
                        title={tab.title}
                        focused={state.index === index}
                        onPress={() => router.navigate(`/(dashboard)/${tab.name}` as never)}
                        onLayout={onTabLayout(index)}
                    />
                ))}
            </View>
        </View>
    )
}

const styles = StyleSheet.create({
    tabBarStyle: {
        position: 'absolute',
        bottom: 5,
        left: 10,
        right: 10,
        borderRadius: 50,
        overflow: 'hidden',
        height: 60,
        shadowColor: '#000',
        shadowOffset: {width: 0, height: 10},
        shadowOpacity: 0.08,
        shadowRadius: 10,
        elevation: 10,
        padding: 4,
        backgroundColor: 'transparent'
    },
    tabButtonsWrapper: {flex: 1, flexDirection: 'row'}
})
