import { describe, expect, it } from 'bun:test'
import { siteFiles } from '../scripts/files'
import { ICON_IMAGE, SITE_IMAGE } from './pages'
import { SITE_URL } from './probes'

const files = await siteFiles()
const text = (name: string) => String(files.get(name))
const pages = [...files.keys()].filter((name) => name.endsWith('.html') && name !== '404.html')
/** PNG の幅と高さ（IHDR の中） */
const pngSize = (bytes: unknown) => {
  const view = new DataView((bytes as Uint8Array).buffer)
  return { width: view.getUint32(16), height: view.getUint32(20) }
}

describe('検索とリンク', () => {
  it('検索に出すのは入口だけ。遊びの途中と終わらない夜のページには noindex を付ける', () => {
    const indexed = pages.filter((name) => !text(name).includes('<meta name="robots" content="noindex"/>'))
    expect(indexed).toStrictEqual(['index.html'])
    expect(text('404.html')).toContain('<meta name="robots" content="noindex"/>')
  })

  it('サイトマップには、検索に出すページだけを書く', () => {
    const locs = [...text('sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, loc]) => loc)
    expect(locs).toStrictEqual([`${SITE_URL}/`])
  })

  it('入口には、説明・正式な URL・リンクの画像・サイトの名前を書く', () => {
    const entrance = text('index.html')
    expect(entrance).toContain('<meta name="description" content="夜の家で、迷子の子猫を探す小さな遊びです。')
    expect(entrance).toContain(`<link rel="canonical" href="${SITE_URL}/"/>`)
    expect(entrance).toContain(`<meta property="og:image" content="${SITE_URL}/${SITE_IMAGE.name}"/>`)
    const json = /<script type="application\/ld\+json">([^<]+)<\/script>/.exec(entrance)?.[1] ?? ''
    expect(JSON.parse(json)).toStrictEqual({
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: '迷子の子猫',
      url: `${SITE_URL}/`,
      description: expect.stringMatching(/^夜の家で、/),
      inLanguage: 'ja',
    })
  })

  it('リンクの画像とアイコンは、決めた大きさの PNG で置く', () => {
    expect(pngSize(files.get(SITE_IMAGE.name))).toStrictEqual({ width: SITE_IMAGE.width, height: SITE_IMAGE.height })
    expect(pngSize(files.get(ICON_IMAGE.name))).toStrictEqual({ width: ICON_IMAGE.size, height: ICON_IMAGE.size })
  })

  it('robots.txt: 検索のロボットは /ura のほかを読め、学習のロボットは断る。サイトマップの場所も書く', () => {
    const groups = text('robots.txt').split('\n\n')
    const group = (agent: string) => groups.find((lines) => lines.includes(`User-agent: ${agent}\n`)) ?? ''
    expect(group('*')).toContain('Disallow: /ura')
    expect(group('*').split('\n')).not.toContain('Disallow: /')
    expect(group('GPTBot').split('\n')).toContain('Disallow: /')
    expect(text('robots.txt')).toContain(`Sitemap: ${SITE_URL}/sitemap.xml`)
  })
})
