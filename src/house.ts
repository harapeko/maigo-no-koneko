// 夜の家の地図と文。今いる場所・鈴・残りの手数は、すべて URL で表す（どこにも保存しない）。

/** 朝までの手数。鈴を持たずに押し入れへ先に行っても（13手）、間に合う数 */
export const MOVES = 15

type Speech = { cat: string; says: string }
type RoomText = { name: string; exits: readonly RoomId[]; see?: string; speech?: Speech }

export type RoomId = 'genkan' | 'rouka' | 'ima' | 'daidokoro' | 'engawa' | 'shinshitsu' | 'oshiire'

export const ROOMS: Readonly<Record<RoomId, RoomText>> = {
  genkan: {
    name: '玄関',
    exits: ['rouka'],
    speech: { cat: '白猫のお母さんがいる。', says: '子猫がいないの。朝までに探してほしい。家の中にいると思う' },
  },
  rouka: {
    name: 'ろうか',
    exits: ['ima', 'daidokoro', 'shinshitsu', 'genkan'],
    speech: { cat: 'サバ猫が座っている。', says: 'あの子は、暗くて狭い所が好きだよ' },
  },
  ima: {
    name: '居間',
    exits: ['engawa', 'rouka'],
    speech: { cat: '三毛猫が座っている。', says: 'えんがわに鈴が落ちてた。あの子の鈴だと思う' },
  },
  daidokoro: {
    name: '台所',
    exits: ['engawa', 'rouka'],
    speech: { cat: '黒猫がいる。', says: 'さっき、えんがわで鈴の音がしたよ' },
  },
  engawa: {
    name: 'えんがわ',
    exits: ['ima', 'daidokoro'],
    speech: { cat: 'クリーム色の猫がいる。', says: 'あの子は、鈴を鳴らすと出てくるよ' },
  },
  shinshitsu: {
    name: '寝室',
    exits: ['oshiire', 'rouka'],
    speech: { cat: 'シャム猫がいる。', says: '押し入れの中で、何か動いてる' },
  },
  oshiire: {
    name: '押し入れ',
    exits: ['shinshitsu'],
    see: '暗くて見えない。奥に何かいるけれど、呼んでも出てこない。',
  },
}

/** 今の場所・鈴を持っているか・朝までの残りの手数 */
export type State = { room: RoomId; bell: boolean; left: number }
export type Move = { label: string; to: string }

export const START: State = { room: 'genkan', bell: false, left: MOVES }
export const MORNING = '/asa'

export const statePath = ({ room, bell, left }: State) => `/yoru/${left}-${room}${bell ? '-suzu' : ''}`
export const foundPath = (left: number) => `/mitsuketa/${left}`

/** 1手進んだあとの行き先。残りがなくなれば朝になる */
const after = (state: State): string => (state.left === 0 ? MORNING : statePath(state))

/** 今いる所で選べること。どれを選んでも残りが1手減るので、15手までに必ず終わる */
export const nextStates = ({ room, bell, left }: State): { label: string; state: State }[] => [
  ...(room === 'engawa' && !bell ? [{ label: '鈴を拾う', state: { room, bell: true, left: left - 1 } }] : []),
  ...ROOMS[room].exits.map((exit) => ({
    label: `${ROOMS[exit].name}へ行く`,
    state: { room: exit, bell, left: left - 1 },
  })),
]

export const canRing = ({ room, bell }: State) => room === 'oshiire' && bell

export const moves = (state: State): Move[] => [
  ...(canRing(state) ? [{ label: '鈴を鳴らす', to: foundPath(state.left - 1) }] : []),
  ...nextStates(state).map(({ label, state: next }) => ({ label, to: after(next) })),
]

/** はじめから進んで着ける状態をすべて集める */
export const reachableStates = (): State[] => {
  const found = new Map([[statePath(START), START]])
  // Map は、回しているあいだに足した分も続けて回る
  for (const state of found.values()) {
    for (const { state: next } of nextStates(state)) {
      if (next.left > 0) found.set(statePath(next), next)
    }
  }
  return [...found.values()]
}
