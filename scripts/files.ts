import { join } from 'node:path'
import { endlessPages } from '../src/endless'
import { html, ICON_IMAGE, NotFound, SITE_IMAGE, sitePages } from '../src/pages'
import { pictures } from '../src/pictures'
import { ENDLESS_ENTRANCE, probeRedirects, SITE_URL } from '../src/probes'

const SRC = join(import.meta.dir, '..', 'src')

/** URL のパスを、置くファイルの名前にする（/yoru/15-genkan は yoru/15-genkan.html） */
export const fileName = (path: string) => (path === '/' ? 'index.html' : `${path.slice(1)}.html`)

/** 検索エンジンに渡す、検索に出すページの一覧。noindex を付けていないページだけ */
const sitemap = (pages: [string, string][]) =>
  [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...pages
      .filter(([, body]) => !body.includes('name="robots"'))
      .map(([path]) => `  <url><loc>${SITE_URL}${path}</loc></url>`),
    '</urlset>',
    '',
  ].join('\n')

/** bun run images で描いて、リポジトリに置いた PNG */
const image = (name: string) => Bun.file(join(SRC, 'images', name)).bytes()

/** 置くファイルの名前と中身 */
export const siteFiles = async (): Promise<Map<string, string | Uint8Array>> => {
  const pages = [...sitePages(), ...endlessPages()]
  const others = new Map<string, string | Uint8Array>([
    ...[...pictures()].map(([path, svg]): [string, string] => [path.slice(1), svg]),
    [SITE_IMAGE.name, await image(SITE_IMAGE.name)],
    [ICON_IMAGE.name, await image(ICON_IMAGE.name)],
    ['sitemap.xml', sitemap(pages)],
    ['404.html', html(NotFound())],
    ['style.css', await Bun.file(join(SRC, 'style.css')).text()],
    ['robots.txt', await Bun.file(join(SRC, 'robots.txt')).text()],
  ])
  const urls = [...pages.map(([path]) => path), ...[...others.keys()].map((name) => `/${name}`)]
  return new Map([
    ...pages.map(([path, body]): [string, string] => [fileName(path), body]),
    ...others,
    // Cloudflare が読む設定。ファイルとしては配られない
    ['_redirects', probeRedirects(urls, ENDLESS_ENTRANCE)],
    ['_headers', await Bun.file(join(SRC, '_headers')).text()],
  ])
}
