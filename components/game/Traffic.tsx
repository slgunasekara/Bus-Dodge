import { Canvas, Image, SkImage, useImage } from '@shopify/react-native-skia'
import { useDerivedValue } from 'react-native-reanimated'

// All other vehicles and coins are painted on ONE Skia canvas. No separate native view per vehicle,
// so React re-renders can't hide them or put them back at an old position.
type Item = { on: boolean; x: number; y: number }
type Size = { w: number; h: number }

function Sprite ({ i, items, image, w, h }: { i: number; items: { readonly value: Item[] }; image: SkImage | null } & Size) {
  'use no memo'
  const x = useDerivedValue(() => (items.value[i].on ? items.value[i].x - w / 2 : -1000))
  const y = useDerivedValue(() => (items.value[i].on ? items.value[i].y - h / 2 : -1000))
  return image ? <Image image={image} x={x} y={y} width={w} height={h} fit="fill" /> : null
}

export default function Traffic ({ obs, coins, sizes, coinSize, coinCount }: { obs: { readonly value: Item[] }; coins: { readonly value: Item[] }; sizes: Size[]; coinSize: number; coinCount: number }) {
  const coin = useImage(require('../../assets/vehicles/coin.png'))
  const v0 = useImage(require('../../assets/vehicles/v0.png')), v1 = useImage(require('../../assets/vehicles/v1.png'))
  const v2 = useImage(require('../../assets/vehicles/v2.png')), v3 = useImage(require('../../assets/vehicles/v3.png'))
  const v4 = useImage(require('../../assets/vehicles/v4.png')), v5 = useImage(require('../../assets/vehicles/v5.png'))
  const vehicles = [v0, v1, v2, v3, v4, v5]
  return (
    <Canvas pointerEvents="none" style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}>
      {Array.from({ length: coinCount }, (_, i) => <Sprite key={'c' + i} i={i} items={coins} image={coin} w={coinSize} h={coinSize} />)}
      {sizes.map((s, i) => <Sprite key={'v' + i} i={i} items={obs} image={vehicles[i]} w={s.w} h={s.h} />)}
    </Canvas>
  )
}
