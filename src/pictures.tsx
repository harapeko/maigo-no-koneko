import type { Child } from 'hono/jsx'
import { Face, Item, Kitten, Moving, Sitting, Sleeping, SleepingKitten } from './cats/Cat'
import { BELL, CUP, FISH, FLOWER, HEART, KETTLE, MOON, SHOES, STEAM, YARN } from './cats/items'
import { MOTION } from './cats/motion'
import type { RoomId, State } from './house'

// 部屋ごとの絵。1つずつ SVG のファイルにして <img> で出す（HTML に入れると、読む AI の費用が増える）。
// 座標はドット。スマホでは左右が切れるので、猫と大事な物は x が 16〜124 の間に置く。

/** 絵の大きさ（ドット）。4倍で、本文の幅（560px）になる */
export const SIZE = { width: 140, height: 64 }
/** 床の始まる高さ。猫はここに座る */
const FLOOR = 52
const SEAT = FLOOR + 4 - 16

type Box = { x: number; y: number; w: number; h: number; c: string }
const Rect = ({ x, y, w, h, c }: Box) => <rect x={x} y={y} width={w} height={h} fill={c} />

export const NIGHT = '#141a38'
const WALL = '#3a4170'
const WOOD = '#8a6450'
const WOOD_DARK = '#6b4a3d'
const PAPER = '#e9e0cf'
const LIGHT = '#f7cf5e'
const DARK = '#12142a'

const STARS = [3, 17, 31, 44, 58, 71, 83, 97, 110, 126, 135]
const Stars = ({ below }: { below: number }) => (
  <>
    {STARS.map((x, i) => (
      <Moving by="twinkle" delay={i * 0.7}>
        <Rect x={x} y={2 + ((i * 7) % below)} w={1} h={1} c="#fff3c4" />
      </Moving>
    ))}
  </>
)

/** 壁と床 */
const Room = ({ children }: { children: Child }) => (
  <>
    <Rect x={0} y={0} w={SIZE.width} h={FLOOR} c={WALL} />
    <Rect x={0} y={4} w={SIZE.width} h={1} c="#4a5288" />
    <Rect x={0} y={FLOOR - 3} w={SIZE.width} h={3} c="#2b3157" />
    <Rect x={0} y={FLOOR} w={SIZE.width} h={12} c={WOOD} />
    <Rect x={0} y={FLOOR + 5} w={SIZE.width} h={1} c={WOOD_DARK} />
    {[12, 48, 90, 122].map((x) => (
      <Rect x={x} y={FLOOR} w={1} h={5} c={WOOD_DARK} />
    ))}
    {[30, 70, 106].map((x) => (
      <Rect x={x} y={FLOOR + 6} w={1} h={6} c={WOOD_DARK} />
    ))}
    {children}
  </>
)

/** 月の見える窓（30×24） */
const MoonWindow = ({ x, y }: { x: number; y: number }) => (
  <>
    <Rect x={x} y={y} w={30} h={24} c={WOOD_DARK} />
    <Rect x={x + 2} y={y + 2} w={26} h={20} c={NIGHT} />
    <Rect x={x + 5} y={y + 15} w={1} h={1} c="#fff3c4" />
    <Rect x={x + 23} y={y + 17} w={1} h={1} c="#fff3c4" />
    <Rect x={x + 6} y={y + 5} w={1} h={1} c="#fff3c4" />
    <Item rows={MOON} x={x + 16} y={y + 4} />
    <Rect x={x + 14} y={y + 2} w={2} h={20} c={WOOD_DARK} />
    <Rect x={x - 1} y={y + 24} w={32} h={2} c={WOOD} />
  </>
)

/** ふすま（18×40）。gap は右に開いているすき間 */
const Fusuma = ({ x, gap = 0 }: { x: number; gap?: number }) => (
  <>
    <Rect x={x - 1} y={10} w={20} h={42} c={WOOD_DARK} />
    <Rect x={x} y={12} w={18} h={40} c={DARK} />
    <Rect x={x} y={12} w={18 - gap} h={40} c={PAPER} />
    <Rect x={x} y={40} w={18 - gap} h={12} c="#b7a3dc" />
    <Rect x={x + 13 - gap} y={30} w={2} h={3} c={WOOD_DARK} />
  </>
)

