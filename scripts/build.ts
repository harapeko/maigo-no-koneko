import { rm } from 'node:fs/promises'
import { join } from 'node:path'
import { siteFiles } from './files'

// dist/ に置くファイルを作る

const DIST = join(import.meta.dir, '..', 'dist')

await rm(DIST, { recursive: true, force: true })
const files = await siteFiles()
for (const [name, body] of files) await Bun.write(join(DIST, name), body)
console.log(`dist/ に ${files.size} ファイルを作りました`)
