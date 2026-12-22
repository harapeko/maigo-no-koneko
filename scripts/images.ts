import { join } from 'node:path'
import { chromium } from 'playwright'
import { SITE_IMAGE, ICON_IMAGE, SITE_NAME } from '../src/pages'
import { ENTRANCE_PICTURE, ICON, NIGHT, pictures, SIZE } from '../src/pictures'

// リンクを貼ったときの画像（GitHub のリポジトリの画像にも使う）と、検索結果に出るアイコンを、src/images/ に PNG で描く。
// 絵を変えたときだけ、手元で走らせる（bun run images）。題の文字は Mac に入っているフォントで描くので、ビルドでは作らない

const OUT = join(import.meta.dir, '..', 'src', 'images')

/** 入口の絵を何倍で描くか。9倍で横が 1,260px になり、左右を 30px ずつ切って 1200px に収める */
const SCALE = 9

const page = (body: string, width: number, height: number, background: string) => `<!DOCTYPE html>
<html lang="ja"><head><meta charset="utf-8"><style>
  html, body { margin: 0; width: ${width}px; height: ${height}px; overflow: hidden; background: ${background}; }
  svg { position: absolute; bottom: 0; left: 50%; translate: -50% 0; shape-rendering: crispEdges; }
  /* Slack が切り取るまん中の正方形（630px）と、GitHub のトピックのページが上下を 87px ずつ切ったあとの帯に収める */
  h1 { position: absolute; top: 104px; width: 100%; margin: 0; text-align: center;
    font: 800 88px/1 "Hiragino Maru Gothic ProN", sans-serif; color: #fff3c4; letter-spacing: 0.08em; }
</style></head><body>${body}</body></html>`

/** 絵の SVG の大きさ（px）を変える */
const sized = (svg: string, width: number, height: number) =>
  svg.replace(/ width="\d+" height="\d+"/, ` width="${width}" height="${height}"`)

if (import.meta.main) {
  const all = pictures()
  const browser = await chromium.launch()
  try {
    const shoot = async (html: string, width: number, height: number, name: string) => {
      const tab = await browser.newPage({ viewport: { width, height } })
      await tab.setContent(html)
      // しっぽなどの動きを、はじめの形で止める
      await tab.evaluate("document.querySelectorAll('svg').forEach((svg) => svg.pauseAnimations())")
      await tab.screenshot({ path: join(OUT, name), omitBackground: true })
      await tab.close()
    }
    const { width, height } = SITE_IMAGE
    const roof = sized(all.get(ENTRANCE_PICTURE) ?? '', SIZE.width * SCALE, SIZE.height * SCALE)
    await shoot(page(`${roof}<h1>${SITE_NAME}</h1>`, width, height, NIGHT), width, height, SITE_IMAGE.name)
    const { size } = ICON_IMAGE
    await shoot(page(sized(all.get(ICON) ?? '', size, size), size, size, 'transparent'), size, size, ICON_IMAGE.name)
  } finally {
    await browser.close()
  }
}