/** あんどん（11×18） */
const Lamp = ({ x, y }: { x: number; y: number }) => (
  <>
    <Rect x={x - 4} y={y - 3} w={19} h={20} c="#5a5a82" />
    <Rect x={x} y={y} w={11} h={18} c={WOOD_DARK} />
    <Rect x={x + 1} y={y + 1} w={9} h={14} c={LIGHT} />
    <Rect x={x + 3} y={y + 4} w={5} h={8} c="#fff3c4" />
    <Rect x={x + 5} y={y + 1} w={1} h={14} c={WOOD_DARK} />
  </>
)

/** 庭の夜空と草（えんがわと、朝で使う） */
const Garden = ({ sky, grass, tuft, children }: { sky: string; grass: string; tuft: string; children: Child }) => (
  <>
    <Rect x={0} y={0} w={SIZE.width} h={40} c={sky} />
    {children}
    <Rect x={0} y={34} w={SIZE.width} h={10} c={grass} />
    {Array.from({ length: 24 }, (_, i) => (
      <Rect x={i * 6 + (i % 2)} y={33} w={2} h={1} c={tuft} />
    ))}
    {[14, 38, 66, 97, 121].map((x, i) => (
      <Item rows={FLOWER} x={x} y={34 + (i % 2)} />
    ))}
    <Rect x={0} y={42} w={SIZE.width} h={22} c={WOOD} />
    <Rect x={0} y={42} w={SIZE.width} h={1} c="#b98450" />
    <Rect x={0} y={49} w={SIZE.width} h={1} c={WOOD_DARK} />
    <Rect x={0} y={57} w={SIZE.width} h={1} c={WOOD_DARK} />
    <Rect x={4} y={0} w={4} h={42} c={WOOD_DARK} />
    <Rect x={132} y={0} w={4} h={42} c={WOOD_DARK} />
  </>
)

const Engawa = ({ bell }: { bell: boolean }) => (
  <>
    <Garden sky={NIGHT} grass="#2f5a4e" tuft="#3f8f6b">
      <Stars below={26} />
      <Item rows={MOON} x={100} y={5} />
    </Garden>
    <Sitting cat="cream" x={42} y={40} delay={0.8} />
    {bell && <Item rows={BELL} x={82} y={47} />}
  </>
)

/** 玄関。お母さんが待っている所と、子猫を連れて帰る所 */
const Genkan = ({ children }: { children: Child }) => (
  <Room>
    <Rect x={84} y={8} w={34} h={44} c={WOOD_DARK} />
    <Rect x={86} y={10} w={30} h={42} c="#a8785c" />
    <Rect x={90} y={14} w={22} h={14} c={NIGHT} />
    <Rect x={100} y={14} w={2} h={14} c={WOOD_DARK} />
    <Rect x={94} y={18} w={1} h={1} c="#fff3c4" />
    <Rect x={107} y={22} w={1} h={1} c="#fff3c4" />
    <Rect x={111} y={34} w={2} h={4} c={LIGHT} />
    <Rect x={80} y={FLOOR} w={42} h={12} c="#7d7f98" />
    <Rect x={78} y={FLOOR} w={2} h={12} c={WOOD_DARK} />
    <Item rows={SHOES} x={92} y={55} />
    <Lamp x={20} y={34} />
    {children}
  </Room>
)

