import { expect, test } from 'vitest'
import { apply, available, personalLock, releaseIssue, restore, type Action } from './actions'
import { attendance, csv, report, summary, worked } from './attendance'
import { absences, allSlots, changes, dayOff, initial, planned, roles, team, vacant } from './model'

const original = initial()
const fill: Action = { type: 'assign', slot: 35, person: 2 }
const leave: Action = { type: 'leave', person: 0, slots: [18 + 3], note: 0 }
const cover: Action = { type: 'accept', id: 102, person: 0 }
const patch: Action = { type: 'amend', person: 0, day: 0, note: 0, after: { start: 478, end: 1025 } }

test('兩週各需 42 個四小時班。草稿、復原、發布與另一週隔離', () => {
  expect(vacant(original.live, 0)).toEqual([35])
  expect(vacant(original.live, 1)).toHaveLength(2)
  expect(releaseIssue(original, 0)).toContain('缺人')
  expect(() => apply(original, { type: 'publish', week: 0 })).toThrow()
  const ready = apply(original, fill)
  expect(ready.live[35]).toBe(-1)
  expect(changes(ready, 0)).toEqual([35])
  expect(releaseIssue(ready, 0)).toBe('')
  expect(apply(ready, { type: 'undo', week: 0 })).toEqual(original)
  const live = apply(ready, { type: 'publish', week: 0 })
  expect(live.live[35]).toBe(2)
  expect(live.versions).toEqual([2, 1])
  expect(changes(live, 0)).toEqual([])
  expect(report(live, 0).scheduled).toBe(168)
  expect(report(live, 1).scheduled).toBe(160)
  expect(roles.length).toBe(3)
  expect(allSlots(1)).toHaveLength(42)
})

test('排除職務不符、重疊或未完成簽核的時段，不能編輯已出勤日期', () => {
  expect(available(original, 35, 3)).toContain('未受訓')
  expect(available(original, 35, 1)).toContain('同時段')
  expect(() => apply(original, { type: 'assign', slot: 22, person: 6 })).toThrow(/特休/)
  expect(() => apply(original, { type: 'assign', slot: 0, person: 6 })).toThrow(/鎖定/)
  expect(personalLock(original, 24, 6)).toContain('已有申請')
  const changed = apply(original, { type: 'assign', slot: 21, person: 3 })
  expect(() => apply(changed, leave)).toThrow(/店長正在調整/)
  expect(apply(changed, { type: 'discard', week: 0 })).toEqual(original)
})

test('送假只預留額度，退回或撤回復原；核准才改派並扣假，不能重複扣除', () => {
  const asked = apply(original, leave)
  expect(dayOff(asked, 0)).toEqual({ used: 0, pending: 4, balance: 24, available: 20 })
  expect(asked.live).toEqual(original.live)
  expect(() => apply(asked, { type: 'deny', id: 104, reason: -1 })).toThrow()
  expect(dayOff(apply(asked, { type: 'deny', id: 104, reason: 0 }), 0).available).toBe(24)
  expect(dayOff(apply(asked, { type: 'withdraw', id: 104, person: 0 }), 0).available).toBe(24)
  expect(() => apply(asked, { type: 'approve', id: 104, cover: [4] })).toThrow()
  expect(() => apply(asked, { type: 'approve', id: 104, cover: [2] })).toThrow(/已有/)
  const approved = apply(asked, { type: 'approve', id: 104, cover: [7] })
  expect(approved.live[21]).toBe(7)
  expect(approved.draft[21]).toBe(7)
  expect(dayOff(approved, 0)).toEqual({ used: 4, pending: 0, balance: 20, available: 20 })
  expect(absences(approved, 0, 3)).toEqual([21])
  expect(available(approved, 23, 0)).toContain('特休')
  expect(() => apply(approved, { type: 'approve', id: 104, cover: [7] })).toThrow()
})

test('全天申請一次核准兩段，不允許通過一半或超出特休餘額', () => {
  const asked = apply(original, { type: 'leave', person: 2, slots: [20, 23], note: 0 })
  expect(dayOff(asked, 2).available).toBe(0)
  expect(() => apply(asked, { type: 'leave', person: 2, slots: [38], note: 0 })).toThrow(/不足/)
  expect(() => apply(asked, { type: 'approve', id: 104, cover: [5] })).toThrow()
  expect(() => apply(asked, { type: 'approve', id: 104, cover: [5, 0] })).toThrow()
  expect(asked.live[20]).toBe(2)
  const granted = apply(asked, { type: 'approve', id: 104, cover: [5, 5] })
  expect(granted.live[20]).toBe(5)
  expect(granted.live[23]).toBe(5)
  expect(summary(granted, 2, 0).absent).toBe(8)
  expect(() => apply(original, { type: 'leave', person: 8, slots: [32], note: 0 })).toThrow(/不足/)
})

