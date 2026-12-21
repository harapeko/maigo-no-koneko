import { join } from 'node:path'
import { html, NotFound, sitePages } from '../src/pages'
import { pictures } from '../src/pictures'

const SRC = join(import.meta.dir, '..', 'src')

/** URL のパスを、置くファイルの名前にする（/yoru/15-genkan は yoru/15-genkan.html） */
export const fileName = (path: string) => (path === '/' ? 'index.html' : `${path.slice(1)}.html`)

/** 置くファイルの名前と中身 */
export const siteFiles = async (): Promise<Map<string, string>> =>
  new Map([
    ...[...sitePages()].map(([path, body]): [string, string] => [fileName(path), body]),
    ...[...pictures()].map(([path, svg]): [string, string] => [path.slice(1), svg]),
    ['404.html', html(NotFound())],
    ['style.css', await Bun.file(join(SRC, 'style.css')).text()],
    ['robots.txt', await Bun.file(join(SRC, 'robots.txt')).text()],
  ])
