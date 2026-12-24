import { expect, test } from 'vitest'
import { cells, homes, initial, last, receipt, rooms, services, stamp, type Estate } from './model'
import {
  activeShare,
  byPriority,
  deadline,
  emptyCells,
  handoffIssue,
  mayRemind,
  pending,
  searchParcels,
  shareStatus,
  stock,
  urgent,
} from './parcels'
import { affected, agenda, alternatives, bookingAt, openSlot, points, stopAt, turnaround } from './rooms'
import { apply, load, type Change } from './state'

const start = initial()
const grant: Change = { type: 'grant', unit: 0, id: 715, friend: 0, hours: 2 }
const received: Change = { type: 'receive', unit: 0, kind: 1, courier: 1, cell: 'C01' }
const ask: Change = { type: 'report', unit: 0, room: 0, issue: 1 }
const block: Change = {
  type: 'block',
  room: 0,
  from: 18,
  to: 20,
  resolutions: [
    { id: 156, to: 17 },
    { id: 155, to: null },
  ],
  job: 42,
  team: 1,
}
const owner: Change = { type: 'collect', id: 715, picker: -1, code: receipt(715) }
const book: Change = { type: 'book', room: 3, at: 19, party: 4, unit: 0 }
const parcel = (s: Estate, id = 715) => s.parcels.find((p) => p.id === id)!
const code = (s: Estate) => parcel(s).shares[0].key
function run(...actions: Change[]) {
  return actions.reduce(apply, start)
}

