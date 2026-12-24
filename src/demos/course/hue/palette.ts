export const hues = Array.from({ length: 12 }, (_, i) => 15 + i * 30)
export const lightness = Array.from({ length: 11 }, (_, i) => i * 10)

const angleBetween = (a: number, b: number) => Math.min(Math.abs(a - b), 360 - Math.abs(a - b))
export const lessons = [
  {
    title: '互補色',
    subtitle: 'Complementary',
    summary: '色環上相對的兩色放在一起，對比最鮮明。換一個輔色，觀察海報下半部的弧線。',
    target: '讓兩種色相相距 180°。',
    passes: (gap: number) => gap === 180,
    hint: '試試在第一個色票的位置往左或右數六格。',
    question: '想讓展覽海報的開幕日期更醒目，應該用哪一組色相？',
    answers: ['15° 與 45°', '15° 與 195°'],
    correct: 1,
    why: '15° 和 45° 是鄰近色。要突顯日期，試試色環的另一側。',
  },
  {
    title: '類似色',
    subtitle: 'Analogous',
    summary: '相鄰的色相能讓波紋柔和地交疊。試試看，哪兩個顏色最能延續曲線的律動？',
    target: '讓兩種色相只差 30°。',
    passes: (gap: number) => gap === 30,
    hint: '請選左右相鄰的色票，最左與最右也相鄰。',
    question: '想在同一系列的書封中保留相近的色調，你會選哪一組？',
    answers: ['345° 與 15°', '75° 與 255°'],
    correct: 0,
    why: '75° 和 255° 在色環上相對。別忘了 360° 會回到 0°。',
  },
  {
    title: '明度',
    subtitle: 'Lightness',
    summary: '固定同一種紫色，改變底色與文字的明暗。兩者的明度差越大，字形輪廓通常越容易辨認。',
    target: '讓底色與文字的明度差至少 60 個百分點。',
    passes: (gap: number) => gap >= 60,
    hint: '把一色調到接近白色，另一色調到接近黑色。',
    question: '保留明度 90% 的背景，哪種字色更容易辨認？',
    answers: ['明度 80%', '明度 20%'],
    correct: 1,
    why: '80% 與底色的明度僅差 10 個百分點，試試看更深的字色。',
  },
]

export type Pair = [number, number]
export type Surface = 'ticket' | 'caption'
export type Palette = { colors: Pair; light: Pair; layout: Surface }
export type Study = Palette & { done: boolean; quiz: boolean }
export type Saved = { id: number; chapter: number; palette: Palette }
export type Album = { work: Study[]; saves: Saved[]; counter: number }
export const storageKey = 'hue.working.v3'
export const sampleScale = (chapter: number) => (chapter === 2 ? lightness : hues)
export function defaultLight(chapter: number, colors: Pair): Pair {
  return chapter === 2 ? [...colors] : [colors[0] === 225 ? 49 : 54, colors[1] === 225 ? 49 : 54]
}
export const fresh = (): Album => ({
  work: (
    [
      [225, 15],
      [315, 15],
      [40, 80],
    ] as Pair[]
  ).map((colors, i) => ({
    colors,
    light: defaultLight(i, colors),
    quiz: false,
    done: false,
    layout: i === 0 ? 'ticket' : 'caption',
  })),
  saves: [],
  counter: 0,
})
export const difference = (chapter: number, p: Palette) =>
  chapter === 2 ? Math.abs(p.colors[0] - p.colors[1]) : angleBetween(...p.colors)
export const correct = (chapter: number, p: Palette) => lessons[chapter].passes(difference(chapter, p))