const ROOM_PICTURES: Readonly<Record<Exclude<RoomId, 'engawa'>, Child>> = {
  genkan: (
    <Genkan>
      <Sitting cat="shiro" x={48} y={SEAT} delay={0.4} />
    </Genkan>
  ),
  rouka: (
    <Room>
      <Fusuma x={18} />
      <Fusuma x={61} />
      <Fusuma x={104} />
      <Lamp x={44} y={34} />
      <Sitting cat="saba" x={84} y={SEAT} delay={1.3} />
    </Room>
  ),
  ima: (
    <Room>
      <MoonWindow x={22} y={9} />
      <Rect x={66} y={40} w={50} h={3} c="#b98450" />
      <Rect x={66} y={43} w={50} h={1} c={WOOD_DARK} />
      <Rect x={70} y={44} w={4} h={12} c={WOOD_DARK} />
      <Rect x={108} y={44} w={4} h={12} c={WOOD_DARK} />
      <Item rows={CUP} x={92} y={32} />
      <Moving by="first">
        <Item rows={STEAM} x={95} y={27} />
      </Moving>
      <Item rows={YARN} x={80} y={52} />
      <Rect x={36} y={55} w={24} h={4} c="#d9606e" />
      <Rect x={38} y={59} w={20} h={1} c="#a94453" />
      <Sitting cat="mike" x={40} y={SEAT + 1} delay={2.1} />
    </Room>
  ),
  daidokoro: (
    <Room>
      <Rect x={18} y={14} w={22} h={38} c="#c9d4df" />
      <Rect x={18} y={28} w={22} h={1} c="#8d9aab" />
      <Rect x={36} y={20} w={2} h={6} c="#8d9aab" />
      <Rect x={36} y={32} w={2} h={8} c="#8d9aab" />
      <Rect x={72} y={34} w={54} h={3} c="#d7dbe6" />
      <Rect x={72} y={37} w={54} h={15} c="#a8785c" />
      <Rect x={90} y={37} w={1} h={15} c={WOOD_DARK} />
      <Rect x={108} y={37} w={1} h={15} c={WOOD_DARK} />
      <Rect x={76} y={14} w={46} h={2} c={WOOD_DARK} />
      <Rect x={80} y={9} w={5} h={5} c="#f08a94" />
      <Rect x={88} y={7} w={4} h={7} c="#8cc3e0" />
      <Rect x={95} y={10} w={7} h={4} c="#e9e0cf" />
      <Item rows={KETTLE} x={78} y={25} />
      <Rect x={100} y={33} w={16} h={1} c="#ffffff" />
      <Item rows={FISH} x={102} y={27} />
      <Sitting cat="kuro" x={48} y={SEAT} delay={3.2} />
    </Room>
  ),
  shinshitsu: (
    <Room>
      <Fusuma x={90} gap={5} />
      <Fusuma x={109} />
      <MoonWindow x={20} y={9} />
      <Rect x={16} y={50} w={48} h={9} c="#8cc3e0" />
      <Rect x={16} y={57} w={48} h={2} c="#5b9cc2" />
      <Rect x={30} y={50} w={3} h={7} c="#ffffff" />
      <Rect x={17} y={47} w={12} h={5} c="#ffffff" />
      <Sitting cat="siam" x={68} y={SEAT} delay={2.6} />
    </Room>
  ),
  oshiire: (
    <>
      <Rect x={0} y={0} w={SIZE.width} h={SIZE.height} c={DARK} />
      <Rect x={0} y={30} w={SIZE.width} h={3} c="#2a2236" />
      <Rect x={20} y={14} w={44} h={7} c="#262c4e" />
      <Rect x={18} y={21} w={48} h={9} c="#30375f" />
      <Rect x={84} y={16} w={26} h={14} c="#33293a" />
      <Rect x={84} y={16} w={26} h={3} c="#403446" />
      <Rect x={22} y={44} w={26} h={16} c="#33293a" />
      <Rect x={22} y={44} w={26} h={3} c="#403446" />
      <Rect x={0} y={60} w={SIZE.width} h={4} c="#2a2236" />
      <Moving by="peek">
        {[82, 90].map((x) => (
          <>
            <Rect x={x + 1} y={48} w={3} h={5} c={LIGHT} />
            <Rect x={x} y={49} w={5} h={3} c={LIGHT} />
            <Rect x={x + 2} y={49} w={1} h={3} c={DARK} />
          </>
        ))}
      </Moving>
    </>
  ),
}

