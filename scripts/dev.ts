import { ENDLESS_ENTRANCE, PROBES } from '../src/endless'
import { fileName, siteFiles } from './files'

// 手元で遊ぶためのサーバー。ファイルは作らず、開くたびにページを作り直す

const TYPES: Readonly<Record<string, string>> = {
  html: 'text/html',
  css: 'text/css',
  txt: 'text/plain',
  svg: 'image/svg+xml',
}

/** Cloudflare の _redirects と同じように、探りに来た URL かを見る */
const isProbe = (path: string) =>
  PROBES.some((probe) => (probe.endsWith('*') ? path.startsWith(probe.slice(0, -1)) : path === probe))

const server = Bun.serve({
  // この Mac の中からだけ開ける
  hostname: 'localhost',
  port: 3300,
  fetch: async (request) => {
    const { pathname } = new URL(request.url)
    if (isProbe(pathname)) return Response.redirect(ENDLESS_ENTRANCE, 302)
    const files = await siteFiles()
    const name = files.has(pathname.slice(1)) ? pathname.slice(1) : fileName(pathname)
    const body = files.get(name)
    const type = TYPES[name.split('.').at(-1) ?? ''] ?? 'text/html'
    return new Response(body ?? files.get('404.html'), {
      status: body === undefined ? 404 : 200,
      headers: { 'content-type': `${type}; charset=utf-8`, 'cache-control': 'no-store' },
    })
  },
})
console.log(`${server.url} で遊べます`)
