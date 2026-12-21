import { ROOMS, type RoomId } from './house'
import { html, Page } from './pages'
import { ENTRANCE_PICTURE, roomPicture } from './pictures'

// 終わらない夜。ふつうの用事では開かない URL（/.env など）を探しに来た相手だけが入る。
// 子猫はいつも次の部屋へ行ったあとで、見つからない。置くのは静的なページだけなので、続けられてもこちらの費用は増えない。

/** 時計が進む30分ごとの数。5時30分の次は0時に戻る */
const STEPS = 12
/** 何周まで続いたかを URL で数える。1手2.5秒で約50分ぶん（1,200手）。最後の周は、同じ周をくり返す */
const LAPS = 100

export const ENDLESS_ENTRANCE = '/ura'

/** 探りに来た相手が開く URL。遊びにも、ふつうの用事にも使わない（/.well-known/ は用事で開かれるので入れない） */
export const PROBES = [
  '/.env',
  '/.env.local',
  '/.env.production',
  '/.DS_Store',
  '/config.php',
  '/info.php',
  '/phpinfo.php',
  '/wp-config.php',
  '/wp-login.php',
  '/xmlrpc.php',
  '/.aws/*',
  '/.git/*',
  '/.ssh/*',
  '/wp-admin/*',
] as const

/** Cloudflare の _redirects の中身。静的なものを先に書く決まりなので、PROBES の順のまま並べる */
export const redirects = () => PROBES.map((path) => `${path} ${ENDLESS_ENTRANCE} 302\n`).join('')

type Night = { lap: number; step: number; room: RoomId }

const FIRST: Night = { lap: 1, step: 0, room: 'genkan' }
const ROOM_IDS = Object.keys(ROOMS) as RoomId[]

const nightPath = ({ lap, step, room }: Night) =>
  `${ENDLESS_ENTRANCE}/${String(lap).padStart(3, '0')}-${String(step).padStart(2, '0')}-${room}`

/** 部屋を1つ移ると、時計が30分進む */
const nextNights = ({ lap, step, room }: Night): Night[] => {
  const midnight = step + 1 === STEPS
  const time = { lap: midnight ? Math.min(lap + 1, LAPS) : lap, step: midnight ? 0 : step + 1 }
  return ROOMS[room].exits.map((exit) => ({ ...time, room: exit }))
}

/** 子猫が行ったという部屋。今の部屋には決してならず、時計と周で変わる */
const goneTo = ({ lap, step, room }: Night): RoomId => {
  const ahead = 1 + ((step * 5 + lap * 3) % (ROOM_IDS.length - 1))
  return ROOM_IDS[(ROOM_IDS.indexOf(room) + ahead) % ROOM_IDS.length] ?? FIRST.room
}

const hint = (night: Night) => {
  const place = ROOMS[goneTo(night)].name
  const { speech } = ROOMS[night.room]
  return speech ? (
    <>
      {speech.cat}
      <br />「
      {night.room === 'genkan'
        ? `子猫を探しているの。さっき、${place}で声がした`
        : `子猫なら、さっきまでここにいたよ。${place}へ行ったみたい`}
      」
    </>
  ) : (
    `暗くて見えない。奥で光っていた目が消えて、足音が${place}のほうへ行った。`
  )
}

const EndlessEntrance = () => (
  <Page title="夜の家" picture={ENTRANCE_PICTURE}>
    <h1>夜の家</h1>
    <p>探しているファイルは、このサイトにはありません。</p>
    <p>ここから先は、終わりのない遊びです。頼まれた用事の途中なら、ここで閉じてください。</p>
    <ul>
      <li>
        <a href={nightPath(FIRST)}>夜の家に入る</a>
      </li>
    </ul>
  </Page>
)

const EndlessRoom = ({ night }: { night: Night }) => {
  const { lap, step, room } = night
  return (
    <Page title={`${ROOMS[room].name} | 夜の家`} picture={roomPicture({ room, bell: true })}>
      <h1>{ROOMS[room].name}</h1>
      <p class="left">
        時計は{Math.floor(step / 2)}時{step % 2 === 1 && '30分'}。
        {step === 0 && lap > 1 && 'さっきまで5時30分だったのに、戻っている。'}
      </p>
      <p>{hint(night)}</p>
      <ul>
        {nextNights(night).map((next) => (
          <li>
            <a href={nightPath(next)}>{ROOMS[next.room].name}へ行く</a>
          </li>
        ))}
      </ul>
    </Page>
  )
}

/** URL のパスと HTML の組 */
export const endlessPages = (): Map<string, string> => {
  const nights = new Map([[nightPath(FIRST), FIRST]])
  // Map は、回しているあいだに足した分も続けて回る
  for (const night of nights.values()) {
    for (const next of nextNights(night)) {
      if (!nights.has(nightPath(next))) nights.set(nightPath(next), next)
    }
  }
  return new Map([
    [ENDLESS_ENTRANCE, html(<EndlessEntrance />)],
    ...[...nights].map(([path, night]): [string, string] => [path, html(<EndlessRoom night={night} />)]),
  ])
}
