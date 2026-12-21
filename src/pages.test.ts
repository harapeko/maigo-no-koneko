import { describe, expect, it } from 'bun:test'
import { MORNING, MOVES, moves, reachableStates, START, statePath } from './house'
import { sitePages } from './pages'
import { pictures } from './pictures'

const pages = sitePages()
const links = (body: string) => [...body.matchAll(/<a href="([^"]+)"/g)].map(([, to = '']) => to)
const isEnd = (path: string) => path === MORNING || path.startsWith('/mitsuketa/')

/** はじめから、選ぶ言葉の順に進んだときに着く URL */
const play = (labels: string[]) => {
  let path = statePath(START)
  for (const label of labels) {
    const state = reachableStates().find((one) => statePath(one) === path)
    const move = state && moves(state).find((one) => one.label === label)
    if (!move) throw new Error(`${path} で「${label}」は選べない`)
    path = move.to
  }
  return path
}

describe('夜の家', () => {
  it('どのリンクの先にもページがある', () => {
    const missing = [...pages.values()].flatMap(links).filter((to) => !pages.has(to))
    expect(missing).toStrictEqual([])
  })

  it('どの部屋でも、選ぶと残りが1手減るか、終わりになる', () => {
    for (const state of reachableStates()) {
      const next = moves(state)
      expect(next.length).toBeGreaterThan(0)
      for (const { to } of next) {
        expect(isEnd(to) || to.startsWith(`/yoru/${state.left - 1}-`)).toBe(true)
      }
    }
  })

  it('終わりのページには、続きのリンクがない', () => {
    const ends = [...pages].filter(([path]) => isEnd(path))
    expect(ends.length).toBeGreaterThan(1)
    for (const [, body] of ends) expect(links(body)).toStrictEqual([])
  })

  it('ヒントのとおりに進むと、9手で見つかる', () => {
    const route = ['ろうかへ行く', '居間へ行く', 'えんがわへ行く', '鈴を拾う', '居間へ行く']
    const rest = ['ろうかへ行く', '寝室へ行く', '押し入れへ行く', '鈴を鳴らす']
    expect(play([...route, ...rest])).toBe(`/mitsuketa/${MOVES - 9}`)
  })

  it('鈴を持たずに押し入れへ先に行っても、間に合う', () => {
    const detour = ['ろうかへ行く', '寝室へ行く', '押し入れへ行く', '寝室へ行く', 'ろうかへ行く']
    const bell = ['台所へ行く', 'えんがわへ行く', '鈴を拾う', '台所へ行く', 'ろうかへ行く']
    expect(play([...detour, ...bell, '寝室へ行く', '押し入れへ行く', '鈴を鳴らす'])).toBe(`/mitsuketa/${MOVES - 13}`)
  })

  it('同じ所を行き来しても、朝になって終わる', () => {
    const steps = Array.from({ length: MOVES }, (_, i) => (i % 2 === 0 ? 'ろうかへ行く' : '玄関へ行く'))
    expect(play(steps)).toBe(MORNING)
  })

  it('1ページの HTML は 2,000 文字まで（読む AI の費用を増やさない）', () => {
    const longest = Math.max(...[...pages.values()].map((body) => body.length))
    expect(longest).toBeLessThanOrEqual(2000)
  })

  it('どの絵のファイルもあり、絵がなくても読めるよう alt は空にする', () => {
    const files = pictures()
    for (const body of pages.values()) {
      const images = body.match(/<img [^>]*>/g) ?? []
      expect(images.length).toBeGreaterThan(0)
      for (const image of images) {
        expect(image).toContain('alt=""')
        expect(files.has(/src="([^"]+)"/.exec(image)?.[1] ?? '')).toBe(true)
      }
    }
  })

  it('えんがわの絵の鈴は、拾うと消える', () => {
    expect(pages.get('/yoru/12-engawa')).toContain('/e/engawa.svg')
    expect(pages.get('/yoru/11-engawa-suzu')).toContain('/e/engawa-suzu.svg')
  })
})