/** 入口。屋根の上に、家の猫が並ぶ */
const Roof = () => (
  <>
    <Rect x={0} y={0} w={SIZE.width} h={SIZE.height} c={NIGHT} />
    <Stars below={18} />
    <Item rows={MOON} x={106} y={3} />
    {(['shiro', 'saba', 'mike', 'kuro', 'cream', 'siam'] as const).map((cat, i) => (
      <Sitting cat={cat} x={15 + i * 19} y={22} delay={i * 0.8} />
    ))}
    <Rect x={0} y={38} w={SIZE.width} h={2} c="#7d86b8" />
    <Rect x={0} y={40} w={SIZE.width} h={10} c="#4f5891" />
    {Array.from({ length: 18 }, (_, i) => (
      <Rect x={i * 8 + 3} y={42} w={5} h={1} c="#3a4170" />
    ))}
    {Array.from({ length: 18 }, (_, i) => (
      <Rect x={i * 8 - 1} y={46} w={5} h={1} c="#3a4170" />
    ))}
    <Rect x={0} y={50} w={SIZE.width} h={14} c="#8a6450" />
    <Rect x={0} y={50} w={SIZE.width} h={2} c={WOOD_DARK} />
    {[24, 64, 104].map((x) => (
      <>
        <Rect x={x} y={55} w={14} h={9} c={LIGHT} />
        <Rect x={x + 6} y={55} w={1} h={9} c={WOOD_DARK} />
      </>
    ))}
  </>
)

const Found = () => (
  <Genkan>
    <Sitting cat="shiro" x={40} y={SEAT} delay={0.4} smile />
    <Kitten x={58} y={SEAT + 4} delay={1.5} />
    <Item rows={BELL} x={70} y={48} />
    <Moving by="float">
      <Item rows={HEART} x={54} y={30} />
      <Item rows={HEART} x={61} y={25} />
    </Moving>
  </Genkan>
)

const Morning = () => (
  <>
    <Garden sky="#bfe3f2" grass="#8fc97f" tuft="#5fa860">
      <Rect x={98} y={6} w={10} h={14} c={LIGHT} />
      <Rect x={96} y={8} w={14} h={10} c={LIGHT} />
      <Rect x={26} y={9} w={16} h={3} c="#ffffff" />
      <Rect x={30} y={7} w={8} h={2} c="#ffffff" />
      <Rect x={70} y={15} w={14} h={3} c="#ffffff" />
    </Garden>
    <Sleeping cat="shiro" x={44} y={45} delay={0.5} />
    <SleepingKitten x={68} y={47} delay={1.8} />
  </>
)

const picture = (scene: Child, { width, height } = SIZE, scale = 4) =>
  (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={width * scale}
      height={height * scale}
      viewBox={`0 0 ${width} ${height}`}
      shape-rendering="crispEdges"
    >
      <style>{MOTION}</style>
      {scene}
    </svg>
  ).toString()

/** えんがわだけは、鈴が落ちているかどうかで絵が変わる */
export const roomPicture = ({ room, bell }: Pick<State, 'room' | 'bell'>) =>
  room === 'engawa' && bell ? '/e/engawa-suzu.svg' : `/e/${room}.svg`

export const ENTRANCE_PICTURE = '/e/iriguchi.svg'
export const FOUND_PICTURE = '/e/mitsuketa.svg'
export const MORNING_PICTURE = '/e/asa.svg'
export const BELL_PICTURE = '/e/suzu.svg'
export const ICON = '/e/icon.svg'

/** URL のパスと SVG の組 */
export const pictures = (): Map<string, string> =>
  new Map([
    ...Object.entries(ROOM_PICTURES).map(([room, scene]): [string, string] => [`/e/${room}.svg`, picture(scene)]),
    [roomPicture({ room: 'engawa', bell: false }), picture(<Engawa bell />)],
    [roomPicture({ room: 'engawa', bell: true }), picture(<Engawa bell={false} />)],
    [ENTRANCE_PICTURE, picture(<Roof />)],
    [FOUND_PICTURE, picture(<Found />)],
    [MORNING_PICTURE, picture(<Morning />)],
    [BELL_PICTURE, picture(<Item rows={BELL} />, { width: 8, height: 9 }, 3)],
    [ICON, picture(<Face cat="chatora" x={1} y={2} />, { width: 16, height: 16 })],
  ])
