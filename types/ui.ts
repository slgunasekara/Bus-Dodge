import type { ComponentRef } from 'react'
import type { TextInput } from 'react-native'

// the instance type of a TextInput (for refs + .focus()); React Native 0.88 changed how TextInput is typed
export type TextInputRef = ComponentRef<typeof TextInput>
