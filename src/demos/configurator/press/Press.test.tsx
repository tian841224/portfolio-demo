import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterEach, expect, test } from 'vitest'
import { add, mul, type Panel, carton, cross, dot, hinge, locate, segments, trim, type Vec } from './carton'
import { view, home } from './project'
import {
  average,
  change,
  check,
  estimate,
  fresh,
  initial,
  load,
  spec,
  storeKey,
  type Action,
  type Studio,
} from './studio'
import Press from './Press'

afterEach(() => {
  cleanup()
  sessionStorage.clear()
})
const examples = [initial, { w: 68, h: 110, d: 76 }, { w: 120, h: 185, d: 42 }]
test('十三片共用十二條摺線，各個階段相鄰摺線端點始終重合且不伸縮', () => {
  let worst = 0
  for (const size of examples)
    for (const degree of [0, 7, 13, 25, 45, 48, 57, 67, 71, 84, 97, 100]) {
      const panels = carton(size, degree)
      const lines = segments(panels)
      expect(lines.folds).toHaveLength(12)
      expect(lines.cuts).toHaveLength(48)
      expect(panels).toHaveLength(13)
      for (const { frame, joint } of panels) {
        if (!joint) continue
        const parent = panels.find((p) => p.id === joint.parent)!
        for (const point of hinge(joint)) {
          const u = locate(frame, point),
            v = locate(parent.frame, point)
          for (let i = 0; i < 3; i++) worst = Math.max(worst, Math.abs(u[i] - v[i]))
        }
        const n = cross(frame.u, frame.v)
        worst = Math.max(worst, Math.abs(dot(frame.u, frame.v)), Math.abs(1 - dot(n, n)))
      }
    }
  expect(worst).toBeLessThan(1e-8)
})
test('平張、正反面、側面、插舌和成盒高度符合刀模，正視時沒有內側蓋住主圖', () => {
  for (const size of examples) {
    const { w, d, h } = size
    const shape = trim(size)
    const flat = carton(size, 0)
    const xy = flat.flatMap((p) => p.shape)
    expect(Math.max(...xy.map((p) => p[0])) - Math.min(...xy.map((p) => p[0]))).toBe(shape.w)
    expect(Math.max(...xy.map((p) => p[1])) - Math.min(...xy.map((p) => p[1]))).toBe(shape.h)
    const box = carton(size, 100)
    const corners = (name: string) => {
      const p = box.find((v) => v.id === name)!
      return p.shape.map((a) => locate(p.frame, a))
    }
    const all: Vec[] = box.flatMap((p) => corners(p.id))
    for (const [k, a, b] of [
      [0, 0, w],
      [1, 0, h],
      [2, -d, 0],
    ]) {
      expect(Math.min(...all.map((p) => p[k]))).toBeCloseTo(a, 6)
      expect(Math.max(...all.map((p) => p[k]))).toBeCloseTo(b, 6)
    }
    expect(corners('left')[1][2]).toBeCloseTo(0)
    expect(corners('top')[2][2]).toBeCloseTo(0)
    expect(corners('bottom')[2][2]).toBeCloseTo(-d)
    expect(corners('topTab')[3][1]).toBeGreaterThan(0)
    expect(corners('bottomTab')[3][1]).toBeLessThan(h)
    for (const [yaw, pitch, face] of [
      [0, 0, 'front'],
      [-90, 0, 'right'],
      [180, 0, 'back'],
      [90, 0, 'left'],
      [0, -90, 'top'],
      [0, 90, 'bottom'],
    ] as const) {
      expect(view(size, 100, { yaw, pitch }, 600, 510).surfaces.at(-1)?.panel.id).toBe(face)
    }
    const scene = view(size, 66, home, 320, 280)
    expect(scene.surfaces.length).toBeGreaterThan(5)
    expect(scene.scale).toBeGreaterThan(0)
  }
})
test('含出血拼版與張數，紙材和印費都能獨立驗算，超界稿不得送校', () => {
  expect(estimate(initial)).toMatchObject({
    width: 308,
    height: 280,
    capacity: 2,
    count: 250,
    waste: 20,
    totalSheets: 270,
    board: 2592,
    press: 2781,
    die: 2003,
    finish: 1085,
    net: 8461,
    tax: 423,
    total: 8884,
  })
  expect(estimate({ ...initial, w: 120, d: 76, h: 185 }).capacity).toBe(1)
  expect(estimate({ ...initial, process: 1 }).press).toBe(1176)
  expect(check(initial)).toHaveLength(0)
  for (const patch of [{ brand: '' }, { x: 16 }, { y: -16 }, { scale: 140 }]) {
    const invalid = { ...initial, ...patch }
    const s = change(fresh(), { type: 'edit', draft: invalid })
    expect(change(s, { type: 'submit' })).toBe(s)
    expect(check(invalid).length).toBeGreaterThan(0)
  }
})
function act(s: Studio, ...commands: Action[]) {
  for (const a of commands) {
    const next = change(s, a)
    expect(next, a.type).not.toBe(s)
    s = next
  }
  return s
}
const send: Action = { type: 'submit' }
test('修改意見與價格跟著版本保存，退回後需實際修改，不允許核可舊版', () => {
  const v1 = act(fresh(), send)
  expect(change(v1, send)).toBe(v1)
  const adjusted = { ...initial, paper: 1, brand: 'Dawn' }
  const edit = { type: 'edit', draft: adjusted } as const
  expect(change(v1, edit)).toBe(v1)
  const reason = { type: 'return', version: 1, message: '更換牛皮紙', face: 6 } as const
  expect(change(v1, { ...reason, message: ' ' })).toBe(v1)
  const revise = act(v1, reason)
  expect(change(revise, send)).toBe(revise)
  const spaces = act(revise, { type: 'edit', draft: { ...initial, brand: ' Mori  ' } })
  expect(change(spaces, send)).toBe(spaces)
  const v2 = act(revise, edit, send)
  expect(change(v2, { type: 'approve', version: 1 })).toBe(v2)
  const done = act(v2, { type: 'approve', version: 2 })
  const revised = act(done, { type: 'next' }, { type: 'edit', draft: initial }, send, {
    type: 'withdraw',
    version: 3,
  })
  sessionStorage.setItem(storeKey, JSON.stringify(revised))
  expect(load()).toEqual(revised)
  expect(spec(revised.proofs[1])).toContain('Dawn')
  expect(spec(revised.proofs[0])).toContain('NT$8,884')
  expect(spec(revised.proofs[1])).toContain('自然牛皮卡')
  expect(spec(revised.proofs[0])).toContain('更換牛皮紙')
  expect(done.proofs[0].sample.brand).toBe(initial.brand)
})
const button = (name: string) => fireEvent.click(screen.getByText(name, { selector: 'button' }))
const open = () =>
  render(
    <MemoryRouter>
      <Press />
    </MemoryRouter>,
  )
