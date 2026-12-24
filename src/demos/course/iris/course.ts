import { advice, evening, missions, startAt, steps, type Settings } from './optics'

export type Exposure = { lesson: number; id: number; s: Settings }
export type Book = { settings: Settings[]; roll: Exposure[]; passed: number[]; serial: number }
export const storageKey = 'iris.darkroom.v2'
export const makeBook = (): Book => ({
  settings: missions.map((_, i) => startAt(i)),
  roll: [],
  passed: [],
  serial: 0,
})
export const field = (lesson: number) => (evening(lesson) ? '藍調河岸' : '春日山城')
export const subject = (lesson: number, near: boolean) =>
  evening(lesson) ? (near ? '燈籠' : '店面') : near ? '風車' : '屋瓦'
export const number = (n: number) => String(n).padStart(2, '0')
export const topics = ['快門速度', '移動模糊', '景深控制', '大光圈', '暗部雜訊']
export const targets: Settings[] = [
  { aperture: 2.8, shutter: 1000, iso: 100, near: true },
  { aperture: 16, shutter: 30, iso: 100, near: true },
  { aperture: 8, shutter: 1000, iso: 800, near: false },
  { aperture: 2.8, shutter: 60, iso: 400, near: true },
  { aperture: 4, shutter: 60, iso: 800, near: false },
]
export const lessons = [
  '把快門速度加倍，感光時間會減半。可用較大的光圈或較高的 ISO 補回失去的光。',
  '和上一課保持同一個站位。慢快門讓葉片在一次曝光裡留下弧形軌跡，竹竿和背景則保持不動。',
  '點一下遠景移動焦點，縮小光圈可減少前景的模糊。提高 ISO 能補回光線，也會增加噪點。',
  '傍晚比正午暗約六級。大光圈能在短時間內收集較多光線，也能凸顯燈籠紙面的紋理。',
  '暗部的細微差異容易被雜訊淹沒。先顧及手持快門，再觀察降低 ISO 對水面顆粒的影響。',
]
export const validLesson = (n: number) => Number.isInteger(n) && n >= 0 && n < missions.length
function setting(s: Settings) {
  return (
    typeof s.near === 'boolean' &&
    steps.aperture.includes(s.aperture) &&
    steps.shutter.includes(s.shutter) &&
    steps.iso.includes(s.iso)
  )
}
export function load() {
  try {
    const b: Book = JSON.parse(sessionStorage.getItem(storageKey) ?? 'null')
    if (
      b.settings.length === missions.length &&
      b.settings.every(setting) &&
      b.passed.every(validLesson) &&
      new Set(b.passed).size === b.passed.length &&
      Number.isSafeInteger(b.serial) &&
      b.serial >= 0 &&
      b.roll.length <= missions.length * 8 &&
      b.roll.every(
        (x, i) =>
          validLesson(x.lesson) &&
          setting(x.s) &&
          Number.isSafeInteger(x.id) &&
          x.id <= (i ? b.roll[i - 1].id - 1 : b.serial) &&
          x.id > 0,
      )
    )
      return b
  } catch {
    /* Start a fresh practice book when storage is disabled or invalid. */
  }
  return makeBook()
}
export function tune(book: Book, lesson: number, s: Settings): Book {
  return { ...book, settings: book.settings.map((current, i) => (i === lesson ? s : current)) }
}
export function expose(book: Book, lesson: number): Book {
  const s = book.settings[lesson]
  const id = book.serial + 1
  const passed = advice(lesson, s) || book.passed.includes(lesson) ? book.passed : [...book.passed, lesson]
  let kept = 0
  const previous = book.roll.filter((x) => x.lesson !== lesson || ++kept < 8)
  return { ...book, passed, roll: [{ lesson, id, s }, ...previous], serial: id }
}
export function retry(book: Book, lesson: number): Book {
  return {
    ...tune(book, lesson, startAt(lesson)),
    passed: book.passed.filter((x) => x !== lesson),
    roll: book.roll.filter((x) => x.lesson !== lesson),
  }
}
export const matching = (book: Book, x: Exposure) =>
  book.roll.filter((item) => x.id !== item.id && evening(item.lesson) === evening(x.lesson))
