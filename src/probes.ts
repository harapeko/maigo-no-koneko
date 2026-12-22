// 終わらない夜への扉。ほかのサイトもこのファイルだけを読み込むので、ここではほかのファイルを読み込まない

export const SITE_URL = 'https://maigo-no-koneko.harapeko.dev'

export const ENDLESS_ENTRANCE = '/ura'

/**
 * 扉の一覧。攻撃する人が覗きそうな URL を、Cloudflare の _redirects の書き方で並べる。
 * 「*」は「/」も含めて何文字にでも、「:dir」は「/」までのひと区切りに当たる。「*」は1行に1つまで。
 * 先頭の「/」は、最後にまとめて付ける。
 *
 * どの行が先に効くかには頼らない。手元の Cloudflare では先に書いた行が効くが、本番では
 * 「/.well-known/* をそのまま通す」行を先に書いても、あとの「/.*」が効いた（2026-12-22）
 *
 * このサイトにも、入れてもらうサイトにもないものだけを書く。攻撃ではない相手も開いてみる URL
 * （/.well-known/・/llms.txt・/openapi.yaml・/sitemap.xml.gz・/api・/graphql・/mcp など）に当たる形は書かない
 */
const PROBES = [
  // 「.」で始まり、あとに「/」がないもの（/.env・/.npmrc など）。/.well-known/ の中には当たらない
  '.:dir',
  // 「.」で始まるフォルダの中（/.git/config・/.aws/credentials・/.claude/mcp.json など）。よく探される頭の文字だけ
  ...[...'abcdeghikmnpstv'].map((letter) => `.${letter}*`),
  ...['.windsurf/mcp.json', '.junie/mcp.json', '_.env.dev'],
  ':dir/.env*',
  ':dir/.git/*',
  // 環境変数・鍵・設定。どのフォルダにあっても
  ...['env', 'pem', 'key', 'tfstate'].map((end) => `*.${end}`),
  ...['ini', 'conf', 'cfg', 'config', 'properties', 'inc', 'dist', 'lock'].map((end) => `*.${end}`),
  ...['config.json', 'secrets.json', 'credentials.json', 'compose.yml'].map((end) => `*${end}`),
  ...['settings.json', 'appsettings.json', 'terraform.tfvars', 'compose.yaml', 'docker-compose.yaml'],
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
  ...['sql', 'sqlite', 'db', 'mdb'].map((end) => `*.${end}`),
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
  ...['app/config/parameters.yml', 'app/config/database.yml'],
  // 管理・設置・デバッグの画面と、データベースやログの置き場所
  ...['admin', 'login', 'install', 'config', 'debug', 'actuator', '_profiler'].map((start) => `${start}*`),
  ...['php', 'pma', 'db', 'database', 'mysql', 'sql', 'dump', 'backup', 'logs'].map((start) => `${start}*`),
  ...['_ignition/execute-solution', '_ignition/health-check'],
  ...['signin', 'user/login', 'server-info', 'server-status', 'console', 'console/', 'webadmin', 'webadmin/'],
  ...['myadmin/', 'manager/html', 'jenkins/script', 'jolokia', 'jolokia/list', 'jmx-console/', 'telescope'],
  // 開発の道具・サーバーの部品・ネットワークの機器の、知られている弱い所
  ...['@fs', 'WEB-INF', 'META-INF', 'geoserver', '__api__'].map((folder) => `${folder}/*`),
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

export const isProbe = (path: string) => PATTERNS.some((probe) => probe.test(path))

/**
 * 扉を開いた相手を終わらない夜へ飛ばす、Cloudflare の _redirects の中身。
 * _redirects はページより先に効くので、pages（そのサイトにある URL かファイルの名前）が扉とぶつかるときは止める
 */
export const probeRedirects = (pages: Iterable<string>, to = `${SITE_URL}${ENDLESS_ENTRANCE}`) => {
  // /login.html と /login/index.html は、/login で開かれる
  const hidden = [...pages].filter((page) => isProbe(page) || isProbe(page.replace(/(\/index)?\.html$/, '')))
  if (hidden.length > 0) throw new Error(`終わらない夜への扉とぶつかる URL があります: ${hidden.join(' ')}`)
  // 「*」や「:dir」のある行は、ない行よりあとに書く決まり
  return [...PROBES.filter((probe) => !/[*:]/.test(probe)), ...PROBES.filter((probe) => /[*:]/.test(probe))]
    .map((probe) => `${probe} ${to} 302\n`)
    .join('')
}
