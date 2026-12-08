import React, { useEffect, useState } from 'react'
import { StyleProp, Text, TextStyle } from 'react-native'

// A number that counts up from 0 to `value`
export default function CountUp ({ value, duration = 900, suffix = '', className, style }: { value: number; duration?: number; suffix?: string; className?: string; style?: StyleProp<TextStyle> }) {
  const [n, setN] = useState(0)
  useEffect(() => {
    const start = Date.now()
    const id = setInterval(() => {
      const t = Math.min(1, (Date.now() - start) / duration)
      setN(Math.round(value * (1 - Math.pow(1 - t, 3))))   // ease-out
      if (t >= 1) clearInterval(id)
    }, 30)
    return () => clearInterval(id)
  }, [value, duration])
  return <Text className={className} style={style}>{n}{suffix}</Text>
}
