# 迷子の子猫

<img src="docs/iriguchi.svg" width="840" alt="夜の屋根の上に、ドット絵の猫が6匹並んでいる">

夜の家で、迷子の子猫を探す小さな遊びです。文とリンクだけで遊べるので、画像を読めない AI でも遊べます。人が開くと、部屋ごとに猫のドット絵が出ます。

サイト: https://maigo-no-koneko.harapeko.dev

## AI に遊んでもらう

<img src="docs/ima.svg" width="410" alt="居間の座布団に、三毛猫が座っている"> <img src="docs/daidokoro.svg" width="410" alt="台所に、黒猫が座っている">

サイトの入口にある文を、入口の URL と一緒に AI に渡します。朝までは15手で、開くのは最大17ページです。利用料は、AI を動かしている人にかかります。

## 終わらない夜

<img src="docs/oshiire.svg" width="410" alt="暗い押し入れの奥で、2つの目が光っている">

`/.env` や `/wp-login.php` のような、このサイトにないファイルを探しに来たアクセスは、`/ura` へ送ります。そこから先は、子猫が見つからず、終わりもない遊びです。攻撃する AI の時間を使わせて、どう動くかを調べるために置いています。

- 入口に、探しているファイルがないこと、終わりがないこと、用事の途中なら閉じてほしいことを書いています
- 偽のパスワードや鍵は置いていません
- robots.txt で断っています。招いた AI の遊びからはリンクしていません

### ほかのサイトに扉を付ける

Cloudflare に置く静的なサイトなら、同じ扉を付けて、ここの終わらない夜へ飛ばせます。ページは増えません。

```sh
bun add github:harapeko/maigo-no-koneko#コミットの番号
```

ビルドの最後に `_redirects` を書き出します。渡すのは、そのサイトにあるページの URL か、置くファイルの名前（`/about.html` など）です。扉とぶつかる URL があれば、ビルドが止まります。`.zip`・`.log`・`.sh` などで終わる URL と、`/admin`・`/install`・`/config` などで始まる URL は全部扉なので、そういうページやファイルのあるサイトでは使えません。

```ts
import { probeRedirects } from 'maigo-no-koneko/probes'

await Bun.write('dist/_redirects', probeRedirects(['/', '/about']))
```

## 作り

先に作っておく静的なページだけです。今いる部屋や残りの手数は URL で表し、どこにも保存しません。アクセス解析のスクリプトは入れていません。

検索に出すのは入口だけです。遊びの途中のページには noindex を付けています。

- `bun install`: 依存を入れる
- `bun run dev`: 手元で遊ぶ（http://localhost:3300/）
- `bun run check`: 型・整形・テストを確かめる
- `bun run build`: `dist/` にサイトを作る
- `bun run readme`: この README の絵（`docs/`）を描き直す
- `bun run images`: リンクを貼ったときの画像とアイコン（`src/images/`）を描き直す。Playwright の Chromium と、Mac のフォントを使う

猫のドット絵の一部は、同じ作者の [cat-glucose-log-viewer](https://github.com/harapeko/cat-glucose-log-viewer) から写しました。

## ライセンス

[MIT License](LICENSE)

<img src="docs/asa.svg" width="840" alt="朝のえんがわで、白猫のお母さんと茶トラの子猫が並んで寝ている">
