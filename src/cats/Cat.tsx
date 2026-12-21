import type { Child } from 'hono/jsx'
import { coatColors, type CatName, withMarkings } from './coats'
import { ITEM_COLORS, Z, Z_SMALL } from './items'
import { colorPaths, type Grid, type Palette } from './pixels'
import {
  BLINK,
  BODY,
  FACE,
  KITTEN,
  KITTEN_BLINK,
  KITTEN_SLEEPING,
  LOAF,
  SLEEPING,
  SMILE,
  TAIL_DOWN,
  TAIL_UP,
} from './shapes'

// 猫と物の部品。どれも <svg> の中で使い、x・y はドットで数える。動きは motion.ts のクラスで付ける。

type Place = { x?: number; y?: number }
type CatProps = Place & { cat: CatName; delay?: number }

/** 動きのクラスを付ける。delay は動き出しをずらす秒数（並んだ猫がそろって動かないようにする） */
export const Moving = ({ by, delay = 0, children }: { by: string; delay?: number; children: Child }) => (
  <g class={by} style={`animation-delay:-${delay}s`}>
    {children}
  </g>
)

const Pixels = ({ rows, colors, x = 0, y = 0 }: Place & { rows: Grid; colors: Palette }) => (
  <g transform={`translate(${x} ${y})`}>
    {colorPaths(rows, colors).map(({ color, d }) => (
      <path fill={color} d={d} />
    ))}
  </g>
)

export const Item = ({ rows, ...place }: Place & { rows: Grid }) => (
  <Pixels rows={rows} colors={ITEM_COLORS} {...place} />
)

const Part = ({ rows, cat, ...place }: Place & { rows: Grid; cat: CatName }) => (
  <Pixels rows={rows} colors={coatColors(cat)} {...place} />
)

/** 顔（14×11）。ときどきまばたきする */
export const Face = ({ cat, delay = 0, smile = false, ...place }: CatProps & { smile?: boolean }) => (
  <>
    <Part rows={withMarkings(smile ? SMILE : FACE, cat)} cat={cat} {...place} />
    {!smile && (
      <Moving by="blink" delay={delay}>
        <Part rows={withMarkings(BLINK, cat)} cat={cat} {...place} />
      </Moving>
    )}
  </>
)

/** 座っている猫（16×16）。しっぽを振る */
export const Sitting = ({ cat, x = 0, y = 0, delay = 0, smile = false }: CatProps & { smile?: boolean }) => (
  <>
    <Moving by="first" delay={delay}>
      <Part rows={TAIL_UP} cat={cat} x={x + 12} y={y + 9} />
    </Moving>
    <Moving by="second" delay={delay}>
      <Part rows={TAIL_DOWN} cat={cat} x={x + 12} y={y + 9} />
    </Moving>
    <Part rows={BODY} cat={cat} x={x} y={y + 10} />
    <Face cat={cat} x={x} y={y} delay={delay} smile={smile} />
  </>
)

const Snore = ({ x, y, delay }: { x: number; y: number; delay: number }) => (
  <Moving by="float" delay={delay}>
    <Item rows={Z_SMALL} x={x} y={y + 5} />
    <Item rows={Z} x={x + 4} y={y} />
  </Moving>
)

/** 寝ている猫（20×11）。寝息は右上にはみ出す */
export const Sleeping = ({ cat, x = 0, y = 0, delay = 0 }: CatProps) => (
  <>
    <Part rows={LOAF} cat={cat} x={x + 2} y={y + 4} />
    <Part rows={withMarkings(SLEEPING, cat)} cat={cat} x={x} y={y} />
    <Snore x={x + 15} y={y - 6} delay={delay} />
  </>
)

/** 子猫の毛色。どの部屋の猫とも重ならない茶トラ */
const KITTEN_COAT: CatName = 'chatora'

/** 座っている子猫（10×12） */
export const Kitten = ({ x = 0, y = 0, delay = 0 }: Place & { delay?: number }) => (
  <>
    <Part rows={KITTEN} cat={KITTEN_COAT} x={x} y={y} />
    <Moving by="blink" delay={delay}>
      <Part rows={KITTEN_BLINK} cat={KITTEN_COAT} x={x + 2} y={y + 4} />
    </Moving>
  </>
)

/** 寝ている子猫（15×9） */
export const SleepingKitten = ({ x = 0, y = 0, delay = 0 }: Place & { delay?: number }) => (
  <>
    <Part rows={KITTEN_SLEEPING} cat={KITTEN_COAT} x={x} y={y} />
    <Snore x={x + 11} y={y - 7} delay={delay} />
  </>
)
