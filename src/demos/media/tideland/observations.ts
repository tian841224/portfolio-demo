import { bands, specimens, tide } from './guide'
export const sites = ['向陽裂隙', '潮濕岩坡', '近海潮池']
export const traits = [
  '扁甲有淡色橫紋',
  '綠色半透明薄片',
  '灰白硬殼有蓋板',
  '斗笠狀殼有放射紋',
  '細小錐狀螺殼',
  '厚圓螺殼有疣突',
]
export const specimenName = (index: number) => specimens[index]?.name ?? '尚未命名'
export const times = Array.from({ length: 49 }, (_, i) => 6 + i / 4)
export const storageKey = 'tideland.field.v2'
export type Observation = { species: number; hour: number; place: number; trait: number; detail: string }
export type Entry = Observation & { id: number; past: Observation[] }
export type Draft = Observation & { id: number }
export type Journal = {
  hour: number
  place: number
  band: number
  query: string
  entries: Entry[]
  bookmarks: number[]
  serial: number
  draft: Draft | null
}
export const initial = (): Journal => ({
  hour: 10,
  place: 1,
  band: -1,
  query: '',
  entries: [],
  bookmarks: [],
  serial: 0,
  draft: null,
})
export const validId = (i: number) => Number.isInteger(i) && i >= 0 && i < specimens.length
function validPlace(n: number) {
  return Number.isInteger(n) && n >= 0 && n < bands.length
}
function valid(x: Observation) {
  return (
    (x.species === -1 || validId(x.species)) &&
    validPlace(x.place) &&
    times.includes(x.hour) &&
    (x.trait === -1 || validId(x.trait)) &&
    typeof x.detail === 'string' &&
    x.detail.length <= 300
  )
}
export const hasEvidence = (x: Observation) => x.trait !== -1 || x.detail.trim().length > 0
export const stage = (x: Observation) =>
  x.species < 0 ? '待辨識' : x.trait < 0 || x.trait !== x.species ? '待核對' : '特徵相符'
export const mismatch = (x: Observation) => x.trait >= 0 && x.species !== x.trait
export const submerged = (x: { place: number; hour: number }) => tide(x.hour).exposed <= x.place
export function details({ species, hour, place, trait, detail }: Observation): Observation {
  return { species, hour, place, trait, detail }
}
export function load(): Journal {
  try {
    const j: Journal = JSON.parse(sessionStorage.getItem(storageKey) ?? 'null')
    if (
      !times.includes(j.hour) ||
      !validPlace(j.place) ||
      !(j.band === -1 || validPlace(j.band)) ||
      typeof j.query !== 'string' ||
      j.query.length > 40 ||
      !Number.isSafeInteger(j.serial) ||
      j.serial < 0 ||
      !j.bookmarks.every(validId) ||
      new Set(j.bookmarks).size !== j.bookmarks.length ||
      !j.entries.every(
        (e, i) =>
          valid(e) &&
          hasEvidence(e) &&
          Number.isSafeInteger(e.id) &&
          e.id > 0 &&
          e.id <= (i ? j.entries[i - 1].id - 1 : j.serial) &&
          e.past.every((old) => valid(old) && hasEvidence(old)),
      )
    )
      return initial()
    const d = j.draft
    if (d && (!valid(d) || (d.id !== 0 && !j.entries.some((v) => v.id === d.id))))
      return { ...j, draft: null }
    return j
  } catch {
    return initial()
  }
}
export function newDraft(j: Journal, species = -1): Draft {
  return {
    id: 0,
    species,
    hour: j.hour,
    place: validId(species) ? specimens[species].band : j.place,
    trait: -1,
    detail: '',
  }
}
export function storeEntry(j: Journal): Journal {
  const d = j.draft
  if (!d || !valid(d) || !hasEvidence(d)) return j
  const observation = details({ ...d, detail: d.detail.trim() })
  if (d.id === 0) {
    const serial = j.serial + 1
    return { ...j, serial, draft: null, entries: [{ ...observation, id: serial, past: [] }, ...j.entries] }
  }
  const original = j.entries.find((v) => v.id === d.id)
  if (!original) return j
  const previous = details(original)
  if (JSON.stringify(previous) === JSON.stringify(observation)) return { ...j, draft: null }
  return {
    ...j,
    draft: null,
    entries: j.entries.map((v) =>
      v.id === d.id ? { ...observation, id: v.id, past: [previous, ...v.past] } : v,
    ),
  }
}
export function removeEntry(j: Journal, id: number | 'all'): Journal {
  return {
    ...j,
    entries: id === 'all' ? [] : j.entries.filter((x) => x.id !== id),
    draft: id === j.draft?.id || (id === 'all' && j.draft?.id) ? null : j.draft,
  }
}
export function results(j: Journal) {
  const q = j.query.trim().toLowerCase()
  return specimens
    .map((s, index) => ({ s, index }))
    .filter(
      ({ s, index }) =>
        (j.band < 0 || j.band === s.band) &&
        [s.name, s.latin, s.group, s.title, traits[index], s.clue].some((t) => t.toLowerCase().includes(q)),
    )
}
