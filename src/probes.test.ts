import { describe, expect, it } from 'bun:test'
import { siteFiles } from '../scripts/files'
import { ENDLESS_ENTRANCE, isProbe, probeRedirects } from './probes'

describe('終わらない夜への扉', () => {
  it('攻撃する人が覗きそうな URL は、扉になる', () => {
    const probes = [
      '/.env',
      '/info.php',
      '/login',
      '/backup.sql',
      '/.git/config',
      '/wp-admin',
      '/wp-admin/setup.php',
      '/admin/',
    ]
    expect(probes.filter((path) => !isProbe(path))).toStrictEqual([])
  })

  it('ふつうの用事で開かれる URL は、扉にならない', () => {
    const usual = ['/', '/robots.txt', '/sitemap.xml', '/favicon.ico', '/.well-known/security.txt', '/api', '/api/v1']
    expect(usual.filter(isProbe)).toStrictEqual([])
  })

  it('このサイトでは同じサイトの中へ、ほかのサイトからはこのサイトへ飛ばす', async () => {
    const own = String((await siteFiles()).get('_redirects'))
    expect(own).toStartWith(`/.env ${ENDLESS_ENTRANCE} 302\n`)
    expect(probeRedirects(['/'])).toBe(
      own.replaceAll(` ${ENDLESS_ENTRANCE} `, ' https://maigo-no-koneko.harapeko.dev/ura '),
    )
  })

  it('サイトのページが扉とぶつかるときは、名前を挙げて止める', () => {
    expect(() => probeRedirects(['/', '/login', '/about', '/admin/users'])).toThrow('/login /admin/users')
  })

  it.each(['/login.html', '/login/index.html', '/admin/index.html', '/backup.zip'])(
    'ファイルの名前（%s）で渡されても、ぶつかれば止める',
    (file) => {
      expect(() => probeRedirects(['/index.html', '/about.html', file])).toThrow(file)
    },
  )

  it('ぶつからないファイルの名前では止めない', () => {
    expect(probeRedirects(['/index.html', '/about.html', '/images/icon.png', '/sw.js'])).toBe(probeRedirects([]))
  })

  it('Cloudflare の決まりの中に収まる（「*」のない行が先で2,000まで、ある行は100まで）', () => {
    const splats = probeRedirects([])
      .trim()
      .split('\n')
      .map((line) => line.includes('*'))
    const plain = splats.indexOf(true)
    expect(plain).toBeLessThanOrEqual(2000)
    expect(splats.slice(plain).every(Boolean)).toBe(true)
    expect(splats.length - plain).toBeLessThanOrEqual(100)
  })
})
