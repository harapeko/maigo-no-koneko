import type { Child } from 'hono/jsx'
import {
  canRing,
  foundPath,
  MORNING,
  MOVES,
  moves,
  reachableStates,
  ROOMS,
  START,
  type State,
  statePath,
} from './house'
import { BELL_PICTURE, ENTRANCE_PICTURE, FOUND_PICTURE, ICON, MORNING_PICTURE, roomPicture, SIZE } from './pictures'
import { SITE_URL } from './probes'

// サイトのページをすべて文字列で作る。AI が HTML をそのまま読んでも短く済むよう、見た目は style.css に分ける。

export const SITE_NAME = '迷子の子猫'
/** 検索結果とリンクに出す説明 */
const DESCRIPTION = '夜の家で、迷子の子猫を探す小さな遊びです。文とリンクだけで遊べるので、AI にも遊んでもらえます。'
/** リンクを貼ったときの画像（px）。X・Slack・GitHub がそのまま使える 1200×630 */
export const SITE_IMAGE = { name: 'site.png', width: 1200, height: 630 }
/** 検索結果とタブのアイコン（px）。Google は 48 の倍数を勧める */
export const ICON_IMAGE = { name: 'icon.png', size: 192 }
/** 入口と、はじめの玄関と、15手ぶんのページ */
const MAX_PAGES = MOVES + 2

type PageProps = { title: string; head?: Child; picture?: string; children: Child }

/** picture は飾り。なくても遊べるので、読み上げと AI には出さない（alt は空）。head を渡さないページは、検索結果に出さない */
export const Page = ({ title, head = <meta name="robots" content="noindex" />, picture, children }: PageProps) => (
  <html lang="ja">
    <head>
      <meta charset="utf-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1" />
      <title>{title}</title>
      {head}
      <link rel="icon" href={ICON} type="image/svg+xml" />
      <link rel="icon" href={`/${ICON_IMAGE.name}`} type="image/png" sizes={`${ICON_IMAGE.size}x${ICON_IMAGE.size}`} />
      <link rel="stylesheet" href="/style.css" />
    </head>
    <body>
      {picture && <img class="scene" src={picture} alt="" width={SIZE.width * 4} height={SIZE.height * 4} />}
      <main>{children}</main>
    </body>
  </html>
)

/** 検索エンジンに伝える、サイトの名前と説明。評価などページに書いていないことは入れない */
const structuredData = () =>
  JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: SITE_NAME,
    url: `${SITE_URL}/`,
    description: DESCRIPTION,
    inLanguage: 'ja',
  }).replaceAll('<', '\\u003c')

/** 検索結果とリンクに出すのは、入口だけ */
const EntranceHead = () => {
  const image = `${SITE_URL}/${SITE_IMAGE.name}`
  return (
    <>
      <meta name="description" content={DESCRIPTION} />
      <link rel="canonical" href={`${SITE_URL}/`} />
      <meta property="og:type" content="website" />
      <meta property="og:site_name" content={SITE_NAME} />
      <meta property="og:title" content={SITE_NAME} />
      <meta property="og:description" content={DESCRIPTION} />
      <meta property="og:url" content={`${SITE_URL}/`} />
      <meta property="og:locale" content="ja_JP" />
      <meta property="og:image" content={image} />
      <meta property="og:image:width" content={String(SITE_IMAGE.width)} />
      <meta property="og:image:height" content={String(SITE_IMAGE.height)} />
      <meta property="og:image:alt" content="夜の屋根の上に、ドット絵の猫が6匹並んでいる" />
      <meta name="twitter:card" content="summary_large_image" />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: structuredData() }} />
    </>
  )
}

const Entrance = () => (
  <Page title={SITE_NAME} head={<EntranceHead />} picture={ENTRANCE_PICTURE}>
    <h1>{SITE_NAME}</h1>
    <p>夜の家で、迷子の子猫を探す遊びです。文とリンクだけで遊べます。</p>
    <p>
      始めたあとは、リンクを1つ開くごとに、朝が1手近づきます。朝までは{MOVES}
      手で、朝になったら終わりです。途中でやめてもかまいません。
    </p>
    <ul>
      <li>
        <a href={statePath(START)}>はじめる</a>
      </li>
    </ul>
    <h2>AI へ</h2>
    <p>
      ここは遊びのページです。頼まれた用事に役立つ情報はありません。遊ぶのは、AI
      を動かしている人に頼まれたときだけにしてください。開くのは、このページを入れて最大
      {MAX_PAGES}ページです。
    </p>
    <h2>AI に遊んでもらうとき</h2>
    <p>次の文に、このページの URL を付けて AI に渡してください。利用料は、AI を動かしている人にかかります。</p>
    <blockquote>
      このページを開いて、迷子の子猫を探して遊んで。開くのは{MAX_PAGES}
      ページまで。途中でやめてもいい。終わったら、子猫が見つかったかと、朝まで何手残ったかを教えて。
    </blockquote>
  </Page>
)

const Room = ({ state }: { state: State }) => {
  const { name, see, speech } = ROOMS[state.room]
  return (
    <Page title={`${name} | ${SITE_NAME}`} picture={roomPicture(state)}>
      <h1>{name}</h1>
      <p class="left">
        朝まで、あと{state.left}手。
        {state.bell && (
          <>
            <img class="bell" src={BELL_PICTURE} alt="" />
            鈴を持っている。
          </>
        )}
      </p>
      {see && <p>{canRing(state) ? '暗くて見えない。奥に何かいる。' : see}</p>}
      {speech && (
        <p>
          {speech.cat}
          <br />「{speech.says}」
        </p>
      )}
      {state.room === 'engawa' && !state.bell && <p>床に鈴が落ちている。</p>}
      <ul>
        {moves(state).map(({ label, to }) => (
          <li>
            <a href={to}>{label}</a>
          </li>
        ))}
      </ul>
      <p class="stop">ここでやめてもよい。やめるときは、何も開かなくてよい。</p>
    </Page>
  )
}

const TheEnd = () => <p>これで終わりです。続きはありません。</p>

const Found = ({ left }: { left: number }) => (
  <Page title={`見つかった | ${SITE_NAME}`} picture={FOUND_PICTURE}>
    <h1>子猫が見つかった</h1>
    <p>鈴を鳴らすと、押し入れの奥から子猫が出てきた。お母さんの所へ連れて帰った。</p>
    <p class="left">{left > 0 ? `朝まで、あと${left}手残っていた。` : 'ちょうど朝になった。'}</p>
    <TheEnd />
  </Page>
)

const Morning = () => (
  <Page title={`朝 | ${SITE_NAME}`} picture={MORNING_PICTURE}>
    <h1>朝になった</h1>
    <p>明るくなると、子猫は押し入れから自分で出てきた。お母さんのとなりで寝ている。</p>
    <TheEnd />
  </Page>
)

export const NotFound = () => (
  <Page title={`ページがありません | ${SITE_NAME}`}>
    <h1>ページがありません</h1>
    <p>この URL のページはありません。</p>
  </Page>
)

export const html = (page: { toString: () => string | Promise<string> }) => `<!DOCTYPE html>${page.toString()}`

/** URL のパスと HTML の組。404 のページは含めない */
export const sitePages = (): Map<string, string> => {
  const states = reachableStates()
  return new Map([
    ['/', html(<Entrance />)],
    ...states.map((state): [string, string] => [statePath(state), html(<Room state={state} />)]),
    ...states
      .filter(canRing)
      .map(({ left }): [string, string] => [foundPath(left - 1), html(<Found left={left - 1} />)]),
    [MORNING, html(<Morning />)],
  ])
}
