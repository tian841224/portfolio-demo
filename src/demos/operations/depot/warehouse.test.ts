import { expect, test } from 'vitest'
import {
  active,
  apply,
  available,
  bins,
  box,
  feedback,
  inventory,
  orderById,
  orders,
  packed,
  products,
  propose,
  reserved,
  start,
  supply,
  total,
  type Command,
  type Warehouse,
} from './warehouse'

const ref = 'IN-401',
  sku = 'F110'
const left = 'SO-701',
  right = 'SO-702'
const ids = [left, right]
const receiving: Command[] = [
  { op: 'receive', ref, sku, qty: 5 },
  { op: 'put', ref, sku, qty: 3, bin: 'A-01' },
  { op: 'put', ref, sku, qty: 2, bin: 'A-02' },
]
const release: Command = { op: 'release', wave: 'W-101' }
const allocated = [...receiving, { op: 'wave', ids } as Command]
function check(s: Warehouse) {
  for (const p of products) {
    const sku = p.code
    const initial = bins.filter((b) => b.sku === sku).reduce((n, b) => n + b.start, 0)
    const received = supply
      .filter((r) => r.sku === sku)
      .reduce((n, r) => n + (s.received[r.id] || 0), 0)
    const adjusted = s.audits
      .filter(
        (a) => a.state === 'done' && a.reason && bins.some((b) => b.id === a.bin && b.sku === sku),
      )
      .reduce((n, a) => n + a.second! - a.before, 0)
    const inv = inventory(s, sku)
    expect(inv.physical + inv.shipped).toBe(initial + received + adjusted)
    expect(inv.shelf).toBe(inv.usable + inv.held + inv.locked)
    expect(Math.min(...Object.values(inv))).toBeGreaterThanOrEqual(0)
  }
  for (const b of bins) {
    expect(s.shelf[b.id]).toBeLessThanOrEqual(b.limit)
    expect(reserved(s, b.id)).toBeLessThanOrEqual(s.shelf[b.id])
  }
}
function run(actions: Command[], base = start()) {
  return actions.reduce((s, c) => {
    const next = apply(s, c)
    check(next)
    return next
  }, base)
}
function takeAll() {
  const s = run(allocated)
  return run(
    s.waves[0].route.map(({ bin, sku, qty }) => ({ op: 'pick', bin, sku, qty, wave: 'W-101' })),
    s,
  )
}

test('實收、待上架、可用與未到分開，改錯儲位和超收都不改存量', () => {
  const state = run(receiving.slice(0, 1))
  expect(inventory(state, sku)).toMatchObject({ shelf: 1, dock: 5, usable: 1 })
  expect(propose(state, ids).short).toEqual([{ sku, qty: 4 }])
  expect(() => apply(state, { op: 'wave', ids })).toThrow()
  expect(() => apply(state, { op: 'receive', ref, qty: 2, sku })).toThrow()
  expect(() => apply(state, { op: 'receive', ref, qty: 1, sku: 'M204' })).toThrow()
  expect(() => apply(state, { op: 'put', ref, qty: 1, sku, bin: 'B-02' })).toThrow()
  for (const qty of [0, 1.5, -1, 4, NaN, Infinity])
    expect(() => apply(state, { op: 'put', ref, qty, sku, bin: 'A-01' })).toThrow()
  expect(state.received[ref]).toBe(5)
  const filled = run([
    ...receiving,
    { op: 'receive', ref, qty: 1, sku },
    { op: 'put', ref, qty: 1, sku, bin: 'A-02' },
  ])
  expect(inventory(filled, sku)).toMatchObject({ shelf: 7, dock: 0, usable: 7 })
  expect(() => apply(filled, { op: 'receive', ref, qty: 1, sku })).toThrow()
})

test('合併預留只保留未取數，可分次取；有預留不可盤點，動過貨不可解批', () => {
  const before = run(allocated)
  expect(inventory(before, sku)).toMatchObject({ held: 5, usable: 1, physical: 6 })
  const wave = before.waves[0]
  expect(wave.route.map((r) => [r.bin, r.qty])).toEqual([
    ['A-01', 4],
    ['A-02', 1],
    ['A-03', 1],
    ['B-02', 2],
  ])
  expect(() => apply(before, { op: 'wave', ids: [left] })).toThrow()
  expect(() => apply(before, { op: 'assign', bin: 'A-02' })).toThrow()
  const root = run([release, { op: 'wave', ids }], before)
  expect(root.waves[0].id).toBe('W-102')
  const s = run([{ op: 'pick', wave: wave.id, sku, bin: 'A-01', qty: 2 }], before)
  expect(inventory(s, sku)).toMatchObject({ held: 3, usable: 1, shelf: 4, cart: 2 })
  expect(() => apply(s, release)).toThrow()
  expect(() => apply(s, { op: 'pick', wave: wave.id, sku, bin: 'A-02', qty: 1 })).toThrow()
  expect(() => apply(s, { op: 'pack', ref: left, box: box(left), sku, qty: 1 })).toThrow()
})