test('本戶冷藏件優先，保管到期、櫃格與件號可查；移櫃需同類型空位', () => {
  expect(
    pending(start, 0)
      .sort(byPriority)
      .map((p) => p.id),
  ).toEqual([715, 718])
  expect(deadline(parcel(start))).toBe(17)
  expect(stamp(-7)).toBe('9/7 17:00')
  expect(searchParcels(start, 'A 802', 'pending', -1).map((p) => p.id)).toEqual([715, 718])
  expect(searchParcels(start, 'C02', 'pending', 1)[0].id).toBe(715)
  expect(searchParcels(start, 'q0718', 'pending', 0)).toHaveLength(1)
  expect(searchParcels(start, '', 'urgent', -1).map((p) => p.id)).toEqual([712, 714])
  expect(urgent(start, parcel(start, 714))).toBe(true)
  const moved = run({ type: 'move', id: 715, cell: 'C01' })
  expect(emptyCells(moved, 1)).toContain('C02')
  expect(stock(moved, 'C01')?.id).toBe(715)
  expect(() => run({ type: 'move', id: 715, cell: 'A03' })).toThrow()
  expect(() => run({ type: 'move', id: 715, cell: 'C04' })).toThrow()
})
test('收件只允許對應類型，最後一個冷藏格滿了就要先釋放', () => {
  expect(() => run({ ...received, courier: 2 })).toThrow()
  expect(() => run({ ...received, unit: 4 })).toThrow()
  expect(() => run(received, received)).toThrow()
  const full = run(received, { ...received, cell: 'C03', unit: 2 })
  expect(cells(1)).toHaveLength(services[1].count)
  expect(emptyCells(full, 1)).toEqual([])
  expect(pending(full, 2)).toHaveLength(2)
  expect(() => apply(full, { ...received, cell: 'A03' })).toThrow()
  expect(emptyCells(apply(full, owner), 1)).toEqual(['C02'])
})
test('同一戶的兩件包裹不可共用授權，核對取件人、憑證和簽收狀態', () => {
  const active = run(grant)
  const key = code(active)
  expect(activeShare(active, parcel(active))?.to).toBe(0)
  expect(activeShare(active, parcel(active, 718))).toBe(undefined)
  expect(() => run({ ...grant, unit: 1 })).toThrow()
  expect(() => run(grant, grant)).toThrow()
  expect(handoffIssue(active, parcel(active, 718), 0, key)).toContain('不符')
  expect(handoffIssue(active, parcel(active), 1, key)).toContain('不符')
  expect(handoffIssue(active, parcel(active), 0, receipt(715))).toContain('本人')
  const take: Change = { type: 'collect', id: 715, picker: 0, code: key }
  const done = apply(active, take)
  expect(parcel(done).closed).toMatchObject({ picker: homes[0].friends[0], at: 13 })
  expect(() => apply(done, take)).toThrow()
  expect(() => apply(done, owner)).toThrow()
  expect(pending(done, 0).map((q) => q.id)).toEqual([718])
})
test('撤回、逾時與重新授權都能使舊憑證失效，原住戶仍可簽收', () => {
  const sent = run(grant)
  const key = code(sent)
  const revoke: Change = { type: 'revoke', unit: 0, id: 715, key }
  const revoked = apply(sent, revoke)
  expect(handoffIssue(revoked, parcel(revoked), 0, key)).toContain('撤回')
  const newer = apply(revoked, grant)
  expect(code(newer)).not.toEqual(key)
  expect(() => apply(newer, revoke)).toThrow()
  expect(handoffIssue(newer, parcel(newer), 0, key)).toContain('撤回')
  const expired = apply(newer, { type: 'advance', to: 15 })
  expect(shareStatus(expired, parcel(expired), parcel(expired).shares[0])).toBe('已到期')
  expect(handoffIssue(expired, parcel(expired), 0, code(newer))).toContain('到期')
  expect(parcel(apply(expired, owner)).closed?.picker).toBe(homes[0].name)
})
test('逾時件可催領，每日只提醒一次；退回要理由且釋出原格', () => {
  const remind: Change = { type: 'remind', id: 715 }
  const ret: Change = { type: 'return', id: 715, reason: 1 }
  expect(() => run(ret)).toThrow(/尚未/)
  const reminded = run(remind)
  expect(mayRemind(reminded, parcel(reminded))).toBe(false)
  expect(() => run(remind, remind)).toThrow()
  const next = run(remind, { type: 'advance', to: 24 }, remind, ret)
  expect(parcel(next).closed?.reason).toBe(1)
  expect(stock(next, 'C02')).toBeUndefined()
  expect(() => apply(next, owner)).toThrow()
})
test('預約容量、同戶與同場時段、點數、改期與取消一致', () => {
  expect(points(start, 0)).toBe(20)
  expect(() => run({ ...book, at: 20 })).toThrow(/額滿/)
  expect(() => run({ ...book, at: 18 })).toThrow(/另有/)
  expect(() => run({ ...book, party: 7 })).toThrow()
  const s = run(book)
  expect(points(s, 0)).toBe(12)
  expect(bookingAt(s, 3, 19)?.party).toBe(4)
  const reschedule: Change = { type: 'reschedule', unit: 0, id: 157, at: 39, party: 2 }
  const changed = apply(s, reschedule)
  expect(bookingAt(changed, 3, 19)).toBeUndefined()
  expect(bookingAt(changed, 3, 39)?.party).toBe(2)
  expect(points(changed, 0)).toBe(points(s, 0))
  const cancel: Change = { type: 'cancel', unit: 0, id: 157 }
  expect(() => apply(changed, { ...cancel, unit: 1 })).toThrow()
  expect(points(apply(changed, cancel), 0)).toBe(20)
  expect(() => run(book, cancel, cancel)).toThrow()
  expect(() => run(book, { type: 'advance', to: 19 }, cancel)).toThrow()
  expect(() => run(book, { ...book, at: 21 }, { ...book, at: 35 })).toThrow(/點數不足/)
})
test('停用同時處理多戶的改約或退點，缺決定、重複替代時段或衝突不生效', () => {
  const s = run(ask)
  expect(affected(s, 0, 18, 20).map((b) => b.id)).toEqual([156, 155])
  const changed = apply(s, block)
  expect(points(changed, 0)).toBe(points(s, 0))
  expect(points(changed, 1)).toBe(points(s, 1) + rooms[0].cost)
  expect(bookingAt(changed, 0, 17)?.id).toBe(156)
  expect(openSlot(changed, 0, 0, 18)).toContain('停用')
  expect(() => apply(s, { ...block, resolutions: [] })).toThrow()
  expect(() =>
    apply(s, {
      ...block,
      resolutions: [
        { id: 156, to: 17 },
        { id: 155, to: 17 },
      ],
    }),
  ).toThrow()
  expect(() =>
    apply(s, {
      ...block,
      resolutions: [
        { id: 156, to: 40 },
        { id: 155, to: null },
      ],
    }),
  ).toThrow()
  const alternatives0 = alternatives(s, s.bookings[0], 18, 20, [{ id: 155, to: 17 }])
  expect(alternatives0).not.toContain(17)
  expect(alternatives0).not.toContain(18)
  expect(alternatives0).not.toContain(40)
  expect(alternatives0[0]).toBe(16)
  expect(s.stops).toEqual([])
  expect(agenda(s, 0)[0].at).toBe(18)
})
test('公設排修從住戶報修、管理室派工、到場、完工重新開放到原住戶驗收', () => {
  const scheduled = run(ask, block)
  expect(turnaround(scheduled)).toBe(20)
  expect(() => apply(scheduled, { type: 'advance', to: 21 })).toThrow(/排修/)
  expect(() => apply(scheduled, { type: 'release', id: 101 })).toThrow()
  expect(() => apply(scheduled, { type: 'start', id: 42 })).toThrow()
  expect(() => apply(scheduled, { type: 'finish', id: 42, result: 0 })).toThrow()
  expect(() => apply(scheduled, ask)).toThrow()
  const inspected = run(
    ask,
    block,
    { type: 'advance', to: 18 },
    { type: 'start', id: 42 },
    { type: 'finish', id: 42, result: 0 },
  )
  expect(inspected.jobs[0].status).toBe('待驗收')
  expect(stopAt(inspected, 0, 19)).toBeUndefined()
  expect(openSlot(inspected, 0, 0, 19)).toBe('')
  expect(turnaround(inspected)).toBe(last)
  const confirm: Change = { type: 'inspect', id: 42, passed: true, unit: 0 }
  expect(() => apply(inspected, { ...confirm, unit: 1 })).toThrow()
  expect(apply(inspected, confirm).jobs[0].status).toBe('已結案')
  const retry = apply(inspected, { ...confirm, passed: false })
  expect(retry.jobs[0]).toMatchObject({ status: '待受理', team: undefined, stop: undefined })
  expect(retry.jobs[0].trail.length).toBe(5)
})
test('一般保養停用不需報修，手動解除不會還原已處理的預約', () => {
  const stop: Change = { type: 'block', room: 0, from: 18, to: 19, resolutions: [{ id: 156, to: 17 }] }
  expect(() => run({ ...stop, to: 22 })).toThrow()
  expect(() => run(stop, stop)).toThrow()
  const s = run(stop, { type: 'release', id: 101 })
  expect(bookingAt(s, 0, 17)?.id).toBe(156)
  expect(openSlot(s, 0, 0, 18)).toBe('')
  expect(() => apply(s, { type: 'release', id: 101 })).toThrow()
})
test('重整只恢復完整且有效的操作列，無效紀錄會重回示範資料', () => {
  const actions: Change[] = [grant, received, owner, ask, block, book]
  const restored = load(JSON.stringify({ version: 1, actions }))
  expect(restored.s).toEqual(run(...actions))
  for (const bad of [
    null,
    'bad',
    '{}',
    JSON.stringify({ version: 1, actions: [...actions, owner] }),
    JSON.stringify({ version: 1, actions: [{ type: 'advance', to: 999 }] }),
  ]) {
    expect(load(bad)).toEqual({ s: start, actions: [] })
  }
})
test('同組不可同時到兩個現場，相鄰時段、其他組或提前完工後可派工', () => {
  const schedule: Change = { type: 'block', room: 2, from: 19, to: 20, job: 41, team: 1, resolutions: [] }
  const prior = run(ask, block)
  expect(() => apply(prior, schedule)).toThrow(/同一時間/)
  expect(apply(prior, { ...schedule, team: 0 }).jobs[1].status).toBe('已排修')
  expect(apply(prior, { ...schedule, from: 20, to: 21 }).jobs[1].status).toBe('已排修')
  const early = run(
    ask,
    block,
    { type: 'advance', to: 18 },
    { type: 'start', id: 42 },
    { type: 'finish', id: 42, result: 0 },
  )
  expect(apply(early, schedule).jobs[1].status).toBe('已排修')
})

test('展示最後時段可完工驗收，超出後只留報修，不接受無法到場的派工', () => {
  const schedule: Change = { type: 'block', room: 2, from: last, to: last + 1, job: 41, team: 0, resolutions: [] }
  const end = run(
    schedule,
    { type: 'advance', to: last },
    { type: 'start', id: 41 },
    { type: 'finish', id: 41, result: 0 },
    { type: 'inspect', id: 41, unit: 2, passed: false },
  )
  expect(end.jobs[0].status).toBe('待受理')
  expect(() => apply(end, { ...schedule, from: 129, to: 130 })).toThrow(/超出/)
  expect(apply(end, ask).jobs[0].status).toBe('待受理')
})
