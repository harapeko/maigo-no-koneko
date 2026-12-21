import { join } from 'node:path'
import { pictures } from '../src/pictures'

// README に出す絵を docs/ に書き出す。サイトの絵を変えたら、bun run readme で描き直す

const ROOT = join(import.meta.dir, '..')

/** README に出す絵の名前（サイトの /e/ の下と同じ） */
const NAMES = ['iriguchi', 'ima', 'daidokoro', 'oshiire', 'asa']

/** README が読むファイルの名前と中身 */
export const readmePictures = (): Map<string, string> => {
  const all = pictures()
  return new Map(NAMES.map((name) => [`docs/${name}.svg`, all.get(`/e/${name}.svg`) ?? '']))
}

if (import.meta.main) {
  for (const [name, svg] of readmePictures()) await Bun.write(join(ROOT, name), svg)
}