test('立體樣盒支援鍵盤旋轉，刀模與編輯器共用尺寸及印前檢查', () => {
  open()
  const surface = screen.getByLabelText(/立體紙盒/)
  fireEvent.keyDown(surface, { key: 'ArrowLeft' })
  expect((screen.getByLabelText('樣盒視角') as HTMLSelectElement).value).toBe('-1')
  fireEvent.keyDown(surface, { key: 'Home' })
  expect((screen.getByLabelText('樣盒視角') as HTMLSelectElement).value).toBe('0')
  fireEvent.change(screen.getByLabelText('面寬（mm）'), { target: { value: '100' } })
  button('平面刀模')
  expect(screen.getByText(/326 × 274/)).toBeDefined()
  button('圖文')
  fireEvent.change(screen.getByLabelText('左右位移'), { target: { value: 16 } })
  button('檢查與估價')
  expect((screen.getByText('送出 V1 校樣', { selector: 'button' }) as HTMLButtonElement).disabled).toBe(true)
})
test('工作室送出校樣，客戶確認後才能核可，重新整理仍能查看核可版', () => {
  open()
  button('檢查與估價')
  button('送出 V1 校樣')
  button('核可樣稿')
  expect((screen.getByText('確認核可 V1', { selector: 'button' }) as HTMLButtonElement).disabled).toBe(true)
  fireEvent.click(screen.getByLabelText(/確認版本 V1/))
  button('確認核可 V1')
  cleanup()
  open()
  expect(load().proofs[0].status).toBe('已核可')
  expect(screen.getByText('以此版建立新稿')).toBeDefined()
})

test('校稿意見連結對應面，旋轉後仍能依紀錄找回同一面', () => {
  open()
  button('檢查與估價')
  button('送出 V1 校樣')
  button('退回修改')
  const target = screen.getByLabelText(/修改位置/)
  const cam = () => (screen.getByLabelText('樣盒視角') as HTMLSelectElement).value
  fireEvent.change(target, { target: { value: 6 } })
  expect(screen.getByLabelText('反向插舌紙盒刀模圖')).toBeDefined()
  fireEvent.change(target, { target: { value: 2 } })
  expect(cam()).toBe('3')
  fireEvent.change(screen.getByLabelText('修改意見'), { target: { value: '確認背面品名。' } })
  button('送出修改意見')
  fireEvent.click(screen.getByLabelText('還原視角'))
  expect(cam()).toBe('0')
  button('查看修改位置')
  expect(cam()).toBe('3')
})
test('大批量紙價整元時不受浮點誤差影響，工資逐行進位後計稅', () => {
  expect(average(6467, 200)).toBe('32.34')
  expect(estimate({ ...initial, w: 68, d: 42, h: 123, quantity: 5000, paper: 2, process: 0 })).toMatchObject({
    totalSheets: 2625,
    board: 30975,
    press: 12908,
    die: 1845,
    finish: 6710,
    net: 52438,
    tax: 2622,
    total: 55060,
  })
})
// A crease may touch its neighbour. A non-adjacent edge must not
// pass through the interior of a panel while the carton is closing.
function punctures(a: Panel, b: Panel) {
  const normal = cross(b.frame.u, b.frame.v)
  const vertices = a.shape.map((p) => locate(a.frame, p))
  const side = vertices.map((v) => dot(v, normal) - dot(b.frame.o, normal))
  return vertices.some((p, i) => {
    const next = (i + 1) % vertices.length
    if (side[i] * side[next] >= -0.001) return false
    const t = side[i] / (side[i] - side[next])
    const hit = add(mul(p, 1 - t), mul(vertices[next], t))
    const x = dot(hit, b.frame.u) - dot(b.frame.o, b.frame.u)
    const y = dot(hit, b.frame.v) - dot(b.frame.o, b.frame.v)
    const distances = b.shape.map(([u, v], j) => {
      const [r, s] = b.shape[(j + 1) % b.shape.length]
      return ((x - u) * (s - v) - (y - v) * (r - u)) / Math.hypot(r - u, s - v)
    })
    return distances.every((d) => d > 0.01) || distances.every((d) => d < -0.01)
  })
}
test('插舌預折再關蓋的過程，折片未穿過相鄰以外的面', () => {
  for (const size of examples)
    for (let i = 0; i <= 100; i += 4) {
      const panels = carton(size, i)
      const collision = panels.find((a) =>
        panels.some(
          (b) => a !== b && a.joint?.parent !== b.id && b.joint?.parent !== a.id && punctures(a, b),
        ),
      )
      expect(collision, '進度 ' + i).toBeUndefined()
    }
})
