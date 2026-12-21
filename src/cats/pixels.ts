/** ドット絵。1文字が1ドットで、「.」は何も描かない。文字と色の対応は Palette で渡す */
export type Grid = readonly string[]
export type Palette = Readonly<Record<string, string>>
/** 1色ぶんの SVG の path */
export type ColorPath = { color: string; d: string }

export const grid = (text: string): Grid => text.trim().split('\n')

/** 同じ色が横に続く所を1つの四角にまとめ、色ごとの path にする */
export const colorPaths = (rows: Grid, palette: Palette): ColorPath[] => {
  const paths = new Map<string, string>()
  for (const [y, row] of rows.entries()) {
    for (const run of row.matchAll(/([^.])\1*/g)) {
      const [dots, letter = ''] = run
      const color = palette[letter]
      if (color === undefined) throw new Error(`色のない文字: ${letter}`)
      const rect = `M${run.index} ${y}h${dots.length}v1h-${dots.length}z`
      paths.set(color, (paths.get(color) ?? '') + rect)
    }
  }
  return [...paths].map(([color, d]) => ({ color, d }))
}
