import { expect, test } from 'vitest'
import {
  apply,
  available,
  conflict,
  file,
  listed,
  stageText,
  start,
  timeline,
  type Action,
  type State,
} from './hiring'
const id = 'D-18'
const meeting = { slot: 0, peer: 'yu', venue: '一樓會議室' }
const invite: Action = { op: 'invite', id, meeting }
const accept: Action = { op: 'accept', id }
const complete: Action = { op: 'complete', id }
const record: Action = {
  op: 'feedback',
  id,
  data: { by: 'jo', skill: '原型驗證', note: '確定椅背角度' },
}
const other: Action = {
  op: 'feedback',
  id,
  data: { by: 'yu', skill: '問題拆解', note: '試產時程安排' },
}
const offer: Action = { op: 'offer', id, terms: { start: '2027/01/04', salary: 62000 } }
function run(s: State, ...actions: Action[]) {
  return actions.reduce(apply, s)
}
test('面試官、應徵者、場地、既有邀約與無效輸入均可阻擋排定', () => {
  const s = start()
  expect(conflict(s, id, meeting)).toBeUndefined()
  for (const slot of [-1, 1, 2, 3, 13, 15, 25, 2.4]) {
    expect(conflict(s, id, { ...meeting, slot })).toBeDefined()
    expect(() => apply(s, { ...invite, meeting: { ...meeting, slot } })).toThrow()
  }
  expect(conflict(s, id, { ...meeting, slot: 13, venue: '線上面談' })).toBeUndefined()
  expect(conflict(s, id, { ...meeting, slot: 2 })?.id).toBe('D-20')
  expect(conflict(s, id, { ...meeting, slot: 10 })?.id).toBe('M-12')
  expect(conflict(s, id, { ...meeting, slot: 10, venue: '線上面談' })).toBeUndefined()
  expect(() => apply(s, { ...invite, meeting: { ...meeting, peer: 'jo' } })).toThrow()
})
test('待回覆留位、改期或取消釋出，完成後保留當日紀錄', () => {
  let s = apply(start(), invite)
  expect(() => apply(s, complete)).toThrow()
  expect(() => apply(s, invite)).toThrow()
  expect(() => apply(s, { op: 'change', id, day: 3 })).toThrow()
  s = apply(s, { op: 'change', id, day: 1 })
  expect(file(s, id).preference).toBe(1)
  expect(file(s, id).meeting).toBeUndefined()
  s = run(s, invite, accept, { op: 'cancel', id })
  expect(file(s, id).meeting).toBeUndefined()
  s = run(s, invite, accept, complete)
  expect(() => apply(s, { op: 'cancel', id })).toThrow()
  expect(file(s, id).meeting).toEqual(meeting)
})
test('雙人意見不得代填或重複提交，內部記錄不流至應徵者', () => {
  const s = run(start(), invite, accept, complete, record)
  expect(() => apply(s, record)).toThrow()
  expect(() => apply(s, offer)).toThrow()
  expect(() => apply(s, { ...other, data: { ...other.data, by: 'ts' } })).toThrow()
  const after = run(s, other, { op: 'note', id, note: '這是內部筆記' })
  expect(file(after, id).stage).toBe('review')
  expect(timeline(file(after, id)).some((e) => e.private || e.text.includes('內部'))).toBe(false)
  expect(timeline(file(after, id), true).at(-1)?.text).toContain('內部筆記')
})
test('聘書金額、期限、名額一致，待覆、接受保留名額，婉拒釋出', () => {
  const s = run(start(), invite, accept, complete, record, other)
  for (const terms of [
    { ...offer.terms, salary: 1 },
    { ...offer.terms, start: '2025/01/01' },
  ]) {
    expect(() => apply(s, { ...offer, terms })).toThrow()
  }
  const invited = apply(s, offer)
  expect(available(invited, 'design')).toBe(0)
  expect(listed(invited, 'design')).toBe(false)
  expect(() => apply(invited, { op: 'apply', id: 'D-21' })).toThrow()
  const hired = apply(invited, { op: 'hire', id })
  expect(available(hired, 'design')).toBe(0)
  expect(() => apply(hired, { op: 'withdraw', id })).toThrow()
  const declined = apply(invited, { op: 'withdraw', id })
  expect(available(declined, 'design')).toBe(1)
  expect(() => apply(declined, { op: 'hire', id })).toThrow()
})
test('停刊不清除既有申請。重新刊登、投遞、主管初審和結案', () => {
  const s = apply(start(), { op: 'publish', job: 'design', listed: false })
  const record: Action = { op: 'apply', id: 'D-21' }
  expect(() => apply(s, record)).toThrow()
  expect(file(apply(s, invite), id).stage).toBe('invited')
  const next = run(s, { op: 'publish', job: 'design', listed: true }, record)
  expect(() => apply(next, record)).toThrow()
  expect(() => apply(next, { ...invite, id: 'D-21' })).toThrow()
  const end = run(
    next,
    { op: 'screen', id: 'D-21', note: '了解材質測試' },
    { op: 'reject', id: 'D-21', reason: '職缺規劃調整' },
  )
  expect(stageText[file(end, 'D-21').stage]).toBe('已婉拒')
  expect(timeline(file(end, 'D-21')).some((e) => e.text.includes('職缺規劃調整'))).toBe(false)
})
