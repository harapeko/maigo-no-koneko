import type { Grid, Palette } from './pixels'

/** 毛の色と模様。face は、顔の行ごとに毛の上へ重ねる模様 */
type Coat = { colors: Palette; face: Readonly<Record<number, string>> }

const BASE: Palette = {
  K: '#4a3a33',
  P: '#f59aa5',
  C: '#f9bcc0',
  E: '#33272a',
  e: '#6b5750',
}

/** 猫の毛色 */
export const COATS = {
  /** 茶トラ */
  chatora: {
    colors: { O: '#f4a64b', S: '#d97f27', M: '#fff4e2' },
    face: { 3: '.....SOSOS....', 4: '.....SOSO.....' },
  },
  /** 黒 */
  kuro: {
    colors: { O: '#4b4854', S: '#4b4854', M: '#5b5866', K: '#26232c', E: '#f6cf57', e: '#fff3c4' },
    face: {},
  },
  /** 白 */
  shiro: {
    colors: { O: '#ffffff', S: '#ffffff', M: '#ffffff' },
    face: {},
  },
  /** 三毛 */
  mike: {
    colors: { O: '#ffffff', S: '#f0a04a', T: '#54474a', M: '#ffffff' },
    face: { 1: '.SS........TT.', 2: '.SPS......TPT.', 3: '.SSSS....TTTT.', 4: '.SSSS.....TTT.', 5: '.SS........TT.' },
  },
  /** ハチワレ */
  hachiware: {
    colors: { O: '#55525f', S: '#ffffff', M: '#ffffff', E: '#1f1c24', K: '#2e2b35' },
    face: {
      4: '......SS......',
      5: '.....SSSS.....',
      6: '.....SSSS.....',
      7: '....SS..SS....',
      8: '..SSS....SSS..',
      9: '..SSS....SSS..',
    },
  },
  /** サバ */
  saba: {
    colors: { O: '#b9bfc6', S: '#838b96', M: '#ffffff' },
    face: { 3: '.....SOSOS....', 4: '.....SOSO.....' },
  },
  /** シャム */
  siam: {
    colors: { O: '#f7ead6', S: '#8a6a58', M: '#8a6a58', E: '#4a90c9', e: '#2f6f9e' },
    face: {
      1: '.SS........SS.',
      2: '.SPS......SPS.',
      5: '......SS......',
      6: '.....SSSS.....',
      7: '....SS..SS....',
      8: '....S....S....',
      9: '.....S..S.....',
    },
  },
  /** クリーム */
  cream: {
    colors: { O: '#f8dcae', S: '#e9bd7d', M: '#fffaf0' },
    face: { 3: '.....SOSOS....', 4: '.....SOSO.....' },
  },
} satisfies Record<string, Coat>

export type CatName = keyof typeof COATS

export const coatColors = (cat: CatName): Palette => ({ ...BASE, ...COATS[cat].colors })

/** 模様を重ねられる文字（毛・ほお・口もと）。輪郭と目と鼻には重ねない */
const FUR = new Set(['O', 'C', 'M'])

/** 顔に毛の模様を重ねる */
export const withMarkings = (face: Grid, cat: CatName): Grid => {
  const markings: Coat['face'] = COATS[cat].face
  return face.map((row, y) =>
    [...row]
      .map((letter, x) => {
        const mark = markings[y]?.[x] ?? '.'
        return mark !== '.' && FUR.has(letter) ? mark : letter
      })
      .join(''),
  )
}
