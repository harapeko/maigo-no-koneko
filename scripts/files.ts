import { join } from 'node:path'
import { endlessPages } from '../src/endless'
import { html, NotFound, sitePages } from '../src/pages'
import { pictures } from '../src/pictures'
import { ENDLESS_ENTRANCE, probeRedirects } from '../src/probes'

const SRC = join(import.meta.dir, '..', 'src')

/** URL のパスを、置くファイルの名前にする（/yoru/15-genkan は yoru/15-genkan.html） */
export const fileName = (path: string) => (path === '/' ? 'index.html' : `${path.slice(1)}.html`)

/** 置くファイルの名前と中身 */
export const siteFiles = async (): Promise<Map<string, string>> => {
  const pages = [...sitePages(), ...endlessPages()]
  const others = new Map([
    ...[...pictures()].map(([path, svg]): [string, string] => [path.slice(1), svg]),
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
