import React from 'react'
import {TouchableOpacity, Text, StyleSheet} from 'react-native'
import {MaterialIcons} from '@expo/vector-icons'

interface Props {
    icon: any
    title: string
    focused: boolean
    onPress: () => void
    onLayout?: (event: any) => void
}

export default function TabButton({
                                      icon,
                                      title,
                                      focused,
                                      onPress,
                                      onLayout
                                  }: Props) {
    return (
        <TouchableOpacity
            style={styles.container}
            onPress={onPress}
            onLayout={onLayout}
            activeOpacity={0.8}
        >
            <MaterialIcons name={icon} size={30} color='#fff'/>
            <Text style={[styles.label, focused && styles.labelFocused]}>
                {title}
            </Text>
        </TouchableOpacity>
    )
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingVertical: 5
    },
    label: {
        fontSize: 12,
        color: '#fff',
        fontWeight: '600'
    },
    labelFocused: {}
})
