import { describe, expect, it } from 'bun:test'
import { siteFiles } from '../scripts/files'
import { ENDLESS_ENTRANCE, isProbe, probeRedirects } from './probes'

describe('終わらない夜への扉', () => {
  it('攻撃する人が覗きそうな URL は、扉になる', () => {
    const probes = [
      '/.env',
      '/.env.prod.bak',
      '/_.env.dev',
      '/db/.env',
      '/db/.env.bak',
      '/a/b/c/.env',
      '/.DS_Store',
      '/.git/config',
      '/app/.git/config',
      '/.codex/config.toml',
      '/.claude/mcp.json',
      '/.windsurf/mcp.json',
      '/.well-known',
      '/.well-known/simple.php',
      '/.circleci/ssh-config',
      '/.docker/config.json',
      '/config.json',
      '/client_secrets.json',
      '/aws_config.properties',
      '/redis.conf',
      '/config/aws.yml',
      '/configuration.php.dist',
      '/docker-compose.yaml',
      '/etc/passwd',
      '/@fs/root/.aws/credentials',
      '/$(pwd)/.env.staging',
      '/backup.sql',
      '/backup.bak',
      '/dbdump.sql',
      '/backup.war',
      '/logs/error_log',
      '/dbadmin/',
      '/info.php',
      '/config.php.bak',
      '/index.php~',
      '/wp-admin',
      '/wp-admin/setup.php',
      '/wp-konfig.backup.php',
      '/wp-config.php.old',
      '/blog/wp-includes/wlwmanifest.xml',
      '/phpMyAdmin/index.html',
      '/phpinfo',
      '/actuator/health',
      '/geoserver/web/',
      '/WEB-INF/web.xml',
      '/__api__/v1/logon',
      '/admin',
      '/admin/',
      '/admin.html',
      '/login',
    ]
    expect(probes.filter((path) => !isProbe(path))).toStrictEqual([])
  })

  it('攻撃ではない相手も開いてみる URL は、扉にならない', () => {
    const usual = [
      '/',
      '/robots.txt',
      '/sitemap.xml',
      '/sitemap.xml.gz',
      '/feed.xml',
      '/ads.txt',
      '/security.txt',
      '/favicon.ico',
      '/apple-touch-icon.png',
      '/manifest.json',
      '/llms.txt',
      '/llms-full.txt',
      '/AGENTS.md',
      '/openapi.json',
      '/openapi.yaml',
      '/openapi.yml',
      '/swagger.json',
      '/api',
      '/api/v1',
      '/api/tags',
      '/graphql',
      '/mcp',
      '/sse',
      '/v1/models',
      '/sw.js',
      '/main.js.map',
      '/uploads/cat.jpg',
      '/autodiscover/autodiscover.xml',
      '/.well-known/',
      '/.well-known/acme-challenge/abc_DEF-123',
      '/.well-known/apple-app-site-association',
      '/.well-known/ard.json',
      '/.well-known/mcp.json',
      '/.well-known/openid-configuration',
      '/.well-known/pki-validation/fileauth.txt',
      '/.well-known/security.txt',
      '/.well-known/stellar.toml',
      '/tenant/.well-known/openid-configuration',
    ]
    expect(usual.filter(isProbe)).toStrictEqual([])
  })

  it('当たり方は Cloudflare と同じ（大文字と小文字を分け、終わりまで見る）', () => {
    expect(['/INFO.PHP', '/info.php/', '/x.php/y', '/consoles'].filter(isProbe)).toStrictEqual([])
  })

  it('このサイトでは同じサイトの中へ、ほかのサイトからはこのサイトへ飛ばす', async () => {
    const own = String((await siteFiles()).get('_redirects'))
    expect(own).toContain(`\n/login* ${ENDLESS_ENTRANCE} 302\n`)
    expect(probeRedirects(['/'])).toBe(
      own.replaceAll(` ${ENDLESS_ENTRANCE} `, ' https://maigo-no-koneko.harapeko.dev/ura '),
    )
  })

  it('どの行も同じ所へ飛ばす（本番では、先に書いた行が効くとは限らないので、順番に頼らない）', () => {
    const lines = probeRedirects([]).trim().split('\n')
    expect(lines.filter((line) => !line.endsWith(' https://maigo-no-koneko.harapeko.dev/ura 302'))).toStrictEqual([])
  })

  it('サイトのページが扉とぶつかるときは、名前を挙げて止める', () => {
    expect(() => probeRedirects(['/', '/login', '/about', '/admin/users'])).toThrow('/login /admin/users')
  })

  it.each(['/login.html', '/login/index.html', '/admin/index.html', '/files/photos.zip'])(
    'ファイルの名前（%s）で渡されても、ぶつかれば止める',
    (file) => {
      expect(() => probeRedirects(['/index.html', '/about.html', file])).toThrow(file)
    },
  )

  it('ぶつからないファイルの名前では止めない', () => {
    expect(probeRedirects(['/index.html', '/about.html', '/images/icon.png', '/sw.js'])).toBe(probeRedirects([]))
  })

  it('Cloudflare の決まりの中に収まる（「*」や「:dir」のない行が先で2,000まで、ある行は100まで）', () => {
    const sources = probeRedirects([])
      .trim()
      .split('\n')
      .map((line) => line.replace(/ .*/, ''))
    const dynamic = sources.map((source) => /[*:]/.test(source))
    const plain = dynamic.indexOf(true)
    expect(plain).toBeLessThanOrEqual(2000)
    expect(dynamic.slice(plain).every(Boolean)).toBe(true)
    expect(sources.length - plain).toBeLessThanOrEqual(100)
    // 「*」が2つある行は、Cloudflare が読み飛ばす
    expect(sources.filter((source) => source.split('*').length > 2)).toStrictEqual([])
    expect(new Set(sources).size).toBe(sources.length)
  })
})
