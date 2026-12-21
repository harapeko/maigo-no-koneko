import { expect, it } from 'bun:test'
import { join } from 'node:path'
import { readmePictures } from './readme'

const read = (name: string) => Bun.file(join(import.meta.dir, '..', name)).text()

it('README の絵は、サイトの今の絵と同じ（違ったら bun run readme で描き直す）', async () => {
  const readme = await read('README.md')
  const used = [...readme.matchAll(/<img src="([^"]+)"/g)].map(([, src = '']) => src)
  expect(used.toSorted()).toStrictEqual([...readmePictures().keys()].toSorted())
  for (const [name, svg] of readmePictures()) {
    expect(svg).not.toBe('')
    expect(await read(name)).toBe(svg)
  }
})
