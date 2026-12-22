// 終わらない夜への扉。ほかのサイトもこのファイルだけを読み込むので、ここではほかのファイルを読み込まない

export const SITE_URL = 'https://maigo-no-koneko.harapeko.dev'

export const ENDLESS_ENTRANCE = '/ura'

/** どのサイトでも、ふつうの用事（証明書や連絡先の確認など）で開かれる場所。扉より先に見て、そのまま通す */
const OPEN = '/.well-known/'

const inOpen = (path: string) => path.startsWith(OPEN)

/**
 * 扉の一覧。攻撃する人が覗きそうな URL を、Cloudflare の _redirects の書き方で並べる。
 * 「*」は「/」も含めて何文字にでも、「:dir」は「/」までのひと区切りに当たる。「*」は1行に1つまで。
 * 先頭の「/」は、最後にまとめて付ける。
 *
 * このサイトにも、入れてもらうサイトにもないものだけを書く。攻撃ではない相手も開いてみる URL
 * （/llms.txt・/openapi.yaml・/sitemap.xml.gz・/api・/graphql・/mcp など）に当たる形は書かない
 */
const PROBES = [
  // そのまま通す場所にも、乗っ取ったサイトに隠すプログラムを探しに来る
  '.well-known/*.php',
  // 「.」で始まるもの（/.env・/.git/config・/.aws/credentials・/.claude/mcp.json など）
  '.*',
  '_.env*',
  ':dir/.env*',
  ':dir/.git/*',
  // 環境変数・鍵・設定。どのフォルダにあっても
  ...['env', 'pem', 'key', 'pfx', 'tfstate', 'tfvars'].map((end) => `*.${end}`),
  ...['ini', 'conf', 'cfg', 'config', 'properties', 'inc', 'dist', 'lock'].map((end) => `*.${end}`),
  ...['config.json', 'settings.json', 'secrets.json', 'credentials.json', 'config.toml'].map((end) => `*${end}`),
  ...['config.yml', 'config.yaml', 'compose.yml', 'compose.yaml', 'database.yml'].map((end) => `*${end}`),
  '*passwd',
  ...['appsettings.Development.json', 'appsettings.Production.json', 'package.json', 'composer.json'],
  ...['id_rsa', 'id_dsa', 'id_ecdsa', 'id_ed25519', 'authorized_keys', 'secring.pgp'],
  ...['credentials', 'credentials.txt', 'secret', 'secret/', 'secrets', 'secrets/', 'secrets.yml'],
  ...['passwords', 'password.txt', 'passwords.txt', 'pass.txt', 'users.txt', 'users.csv', 'customers.csv'],
  ...['env', 'heapdump', 'Dockerfile', 'Vagrantfile', 'Gemfile', 'pom.xml', 'web.xml', 'server.xml'],
  ...['etc/hosts', 'etc/shadow', 'var/run/secrets/kubernetes.io/serviceaccount/token'],
  // バックアップ・データベース・ログ。どのフォルダにあっても
  ...['bak', 'backup', 'old', 'orig', 'save', 'swp', 'tmp', 'log'].map((end) => `*.${end}`),
  '*_log',
  '*~',
  ...['sql', 'sqlite', 'db', 'mdb', 'dump'].map((end) => `*.${end}`),
  ...['zip', 'tar', 'tar.gz', 'sql.gz', 'tgz', 'rar', 'bz2', '7z', 'jar', 'war'].map((end) => `*.${end}`),
  // サーバーで動くプログラム。どちらのサイトも静的なファイルだけなので、1つもない
  ...['php', 'asp', 'aspx', 'jsp', 'cgi', 'py', 'pl', 'rb', 'sh'].map((end) => `*.${end}`),
  'cgi-bin',
  'cgi-bin/*',
  'vendor',
  'vendor/*',
  // WordPress などの、サイトを作る道具
  'wp-*',
  ':dir/wp-*',
  'bitrix/*',
  'app/etc/local.xml',
  'app/config/parameters.yml',
  // 管理・設置・デバッグの画面と、データベースやログの置き場所
  ...['admin', 'login', 'install', 'config', 'debug', 'actuator', '_profiler', '_ignition'].map((start) => `${start}*`),
  ...['php', 'pma', 'db', 'database', 'mysql', 'sql', 'dump', 'backup', 'logs'].map((start) => `${start}*`),
  ...['signin', 'user/login', 'server-info', 'server-status', 'console', 'console/', 'webadmin', 'webadmin/'],
  ...['myadmin/', 'manager/html', 'jenkins/script', 'jolokia', 'jolokia/list', 'jmx-console/', 'telescope'],
  // 開発の道具・サーバーの部品・ネットワークの機器の、知られている弱い所
  ...['@fs', '$(pwd)', 'WEB-INF', 'META-INF', 'geoserver', '__api__'].map((folder) => `${folder}/*`),
  ...['invoker/JMXInvokerServlet', 'HNAP1/', 'remote/login', 'owa/', 'ecp/', 'cmd'],
  ...['api/sonicos/is-sslvpn-enabled', 'simZysh/register_main/setCookie'],
  ...['ISAPI/Streaming/channels/10101', 'Streaming/Channels/10201'],
].map((probe) => `/${probe}`)

/** 扉の1行を、Cloudflare と同じ当たり方をする正規表現にする */
const pattern = (probe: string) => {
  const parts = probe
    .split(/(\*|:dir)/)
    .map((part) => (part === '*' ? '.*' : part === ':dir' ? '[^/]+' : RegExp.escape(part)))
  return new RegExp(`^${parts.join('')}$`)
}

const PATTERNS = PROBES.map(pattern)

export const isProbe = (path: string) =>
  PROBES.some((probe, i) => (inOpen(probe) || !inOpen(path)) && PATTERNS[i]!.test(path))

/**
 * 扉を開いた相手を終わらない夜へ飛ばす、Cloudflare の _redirects の中身。
 * _redirects はページより先に効くので、pages（そのサイトにある URL かファイルの名前）が扉とぶつかるときは止める
 */
export const probeRedirects = (pages: Iterable<string>, to = `${SITE_URL}${ENDLESS_ENTRANCE}`) => {
  // /login.html と /login/index.html は、/login で開かれる
  const hidden = [...pages].filter((page) => isProbe(page) || isProbe(page.replace(/(\/index)?\.html$/, '')))
  if (hidden.length > 0) throw new Error(`終わらない夜への扉とぶつかる URL があります: ${hidden.join(' ')}`)
  const doors = (probes: string[]) => probes.map((probe) => `${probe} ${to} 302`)
  // 「*」や「:dir」のある行は、ない行よりあとに書く決まり。ある行どうしは、先に書いた行が効く
  const wild = PROBES.filter((probe) => /[*:]/.test(probe))
  return [
    ...doors(PROBES.filter((probe) => !wild.includes(probe))),
    ...doors(wild.filter(inOpen)),
    `${OPEN}* ${OPEN}:splat 200`,
    ...doors(wild.filter((probe) => !inOpen(probe))),
    '',
  ].join('\n')
}
