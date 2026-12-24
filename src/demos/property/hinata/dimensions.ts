import { plans, type Layout } from './homes'

export type Rect = readonly [x1: number, z1: number, x2: number, z2: number]
export const centre = ([x1, z1, x2, z2]: Rect) => ({
  x: (x1 + x2) / 2,
  z: (z1 + z2) / 2,
  w: x2 - x1,
  d: z2 - z1,
})
// Interior area is measured to the wall centreline. The advertised gross
// area includes shared areas and balconies and does not scale the interior.
export const footprint: Rect = [45, 28, 354, 240]
export const ping = 400 / 121
const { w, d } = centre(footprint)
export const units = (layout: Layout) => Math.sqrt((w * d) / (plans[layout].inside * ping))
const box = (x: number, z: number, w: number, d: number): Rect => [x - w / 2, z - d / 2, x + w / 2, z + d / 2]

// All three interior openings face the common hall. Panels retract into
// partitions. The bathroom uses overlapping leaves to fit its shorter wall.
export const doors = {
  main: { left: 241, right: 274, z: 121, pocket: 1 },
  bath: { left: 219, right: 249, z: 159, pocket: -1 },
  study: { left: 265, right: 298, z: 159, pocket: 1 },
  entry: { left: 137, right: 173, z: 240, pocket: 0 },
}
export const hall: Rect = [191, 123, 351, 157]
const { main, bath, study } = doors
export const walls: Rect[] = [
  [210, 28, 214, main.z + 2],
  [214, main.z - 2, main.left, main.z + 2],
  [main.right, main.z - 2, 354, main.z + 2],
  [198, bath.z - 2, bath.left, bath.z + 2],
  [bath.right, bath.z - 2, study.left, bath.z + 2],
  [study.right, study.z - 2, 354, study.z + 2],
  [196, bath.z - 2, 200, 240],
  [254, study.z + 2, 258, 240],
]
export const jamb = 0.8
export const casing: Rect[] = Object.values(doors).flatMap((d) =>
  [d.left, d.right].map((x) => box(x, d.z, 2 * jamb, 5)),
)
export function windows(layout: Layout) {
  const east = layout === 'east'
  return [
    { wall: 28, start: 92, end: 164, low: 0, shade: 14 },
    { wall: 28, start: 249, end: 321, low: 26, shade: 10 },
    { wall: 45, start: 47, end: 132, low: 32, shade: 10 },
    { wall: 354, start: 170, end: east ? 226 : 196, low: 32, shade: east ? 5 : 3 },
  ]
}
export const dining = {
  top: box(119, 166, 44, 24),
  chairs: [107.8, 130.2].flatMap((x) => [-1, 1].map((back) => ({ x, z: 166 + 11.5 * back, back }))),
}
export const chairFoot = (x: number, z: number, back: number) => box(x, z + back * 1.6, 14, 16)
const shared = {
  sofa: box(67.5, 86, 28, 87),
  standingLamp: box(85, 43, 10, 10),
  coffee: box(106, 91, 30, 50),
  media: box(201.5, 78, 17, 64),
  planter: box(171, 48, 27, 17),
  galley: [47, 157, 67, 236] as Rect,
  stove: [67, 215, 131, 238] as Rect,
  vanity: [200, 164, 217.5, 186] as Rect,
  toilet: [200, 191, 223, 205] as Rect,
  shower: [200, 209, 219, 211] as Rect,
  entryStorage: [184, 192, 196, 226] as Rect,
}
function furnishings(layout: Layout) {
  const east = layout === 'east',
    unit = units(layout)
  const mattress = (z: number, width: number) => box(351 - unit * 1.03, z, 2.06 * unit, width * unit)
  const master = mattress(75, east ? 1.54 : 1.66)
  const side = box(344, 39, 13, 13)
  const closet = box(214 + unit * 0.31, 72, unit * 0.62, 76)
  const secondary = mattress(220, 0.95)
  const desk = east ? box(311, 226, 78, 20) : box(327, 169, 46, 16)
  const chair = east ? { x: 315, z: 208, back: -1 } : { x: 325, z: 177, back: 1 }
  const shelf = box(326, 167.3, 43, 11.9)
  return { ...shared, master, side, closet, secondary, desk, chair, shelf }
}
export const fixtures = { east: furnishings('east'), west: furnishings('west') }
export function furniture(layout: Layout): Rect[] {
  const f = fixtures[layout]
  return [
    ...Object.values(shared),
    dining.top,
    ...dining.chairs.map((c) => chairFoot(c.x, c.z, c.back)),
    f.master,
    f.side,
    f.closet,
    f.desk,
    chairFoot(f.chair.x, f.chair.z, f.chair.back),
    layout === 'east' ? f.shelf : f.secondary,
  ]
}