test('受邀者答應再由店長核准，未通過前仍由原值班人出勤', () => {
  expect(() => apply(original, { type: 'approve', id: 102 })).toThrow(/不能核准/)
  expect(() => apply(original, { type: 'accept', id: 102, person: 1 })).toThrow()
  const accepted = apply(original, cover)
  expect(accepted.live[24]).toBe(6)
  expect(available(accepted, 26, 0)).toContain('已答應')
  const approved = apply(accepted, { type: 'approve', id: 102 })
  expect(approved.live[24]).toBe(0)
  expect(planned(approved.live, 0, 0)).toBe(planned(original.live, 0, 0) + 4)
  expect(dayOff(approved, 0).used).toBe(0)
  const declined = apply(original, { type: 'decline', id: 102, person: 0, reason: 1 })
  expect(declined.requests[1].status).toBe('同事婉拒')
  expect(() => apply(declined, cover)).toThrow()
})

test('代班處理時重驗雙方是否仍可出勤；作廢舊的操作', () => {
  const shifted = apply(original, { type: 'assign', slot: 26, person: 0 })
  expect(() => apply(shifted, cover)).toThrow(/同時段/)
  const ask = apply(original, { type: 'offer', person: 0, slot: 21, to: 3, note: 2 })
  expect(() => apply(ask, { type: 'offer', person: 0, slot: 21, to: 3, note: 0 })).toThrow()
  const accepted = apply(ask, { type: 'accept', id: 104, person: 3 })
  const revoked = apply(accepted, { type: 'withdraw', id: 104, person: 0 })
  expect(revoked.live[21]).toBe(0)
  expect(() => apply(revoked, { type: 'approve', id: 104 })).toThrow()
})

test('今日打卡共用向前時鐘，重複打卡無效，午休只扣實際涵蓋部分', () => {
  expect(worked(480, 1020)).toEqual({ rest: 60, minutes: 480 })
  expect(worked(730, 850)).toEqual({ rest: 50, minutes: 70 })
  expect(worked(500, 720)).toEqual({ rest: 0, minutes: 220 })
  const enter: Action = { type: 'punch', person: 0, field: 'start' }
  const exit: Action = { type: 'punch', person: 0, field: 'end' }
  expect(() => apply(original, exit)).toThrow()
  const inShop = apply(original, enter)
  expect(() => apply(inShop, enter)).toThrow()
  expect(() => apply(inShop, exit)).toThrow()
  expect(() => apply(inShop, { type: 'clock', to: 480 })).toThrow()
  const atEnd = apply(inShop, { type: 'clock', to: 1035 })
  const done = apply(atEnd, exit)
  expect(() => apply(done, exit)).toThrow()
  expect(attendance(done, 0, 2)).toMatchObject({ late: 3, rest: 60, minutes: 492, extra: 12 })
  expect(attendance(done, 5, 2).missing).toBe(true)
})

test('補登保留原紀錄，審核前不計分鐘，核准後才寫入報表與 CSV', () => {
  expect(attendance(original, 0, 0).missing).toBe(true)
  expect(() => apply(original, { ...patch, after: { start: 480, end: 1020 } })).toThrow(/不能覆寫/)
  expect(() => apply(original, { ...patch, after: { start: 478, end: 477 } })).toThrow()
  const asked = apply(original, patch)
  expect(() => apply(asked, patch)).toThrow(/已送出/)
  const start = report(original, 0)
  expect(report(asked, 0).minutes).toBe(start.minutes)
  const granted = apply(asked, { type: 'approve', id: 104 })
  expect(attendance(granted, 0, 0)).toMatchObject({ minutes: 487, status: '已補登' })
  expect(granted.requests[0].before).toEqual({ start: 478 })
  expect(report(granted, 0).minutes).toBe(start.minutes + 487)
  expect(report(granted, 0).incomplete).toBe(start.incomplete - 1)
  expect(csv(granted, 0)).toContain('"07:58 – —","忘記打卡"')
  expect(csv(granted, 0)).toContain(team[0].name)
  expect(csv(granted, 0).charCodeAt(0)).toBe(0xfeff)
})

test('重整重建已生效的操作。篡改指令、重複簽核與不支援格式捨棄整批紀錄', () => {
  const actions: Action[] = [
    fill,
    { type: 'publish', week: 0 },
    cover,
    { type: 'approve', id: 102 },
    patch,
    { type: 'approve', id: 104 },
  ]
  expect(restore(JSON.stringify({ version: 1, actions })).state).toEqual(actions.reduce(apply, original))
  for (const raw of [
    null,
    '{}',
    'bad',
    JSON.stringify({ version: 1, actions: [...actions, actions.at(-1)] }),
    JSON.stringify({ version: 1, actions: [fill, { type: 'assign', slot: -1 }] }),
  ]) {
    expect(restore(raw).state).toEqual(original)
  }
})
