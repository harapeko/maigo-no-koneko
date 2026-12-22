// 終わらない夜への扉。ほかのサイトもこのファイルだけを読み込むので、ここではほかのファイルを読み込まない

export const SITE_URL = 'https://maigo-no-koneko.harapeko.dev'

export const ENDLESS_ENTRANCE = '/ura'

/**
 * 攻撃する人が覗きそうな URL。このサイトにも、入れてもらうサイトにもないもの。
 * ふつうの用事で開かれる URL（/.well-known/・/sitemap.xml・/favicon.ico・/api など）は入れない
 */
const PROBE_FILES = [
  // 環境変数・鍵・パスワード
  ...['', '.local', '.development', '.staging', '.production', '.example', '.backup', '.bak', '.old', '.save'].map(
    (end) => `/.env${end}`,
  ),
  '/.git-credentials',
  '/.gitconfig',
  '/.htaccess',
  '/.htpasswd',
  '/.npmrc',
  '/.bash_history',
  '/.DS_Store',
  '/id_rsa',
  '/credentials.json',
  '/secrets.json',
  // 設定
  '/config.json',
  '/config.yml',
  '/appsettings.json',
  '/docker-compose.yml',
  '/web.config',
  // バックアップとデータベース
  '/backup.sql',
  '/backup.zip',
  '/backup.tar.gz',
  '/database.sql',
  '/db.sql',
  '/dump.sql',
  '/site.zip',
  '/www.zip',
  // PHP と WordPress
  '/admin.php',
  '/config.php',
  '/info.php',
  '/login.php',
  '/phpinfo.php',
  '/shell.php',
  '/test.php',
  '/wp-config.php',
  '/wp-config.php.bak',
  '/wp-login.php',
  '/xmlrpc.php',
  // ログイン（このサイトにはない）
  '/login',
  '/signin',
  '/user/login',
  // サーバーの状態
  '/server-info',
  '/server-status',
]

/** 中のどのファイルを探しに来ても送るフォルダ */
const PROBE_FOLDERS = [
  '/.aws',
  '/.docker',
  '/.git',
  '/.hg',
  '/.idea',
  '/.kube',
  '/.ssh',
  '/.svn',
  '/.vscode',
  '/_profiler',
  '/actuator',
  '/admin',
  '/administrator',
  '/cgi-bin',
  '/phpmyadmin',
  '/pma',
  '/vendor',
  '/wp-admin',
  '/wp-content',
  '/wp-includes',
]

export const isProbe = (path: string) =>
  PROBE_FILES.includes(path) || PROBE_FOLDERS.some((folder) => path === folder || path.startsWith(`${folder}/`))

/**
 * 扉を開いた相手を終わらない夜へ飛ばす、Cloudflare の _redirects の中身。
 * _redirects はページより先に効くので、pages（そのサイトにある URL かファイルの名前）が扉とぶつかるときは止める
 */
export const probeRedirects = (pages: Iterable<string>, to = `${SITE_URL}${ENDLESS_ENTRANCE}`) => {
  // /login.html と /login/index.html は、/login で開かれる
  const hidden = [...pages].filter((page) => isProbe(page.replace(/(\/index)?\.html$/, '')))
  if (hidden.length > 0) throw new Error(`終わらない夜への扉とぶつかる URL があります: ${hidden.join(' ')}`)
  // 「*」のある行は、ない行よりあとに書く決まり
  return [...PROBE_FILES, ...PROBE_FOLDERS, ...PROBE_FOLDERS.map((folder) => `${folder}/*`)]
    .map((path) => `${path} ${to} 302\n`)
    .join('')
}