// Convert display HSL to 8-bit sRGB first. Every surface, test and export
// uses these exact byte values, including pairs close to a WCAG threshold.
export function hex(h: number, s: number, l: number) {
  const a = (s / 100) * Math.min(l, 100 - l)
  const component = (n: number) => {
    const k = (n + h / 30) % 12
    return Math.round(((l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1))) * 255) / 100)
      .toString(16)
      .padStart(2, '0')
  }
  return ('#' + component(0) + component(8) + component(4)).toUpperCase()
}
export function luminance(color: string) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const value = parseInt(color.slice(i, i + 2), 16) / 255
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
  })
  return r * 0.2126 + g * 0.7152 + b * 0.0722
}
export function contrast(a: string, b: string) {
  const x = luminance(a),
    y = luminance(b)
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05)
}
export const sample = (chapter: number, color: number, light?: number) =>
  chapter === 2 ? hex(245, 77, light ?? color) : hex(color, 93, light ?? (color === 225 ? 49 : 54))
export function pair(chapter: number, p: Palette, applied = false): [string, string] {
  const channel = (i: number) => sample(chapter, p.colors[i], applied ? p.light[i] : undefined)
  return [channel(0), channel(1)]
}
export const ratio = (chapter: number, p: Palette) => contrast(...pair(chapter, p, true))
export const readable = (chapter: number, p: Palette) => ratio(chapter, p) >= 4.5
export const score = (r: number) => (Math.floor(r * 100) / 100).toFixed(2)
export function suggest(chapter: number, p: Palette) {
  const values: number[] = Array.from({ length: 101 }, (_, i) => i)
  // Hold the background steady. Black or white always reaches 4.5:1
  // against an opaque sRGB background, so there is at least one candidate.
  const ordered = values.sort((a, b) => Math.abs(a - p.light[1]) - Math.abs(b - p.light[1]))
  for (const l of ordered) {
    const light: Pair = [p.light[0], l]
    if (readable(chapter, { ...p, light })) return light
  }
  return p.light
}
export const snapshot = ({ colors, light, layout }: Palette): Palette => ({
  colors: [...colors],
  light: [...light],
  layout,
})
export const fingerprint = (chapter: number, p: Palette) =>
  chapter + '/' + p.colors.join() + '/' + p.light.join() + '/' + p.layout
export function save(album: Album, chapter: number) {
  const p = album.work[chapter]
  if (
    !p.quiz ||
    !correct(chapter, p) ||
    !readable(chapter, p) ||
    album.saves.some((v) => fingerprint(v.chapter, v.palette) === fingerprint(chapter, p))
  )
    return album
  const counter = album.counter + 1
  return { ...album, counter, saves: [{ id: counter, chapter, palette: snapshot(p) }, ...album.saves] }
}
export function stylesheet(chapter: number, p: Palette) {
  const [main, second] = pair(chapter, p)
  const [surface, ink] = pair(chapter, p, true)
  return `/* HUE 0${chapter + 1} · ${lessons[chapter].title} · ${p.layout} · ${score(ratio(chapter, p))}:1 */
:root {
  --poster-primary: ${main};
  --poster-secondary: ${second};
  --surface: ${surface};
  --ink: ${ink};
}
`
}
function valid(p: Palette, i: number) {
  return (
    (p.layout === 'ticket' || p.layout === 'caption') &&
    p.colors.length === 2 &&
    p.light.length === 2 &&
    p.colors.every((c) => sampleScale(i).includes(c)) &&
    p.light.every((l) => Number.isInteger(l) && l >= 0 && l <= 100)
  )
}
export function load(): Album {
  try {
    const data: Album = JSON.parse(sessionStorage.getItem(storageKey) ?? 'null')
    if (
      data.work.length === 3 &&
      data.work.every((v, i) => valid(v, i) && typeof v.done === 'boolean' && typeof v.quiz === 'boolean') &&
      Number.isSafeInteger(data.counter) &&
      data.counter >= 0 &&
      data.saves.every(
        (v, i) =>
          Number.isInteger(v.chapter) &&
          v.chapter >= 0 &&
          v.chapter < 3 &&
          valid(v.palette, v.chapter) &&
          correct(v.chapter, v.palette) &&
          readable(v.chapter, v.palette) &&
          Number.isInteger(v.id) &&
          v.id > 0 &&
          v.id <= (i ? data.saves[i - 1].id - 1 : data.counter),
      )
    )
      return data
  } catch {
    /* work remains usable in memory when storage is unavailable */
  }
  return fresh()
}
