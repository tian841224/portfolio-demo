import { dining } from './dimensions'
import * as T from 'three'
import { Atelier, brass, ink, paper } from './atelier'
import { books } from './details'

export function cup(a: Atelier, x: number, y: number, z: number, color: number) {
  const rim = [
    [0, 0],
    [1.17, 0],
    [1.34, 0.36],
    [1.38, 2.78],
    [1.21, 2.78],
    [1.16, 0.22],
    [0, 0.21],
  ]
  const mug = new T.LatheGeometry(
    rim.map((p) => new T.Vector2(...p)),
    26,
  )
  a.add(mug.translate(x, y, z), color, 'plain', 1, [[8, 4]])
  const handle = new T.TorusGeometry(0.88, 0.18, 7, 18)
  a.add(handle.translate(x + 1.32, y + 1.54, z), color, 'plain', 1, [[5, 1]])
  a.rod([x, y + 2.37, z], [x, y + 2.4, z], 1.21, 0x623e29, 1.21, 'plain', 24)
}

export function livingDetails(a: Atelier) {
  const box = a.box.bind(a)
  // Stitched border and a double line woven at the short ends of the rug.
  for (const z of [51, 52.4, 139.6, 141]) box(110, 0.739, z, 75, 0.064, 0.2, 0xad9878)
  for (const z of [66.2, 115.8]) box(106, 13.7, z, 28, 0.22, 0.5, 0x987458, 'wood')
  box(108, 16.77, 105, 7.1, 0.05, 5.2, 0xf9f5eb, 'plain', 0.02, [0, -0.13, 0])
  box(108, 16.82, 105, 4.6, 0.025, 3.4, 0x495444, 'plain', 0, [0, -0.13, 0])
  a.rod([113, 15.07, 91], [113, 15.31, 91], 2.34, 0x887259, 2.34, 'wood', 24)
  cup(a, 113, 15.32, 91, 0xe2e0d5)
  a.rod([102, 15.1, 107], [102, 15.24, 107], 2.15, 0x8f7450, 2.15, 'wood', 24)
  cup(a, 102, 15.24, 107, 0xa9b1a5)
  // A turntable set into the media unit.
  box(199, 16, 86, 10, 1.31, 15, 0x292c2e, 'plain', 0.3)
  a.rod([199, 16.6, 84], [199, 16.96, 84], 4.57, 0x171719, 4.57, 'plain', 32)
  a.rod([199, 16.95, 84], [199, 17, 84], 1.45, 0xc79b72, 1.45, 'plain', 20)
  a.rod([202, 17.1, 92], [197, 17.3, 89], 0.14, brass, 0.14, 'metal')
  // Small wooden tea tray by the balcony, stacked magazines underneath.
  box(177, 0.46, 46, 15, 0.85, 8, 0x77614b, 'wood', 0.23)
  box(177, 9, 46, 15, 1, 8, 0xe5ccab, 'wood', 0.25)
  for (const x of [170.2, 183.8]) box(x, 4.9, 46, 1, 8.1, 7.6, 0xe5ccab, 'wood', 0.16)
  books(a, 177, 1.04, 46, 4, false)
}

export function cooking(a: Atelier) {
  const box = a.box.bind(a)
  // Gloss tile splashback and a rail of utensils.
  for (let j = 0; j < 3; j++)
    for (let i = 0; i < 9; i++) {
      box(
        72 + i * 6.73,
        33.3 + j * 6.54,
        237.58,
        6.64,
        6.45,
        0.65,
        [0xe4e6d9, 0xd1d7c7, 0xd7ddd3][(j * 2 + i) % 3],
        'plain',
        0.14,
      )
    }
  a.rod([89, 46, 234], [120, 46, 234], 0.26, 0xdedbd0, 0.26, 'metal')
  for (const x of [91, 94, 97, 101]) {
    a.rod([x, 46.4, 234], [x, 39.6, 234], 0.27, 0xcfa672, 0.34, 'wood')
    a.ball(x, 39.1, 234, 1.12, 1.61, 0.42, x === 94 ? ink : 0xbb9c74)
  }
  for (const x of [113, 118]) {
    a.rod([x, 30.1, 234], [x, 35, 234], 1.24, 0x697044)
    a.rod([x, 35, 234], [x, 37, 234], 0.65, 0x787d4e)
    a.rod([x, 37, 234], [x, 37.8, 234], 0.58, ink)
    a.rod([x, 31, 234], [x, 33, 234], 1.26, paper)
  }
  for (const sign of [-1, 1]) box(116 + 5 * sign, 35.6, 227, 3.1, 0.95, 1.52, ink, 'plain', 0.37)
  box(112, 57.1, 218.04, 20, 1.16, 0.45, 0x333733, 'plain', 0.16)
  for (let i = 0; i < 5; i++) box(116 + i, 57.1, 217.7, 0.26, 0.42, 0.19, 0xf8cf93, 'lit')
  box(104, 56.21, 227, 6, 0.36, 1, 0xffeabb, 'lit')
  // Rice cooker, chopping boards, tea towel and notes on the fridge.
  a.rod([56, 30, 206], [56, 37.3, 206], 4.7, 0x939c89, 5.25, 'plain', 32)
  a.rod([56, 37.3, 206], [56, 37.8, 206], 5.45, ink, 5.45, 'plain', 32)
  a.ball(56, 37.72, 206, 5.32, 1.51, 5.32, 0xd7d4c9)
  box(56, 39.21, 206, 4.7, 1.26, 1.12, ink, 'plain', 0.4)
  box(61.1, 33.9, 206, 0.8, 2.8, 2.4, 0x484d41, 'plain', 0.34)
  box(49.7, 36, 199, 0.94, 13, 8, 0xdbbb91, 'wood', 0.46, [0, 0, -0.18])
  box(96, 21.4, 214.71, 6.89, 10.74, 0.83, 0x818b7b, 'cloth', 0.32)
  for (const y of [17, 17.61]) box(96, y, 214.2, 6.9, 0.15, 0.24, 0xe7dfc9)
  for (const [y, z] of [
    [52, 174],
    [58, 166],
    [48, 165],
  ]) {
    box(66.55, y, z, 0.18, 5.2, 4.62, paper, 'plain', 0, [0.154, 0, 0])
    box(66.72, y, z, 0.23, 2.64, 3.3, y === 48 ? 0x9f6256 : 0x496257, 'plain', 0, [0.154, 0, 0])
    a.ball(66.93, y + 2.21, z, 0.31, 0.48, 0.48, y === 52 ? 0xb74c34 : 0x674b36)
  }
  for (const { x, back: dir } of dining.chairs) {
    const z = 166 + dir * 6.25
    for (const sign of [-1, 1]) {
      a.rod(
        [x - 5 + sign * 0.35, 26.18, z - 3.35 * dir],
        [x - 5 + sign * 0.21, 26.18, z + 3.6 * dir],
        0.087,
        0x4b3724,
        0.14,
        'wood',
      )
    }
    box(x - 5, 26.12, z - 1.24 * dir, 2, 0.31, 0.86, 0x98967f, 'plain', 0.09)
  }
}

