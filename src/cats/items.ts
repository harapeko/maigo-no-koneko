import { grid, type Palette } from './pixels'

// 家の中に置く物

export const ITEM_COLORS: Palette = {
  K: '#4a3a33',
  W: '#ffffff',
  w: '#f1e7dc',
  G: '#3f8f6b',
  R: '#f08a94',
  r: '#d9606e',
  B: '#8cc3e0',
  b: '#5b9cc2',
  Y: '#f7cf5e',
  y: '#d9a032',
  N: '#d7a56c',
  n: '#b98450',
  L: '#e9c290',
  D: '#8d7a70',
  F: '#f7b7c6',
  V: '#b7a3dc',
  m: '#e6cf7c',
  M: '#f9eaa8',
}

/** 鈴 */
export const BELL = grid(`
...RR...
..KKKK..
.KYYYYK.
KYWYYYyK
KYYYYYyK
KKKKKKKK
KYYKKYyK
.KYKKyK.
..KKKK..
`)

/** 毛糸玉 */
export const YARN = grid(`
..KKKKK......
.KRRrRRK.....
KRrRRrRRK....
KrRRrRRrK....
KRRrRRrRK....
KRrRRrRRKr...
.KrRRrRK..rr.
..KKKKK.....r
`)

/** 魚 */
export const FISH = grid(`
...KKKK...KK
.KKBBBBKKKBK
KBKBBBBbBBbK
KBBBBBbBBBbK
.KKBBBBKKKBK
...KKKK...KK
`)

/** お茶 */
export const CUP = grid(`
KKKKKKKKK..
KnnnnnnnKK.
KWWWWWWWK.K
KWRWRWWWK.K
KWRRRWWWKK.
KWWRWWWWK..
.KWWWWWK...
..KKKKK....
`)

export const STEAM = grid(`
D..D
.D.D
D..D
`)

/** やかん */
export const KETTLE = grid(`
....KKKK....
...K....K...
...K....K...
.KKKKKKKKKK.
KKbBBBBBBbK.
KBBWBBBBBbKK
.KBBBBBBBbK.
.KBBBBBBbbK.
..KKKKKKKK..
`)

/** くつ */
export const SHOES = grid(`
KKKK....KKKK....
KRRK....KRRK....
KRRKKKK.KRRKKKK.
KRRRWRRKKRRRWRRK
KwwwwwwKKwwwwwwK
KKKKKKKKKKKKKKKK
`)

/** ハート */
export const HEART = grid(`
R.R
RRR
.R.
`)

/** 花 */
export const FLOWER = grid(`
.F.
FYF
.F.
.G.
`)

/** 月 */
export const MOON = grid(`
...MMMM...
..MMMMMM..
.MMMMMmMM.
MMMmMMMMMM
MMMMMMMMMM
MMMMMMMmMM
MMmMMMMMMM
.MMMMMMMM.
..MMmMMM..
...MMMM...
`)

/** 寝息 */
export const Z = grid(`
VVVV
..V.
.V..
VVVV
`)

export const Z_SMALL = grid(`
VVV
.V.
VVV
`)
