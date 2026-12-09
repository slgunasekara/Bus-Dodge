import React from 'react'
import {Animated, StyleSheet} from 'react-native'

interface Props {
    width: number
    translateX: Animated.Value
}

export default function ActiveIndicator({width, translateX}: Props) {
    return (
        <Animated.View
            style={[styles.indicator, {width, transform: [{translateX}]}]}
        />
    )
}

const styles = StyleSheet.create({
    indicator: {
        position: 'absolute',
        top: 4,
        bottom: 4,
        borderRadius: 50,
        backgroundColor: 'rgba(255,255,255,0.2)',
        marginHorizontal: 4
    }
})