export function bathroom(a: Atelier) {
  const box = a.box.bind(a)
  const chrome = 0xdad6ce
  // Raised threshold, frameless shower panel and fixtures.
  box(209.5, 34, 210, 18, 0.28 + 64, 0.14, 0xffffff, 'glass')
  box(212, 66, 210, 23.41, 0.49, 0.56, chrome, 'metal')
  box(218.5, 34, 210, 0.33, 64, 0.5, chrome, 'metal')
  for (const y of [10, 56]) box(201, y, 210, 2.45, 3, 1.15, chrome, 'metal', 0.18)
  a.rod([203, 38, 175], [209, 38, 175], 0.49, chrome, 0.49, 'metal')
  a.rod([209, 38, 175], [209, 35.4, 175], 0.49, chrome, 0.49, 'metal')
  a.rod([202, 35, 185], [202, 35, 175], 0.23, chrome, 0.23, 'metal')
  a.rod([204, 29, 182], [204, 34, 182], 1.47, 0x816551)
  a.rod([204, 34, 182], [204, 35.2, 182], 0.46, ink)
  box(204.6, 35.3, 182, 1.67, 0.45, 0.42, ink)
  box(216, 17.8, 175, 1, 1.51, 7, chrome, 'metal', 0.31)
  a.rod([238, 1.06, 228], [238, 1.2, 228], 2.25, chrome, 2.25, 'metal', 24)
  for (let i = -1; i <= 1; i++) box(238, 1.26, 228 + i, 2.9, 0.12, 0.22, ink)
  // Towel rail opposite the basin, outside the splash zone.
  a.rod([251.4, 43, 169], [251.4, 43, 191], 0.31, chrome, 0.31, 'metal')
  for (const z of [169, 191]) a.rod([251.4, 43, z], [254, 43, z], 0.48, chrome, 0.48, 'metal')
  box(250.86, 35.17, 178, 1.21, 16.73, 11.91, 0x77877a, 'cloth', 0.32)
  box(250.21, 28.14, 178, 0.24, 0.3, 11.7, paper)
  box(228, 0.83, 185, 16, 0.53, 21, 0xada795, 'cloth', 0.2)
  for (const x of [221, 222, 234, 235]) box(x, 1.16, 185, 0.46, 0.15, 20, paper)
  a.rod([204, 26.93, 198], [204, 27.42, 198], 1.08, chrome, 1.08, 'metal')
  box(237, 48, 237, 2.17, 1.67, 1.32, chrome, 'metal', 0.3)
}

export function study(a: Atelier) {
  const box = a.box.bind(a)
  box(316, 32, 233, 23, 13, 1.54, 0x343839, 'plain', 0.6)
  box(316, 32, 232, 21, 11, 0.41, 0x243a43, 'plain', 0.2)
  box(316, 26.61, 224, 23, 0.83, 15, 0xadb2b3, 'plain', 0.32)
  box(316, 27, 226, 20, 0.22, 7, 0x414849, 'plain', 0.12)
  for (let i = 0; i < 4; i++)
    for (let j = 0; j < 11; j++)
      box(307.09 + 1.79 * j, 27.13, 223.44 + i * 1.6, 1.6, 0.11, 1.39, 0x242525, 'plain', 0.05)
  box(316, 27.05, 219.82, 8, 0.15, 4.1, 0x979f9d)
  for (const [x, y, c] of [
    [290, 41, 0x9f7143],
    [298, 46, 0x62715c],
    [306, 43, 0x927475],
  ]) {
    box(x, y, 237.6, 7.22, 9, 0.42, paper, 'plain', 0.1)
    box(x, y + 2.29, 237.25, 6, 2.36, 0.26, c)
    box(x, y + 4.35, 236.96, 2.61, 1, 0.15, 0xbdac8a)
    for (let i = 0; i < 6; i++)
      box(x - 0.39, y + 0.36 - i * 0.65, 237.27, i === 5 ? 2.85 : 4.5, 0.17, 0.15, 0x8e8e82)
  }
}
