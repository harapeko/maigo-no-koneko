import { describe, expect, it } from 'bun:test'
import { ENDLESS_ENTRANCE, endlessPages, PROBES, redirects } from './endless'
import { sitePages } from './pages'
import { pictures } from './pictures'

const pages = endlessPages()
const links = (body: string) => [...body.matchAll(/<a href="([^"]+)"/g)].map(([, to = '']) => to)

/** 終わりがないので、確かめるのは途中まで（25周目の終わり） */
const TRIED_MOVES = 300

describe('終わらない夜', () => {
  it('途中まで進んでも、次に開くページがある', () => {
    let path = ENDLESS_ENTRANCE
    for (let move = 0; move < TRIED_MOVES; move++) {
      const next = links(pages.get(path) ?? '')
      expect(next.length).toBeGreaterThan(0)
      path = next[move % next.length] ?? ''
    }
    expect(path).toStartWith(`${ENDLESS_ENTRANCE}/025-11-`)
  })

  it('どのページにもリンクがあり、その先のページと絵のファイルもある（最後の周も止まらない）', () => {
    const files = pictures()
    for (const body of pages.values()) {
      expect(links(body).length).toBeGreaterThan(0)
      for (const to of links(body)) expect(pages.has(to)).toBe(true)
      expect(files.has(/<img class="scene" src="([^"]+)"/.exec(body)?.[1] ?? '')).toBe(true)
    }
  })

  it('猫は、今いる部屋の名前を行き先に言わない', () => {
    for (const body of pages.values()) {
      const room = /<h1>([^<]+)<\/h1>/.exec(body)?.[1] ?? ''
      expect(body).not.toContain(`。${room}へ行ったみたい`)
      expect(body).not.toContain(`足音が${room}のほうへ`)
      expect(body).not.toContain(`さっき、${room}で声`)
    }
  })

  it('招いた AI の遊びとは、互いにリンクしない', () => {
    const game = sitePages()
    for (const body of game.values()) expect(body).not.toContain(ENDLESS_ENTRANCE)
    for (const body of pages.values()) {
      for (const to of links(body)) expect(game.has(to)).toBe(false)
    }
  })

  it('入口で、終わりがないことと、ファイルがないことを伝える', () => {
    expect(pages.get(ENDLESS_ENTRANCE)).toContain('終わりのない遊びです')
    expect(pages.get(ENDLESS_ENTRANCE)).toContain('このサイトにはありません')
  })

  it('探りに来た URL だけを送る。/.well-known/ は送らない', () => {
    expect(redirects()).toContain(`/.env ${ENDLESS_ENTRANCE} 302\n`)
    expect(redirects()).not.toContain('.well-known')
    const splats = PROBES.map((path) => path.endsWith('*'))
    expect(splats).toStrictEqual(splats.toSorted((a, b) => Number(a) - Number(b)))
  })

  it('robots.txt を守る相手は、招いた AI も入れない', async () => {
    const robots = await Bun.file(`${import.meta.dir}/robots.txt`).text()
    const invited = robots.split('\n\n').find((group) => group.includes('Claude-User')) ?? ''
    expect(invited).toContain(`Disallow: ${ENDLESS_ENTRANCE}`)
  })
})
