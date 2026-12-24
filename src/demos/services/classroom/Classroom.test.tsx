import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterEach, test, expect } from 'vitest'
import Classroom from './Classroom'
import {
  apply,
  initial,
  load,
  key,
  mark,
  mine,
  names,
  notice,
  requestProblem,
  signed,
  replay,
  type Command,
} from './register'

afterEach(() => {
  cleanup()
  sessionStorage.clear()
})
const [student, sibling] = mine
const request = { type: 'request', student, from: 0, to: 1, reason: 0, note: '' } as const
const read = { type: 'read', id: 1, version: 1, student } as const
const answer = { type: 'answer', id: 1, version: 1, student, yes: true, note: '可以參加' } as const
const revised = {
  type: 'publish',
  id: 1,
  version: 1,
  day: 0,
  title: '參訪更正',
  body: '改在校內進行',
  due: 4,
} as const

test('家長請假、同日衝突、整班點名與撤銷後還原各日狀態', () => {
  const pending = replay([
    { type: 'mark', student, day: 0, status: 3 },
    { type: 'mark', student, day: 1, status: 2 },
    request,
  ])
  expect(mark(pending, student, 0)).toBe(3)
  expect(requestProblem(pending, { ...request, from: 1, to: 3 })).toContain('已有假單')
  expect(apply(pending, request)).toBe(pending)
  const approved = apply(pending, { type: 'approve', id: 1 })
  expect(apply(approved, { type: 'mark', student, day: 0, status: 0 })).toBe(approved)
  expect(apply(approved, { type: 'withdraw', id: 1 })).toBe(approved)
  const other = apply(approved, { type: 'mark', student: sibling, day: 0, status: 2 })
  const all = apply(other, { type: 'all', day: 0 })
  expect(mark(all, student, 0)).toBe(4)
  expect(mark(all, student, 1)).toBe(4)
  expect(mark(all, sibling, 0)).toBe(2)
  expect(names.filter((_, i) => mark(all, i, 0) === 1)).toHaveLength(22)
  const revoked = apply(all, { type: 'revoke', id: 1, feedback: '行程取消' })
  expect([0, 1, 2].map((day) => mark(revoked, student, day))).toEqual([3, 2, 0])
  expect(revoked.history.at(-1)).toContain('行程取消')
  expect(apply(revoked, request).leave).toHaveLength(2)
})
test('假單可撤回重送，拒絕時須有原因', () => {
  const pending = replay([request, { type: 'withdraw', id: 1 }, request])
  expect(apply(pending, { type: 'approve', id: 1 })).toBe(pending)
  expect(apply(pending, { type: 'reject', id: 2, feedback: ' ' })).toBe(pending)
  expect(apply(pending, { type: 'reject', id: 2, feedback: '日期有誤' }).leave[0]).toMatchObject({
    status: '已退回',
    feedback: '日期有誤',
  })
})
test('家長簽閱不等同回覆，追加作業與勾選的重新簽閱範圍分開', () => {
  const state = replay([
    { type: 'sign', student: sibling, day: 0 },
    { type: 'sign', student, day: 0 },
    { type: 'sign', student, day: 1 },
    { type: 'complete', id: 1, student, done: true },
  ])
  expect(signed(state, 0, student)).toBe(false)
  expect(signed(state, 0, sibling)).toBe(true)
  expect(notice(state, 1)?.read).not.toContain(student)
  const assignment = { type: 'assign', subject: 2, day: 0, body: '帶放大鏡' } as const
  const newer = apply(state, assignment)
  expect(signed(newer, 0, sibling)).toBe(false)
  expect(signed(newer, 1, student)).toBe(true)
  expect(apply(newer, assignment)).toBe(newer)
})
test('已讀、回覆、修改與過期不能重複計數，舊回覆獨立保留，不能跨版送出', () => {
  const s = initial()
  expect(apply(s, answer)).toBe(s)
  const opened = apply(s, read)
  expect(apply(opened, read)).toBe(opened)
  expect(notice(opened, 1)?.read).toHaveLength(6)
  const sent = apply(opened, answer)
  expect(apply(sent, answer)).toBe(sent)
  const changed = apply(sent, { ...answer, yes: false })
  expect(notice(changed, 1)?.answers).toHaveLength(4)
  const expired = Array.from({ length: 3 }).reduce<typeof s>(
    (day) => apply(day, { type: 'advance' }),
    changed,
  )
  expect(apply(expired, answer)).toBe(expired)
  expect(apply(expired, { ...revised, due: 2 })).toBe(expired)
  const update = apply(expired, revised)
  expect(notice(update, 1)).toMatchObject({ version: 2, answers: [], read: [] })
  expect(update.notices[1].answers.at(-1)?.yes).toBe(false)
  expect(apply(update, { ...revised, due: 3 })).toBe(update)
  expect(apply(update, read)).toBe(update)
  expect(apply(update, answer)).toBe(update)
  const latest = apply(apply(update, { ...read, version: 2 }), { ...answer, version: 2 })
  expect(notice(latest, 1)?.answers).toHaveLength(1)
})
const click = (text: string | RegExp) => fireEvent.click(screen.getByText(text, { selector: 'button' }))
const open = (entry: string) =>
  render(
    <MemoryRouter initialEntries={[entry]}>
      <Classroom />
    </MemoryRouter>,
  )
test('回條直接連結、重新整理與導師查閱不會生成第二份回覆', () => {
  open('/?view=reply&id=1')
  fireEvent.click(screen.getByLabelText('參加'))
  click('送出回條')
  cleanup()
  open('/?view=reply&id=1')
  expect(screen.getByText(/已回覆　參加/, { normalizer: (s) => s })).toBeDefined()
  click('導師')
  expect(load().log).toHaveLength(2)
  expect(screen.getByText(/已回覆 4/)).toBeDefined()
})
test('手機動線從假單切到教師端，核准後點名簿停用該座號', () => {
  open('/?view=leave')
  click('送出假單')
  click('切換導師審核')
  click('核准假單')
  click('看點名簿')
  expect(screen.getByText('予安', { selector: '.ac-seats b' }).closest('button')?.disabled).toBe(true)
  expect(sessionStorage.getItem(key)).toContain('approve')
})