test('兩張訂單共用商品，依箱號分裝、拆封、再封箱出庫，全程同時核對各品項守恆', () => {
  let s = takeAll()
  expect(inventory(s, sku)).toMatchObject({ cart: 5, physical: 6, held: 0, shelf: 1 })
  expect(() => apply(s, { op: 'pack', ref: left, box: box(right), sku, qty: 1 })).toThrow()
  expect(() => apply(s, { op: 'pack', ref: left, box: box(left), sku: 'K305', qty: 1 })).toThrow()
  expect(() => apply(s, { op: 'pack', ref: left, box: box(left), sku, qty: 4 })).toThrow()
  for (const ref of ids) {
    const o = orderById(ref),
      code = box(ref)
    const seal: Command = { op: 'seal', ref, box: code }
    const ship: Command = { op: 'ship', ref, box: code }
    expect(() => apply(s, seal)).toThrow()
    const fill = o.lines.map((l) => ({ op: 'pack' as const, ref, box: code, ...l }))
    s = run(fill, s)
    expect(packed(s.parcels[ref])).toBe(total(o.lines))
    expect(() => apply(s, ship)).toThrow()
    s = run([seal, { op: 'open', ref, box: code }, { op: 'unpack', ref, box: code, sku, qty: 1 }], s)
    expect(() => apply(s, seal)).toThrow()
    s = run([{ op: 'pack', ref, box: code, sku, qty: 1 }, seal, ship], s)
    expect(feedback(s, ship)).toContain('共 ' + total(o.lines) + ' 箱')
    expect(() => apply(s, ship)).toThrow()
    expect(() => apply(s, { op: 'open', ref, box: code })).toThrow()
  }
  expect(inventory(s, sku)).toMatchObject({ shipped: 5, physical: 1, packed: 0, cart: 0 })
  expect(s.log.filter((r) => r.sku === sku && r.detail.startsWith('交運')).map((r) => r.ref)).toEqual(
    ids,
  )
})

test('盤點鎖定、初盤、複盤、退回和核准各自留存，只有核准後才改帳', () => {
  const bin = 'C-02',
    sku = 'G412',
    id = 'CC-31'
  const assigned = run([{ op: 'assign', bin }])
  expect(available(assigned, bin)).toBe(0)
  expect(inventory(assigned, sku).locked).toBe(4)
  const initial = run([{ op: 'count', bin, sku, id, qty: 2 }], assigned)
  expect(initial.shelf[bin]).toBe(4)
  expect(() => apply(initial, { op: 'approve', id, reason: '短少' })).toThrow()
  let s = run([{ op: 'recount', bin, sku, id, qty: 1 }], initial)
  expect(s.shelf[bin]).toBe(4)
  expect(() => apply(s, { op: 'approve', id, reason: '移位後已找回' })).toThrow()
  s = run(
    [
      { op: 'again', id },
      { op: 'recount', bin, sku, id, qty: 0 },
      { op: 'approve', id, reason: '短少' },
    ],
    s,
  )
  expect(s.shelf[bin]).toBe(0)
  expect(active(s, bin)).toBeUndefined()
  expect(() => apply(s, { op: 'approve', id, reason: '短少' })).toThrow()
  expect(s.log.filter((r) => r.detail.startsWith('複盤'))).toHaveLength(2)
  expect(new Set(s.log.map((r) => r.actor)).size).toBe(3)
})

test('鎖定儲位不阻斷月台待上架商品；多批次的分區路線排除鎖定庫位', () => {
  const s = run(receiving.slice(0, 1))
  expect(() => apply(s, { op: 'assign', bin: 'A-02' })).toThrow()
  const two = run(
    [
      { op: 'assign', bin: 'A-01' },
      { op: 'put', ref, sku, bin: 'A-02', qty: 5 },
      { op: 'wave', ids },
      { op: 'wave', ids: orders.slice(2).map((o) => o.id) },
    ],
    s,
  )
  expect(two.waves[0].route[0].bin).toBe('A-02')
  expect(inventory(two, sku)).toMatchObject({ locked: 1, held: 5, usable: 0 })
  const unlocked = run([{ op: 'cancel', id: 'CC-31' }], two)
  expect(available(unlocked, 'A-01')).toBe(1)
})
