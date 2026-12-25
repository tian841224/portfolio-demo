import { test, expect } from 'vitest'
import { drivers, sample } from './work'
import { schedule } from './route'

test('所有收件點皆與河港轉運站連通，車次排除已簽收件，不重複加入同一單', () => {
  for (const t of sample) {
    const trip = schedule(sample, undefined, t)
    expect(trip.stops[0].path.startsWith('M404 315L')).toBe(true)
    expect(trip.stops[0].path.endsWith(t.point.join(' '))).toBe(true)
    expect(Number(trip.km)).toBeGreaterThan(0)
  }
  drivers.forEach((_, i) => {
    const trip = schedule(sample, i)
    expect(trip.stops.every((s) => !s.task.receipt)).toBe(true)
    expect(schedule(sample, i, trip.stops[0].task)).toEqual(trip)
  })
})

test('試排加入司機多站路線，依指定時段排序，里程與前一站終點銜接', () => {
  const route = schedule(sample, 0, sample[0])
  expect(route.stops.map((s) => s.task.id)).toEqual([3, 1, 4])
  expect(route.stops[1].path.startsWith('M644 213L')).toBe(true)
  expect(route.stops[1].marker).not.toEqual(schedule(sample, undefined, sample[0]).stops[0].marker)
  expect(route.stops[1].arrival).toBe('14:30')
  expect(route.stops[2].arrival > '14:30').toBe(true)
  expect(route.km).toBe(route.stops.reduce((sum, s) => sum + s.km, 0).toFixed(1))
  expect(sample[0].driver).toBeUndefined()
})

import { post, type Command, type Freight } from './manifest'
import { countActive, loadOf, reservedFor, totalKg, eventsOf, statusOf } from './work'

test('託運單校驗、重複與超重、已派不可修改，保留作廢履歷', () => {
  const data: Freight = {
    site: 'd',
    time: '15:00–15:30',
    cargo: '文具',
    kg: 65,
    boxes: 4,
    note: '由櫃檯簽收。',
  }
  const save: Command = { type: 'save', data }
  for (const bad of [
    { site: 'unknown' },
    { time: '16:00–15:00' },
    { kg: 0 },
    { boxes: 1.5 },
    { kg: 121 },
  ]) {
    expect(() => post(sample, { ...save, data: { ...data, ...bad } })).toThrow()
  }
  const first = post(sample, save)
  const id = first.task.id
  expect(() => post(first.tasks, save)).toThrow(/仍有待送/)
  expect(() => post(first.tasks, { type: 'assign', driver: 0, id })).toThrow(/載重/)
  expect(() => post(first.tasks, { type: 'assign', driver: 1, id })).toThrow(/滿載/)
  const edit = post(first.tasks, { ...save, id, data: { ...data, kg: 5 } })
  const assigned = post(edit.tasks, { type: 'assign', driver: 2, id })
  expect(loadOf(assigned.tasks, 2)).toBe(0)
  expect(totalKg(reservedFor(assigned.tasks, 2))).toBe(17)
  expect(() => post(assigned.tasks, { ...save, id })).toThrow(/派車/)
  expect(() => post(assigned.tasks, { type: 'cancel', id })).toThrow()
  const cancelled = post(edit.tasks, { type: 'cancel', id })
  expect(cancelled.task.events).toHaveLength(3)
  expect(() => post(cancelled.tasks, { type: 'assign', id, driver: 0 })).toThrow()
})

test('下一站出發後不插隊，重送接續前次位置，阻擋越站與重複簽收', () => {
  let tasks = sample
  const run = (c: Command) => {
    tasks = post(tasks, c).tasks
  }
  const target = { id: 7, driver: 2 }
  run({ ...target, type: 'depart' })
  run({ type: 'assign', id: 1, driver: 2 })
  expect(schedule(tasks, 2).stops[0].task.id).toBe(7)
  expect(() => run({ type: 'depart', id: 1, driver: 2 })).toThrow(/依車次/)
  const proof: Command = { type: 'proof', ...target, choice: '本人簽收' }
  expect(() => run(proof)).toThrow(/抵達/)
  run({ ...target, type: 'arrive' })
  expect(() => run({ ...proof, choice: '管理室代收' })).toThrow(/簽收方式/)
  run(proof)
  expect(countActive(tasks, 2)).toBe(1)
  expect(() => run(proof)).toThrow(/重複/)
  const next = schedule(tasks, 2).stops[0]
  expect(next.path).toMatch(/^M404 315/)
  const back = schedule(tasks, 2).back!
  expect(back.path).toMatch(/^M460 492/)
  expect(back.at).toBeGreaterThan(900)
  expect(() => run({ type: 'depart', id: 1, driver: 2 })).toThrow(/先回站/)
  run({ type: 'back', ...target })
  expect(() => run({ type: 'back', ...target })).toThrow()
  expect(schedule(tasks, 2).stops[0].at).toBe(next.at)
  run({ type: 'depart', id: 1, driver: 2 })
  expect(eventsOf(tasks[0]).at(-1)!.at).toBe(back.at + 6)
  expect(loadOf(tasks, 2)).toBe(8)
  expect(next.late).toBe(true)
})

test('15:00 異常重派或改單不倒退，試排、派車及抵達時間相同', () => {
  let tasks = sample
  const id = 7
  const run = (cmd: Command) => {
    tasks = post(tasks, cmd).tasks
  }
  run({ type: 'depart', id, driver: 2 })
  run({ type: 'arrive', id, driver: 2 })
  run({ type: 'exception', id, driver: 2, choice: '無人應門' })
  const pending = tasks.find((t) => t.id === id)!
  expect(pending.events!.at(-1)!.at).toBe(900)
  expect(statusOf(pending)).toBe('待退回')
  expect(loadOf(tasks, 2)).toBe(12)
  expect(() => run({ type: 'assign', id, driver: 0 })).toThrow(/先回站/)
  expect(() => run({ type: 'cancel', id })).toThrow()
  run({ type: 'back', id, driver: 2 })
  expect(loadOf(tasks, 2)).toBe(0)
  const task = tasks.find((t) => t.id === id)!
  expect(task.events!.at(-1)!.at).toBeGreaterThan(900)
  const trial = schedule(tasks, 0, task).stops.at(-1)!
  expect(trial.at).toBeGreaterThan(900)
  run({
    type: 'save',
    id,
    data: { site: '7', cargo: '文具', time: '15:00–15:30', boxes: 1, kg: 8, note: '由櫃檯簽收。' },
  })
  const revised = schedule(
    tasks,
    0,
    tasks.find((t) => t.id === id),
  ).stops.at(-1)!
  expect(revised.at).toEqual(trial.at)
  run({ type: 'assign', id, driver: 0 })
  for (const next of [3, 4, 7]) {
    run({ type: 'depart', id: next, driver: 0 })
    run({ type: 'arrive', id: next, driver: 0 })
    run({ type: 'proof', id: next, driver: 0, choice: '本人簽收' })
  }
  expect(tasks.find((t) => t.id === id)!.finished).toEqual(trial.at)
})

test('出發前可轉車，裝車整批交接，退件占用實載至回站，新單僅占下趟額度', () => {
  let tasks = sample
  const run = (cmd: Command) => {
    tasks = post(tasks, cmd).tasks
  }
  const find = (id: number) => tasks.find((t) => t.id === id)!
  run({ type: 'assign', driver: 0, id: 5 })
  expect(totalKg(reservedFor(tasks, 0))).toBe(64)
  expect(totalKg(reservedFor(tasks, 1))).toBe(20)
  run({ type: 'assign', driver: 1, id: 5 })
  run({ type: 'depart', driver: 1, id: 5 })
  expect(loadOf(tasks, 1)).toBe(60)
  expect(find(6).loaded).toBe(true)
  expect(() => run({ type: 'assign', driver: 0, id: 6 })).toThrow()
  run({ type: 'arrive', driver: 1, id: 5 })
  run({ type: 'exception', driver: 1, id: 5, choice: '無人應門' })
  expect(loadOf(tasks, 1)).toBe(60)
  expect(() => run({ type: 'back', driver: 1, id: 5 })).toThrow(/送完/)
  const data: Freight = {
    site: 'a',
    cargo: '樣品',
    boxes: 10,
    kg: 120,
    time: '15:00–15:30',
    note: '由櫃檯簽收。',
  }
  run({ type: 'save', data })
  const trial = schedule(tasks, 1, find(10))
  expect(trial.stops.map((s) => s.task.id)).toEqual([6, 10])
  run({ type: 'assign', driver: 1, id: 10 })
  expect(() => run({ type: 'assign', driver: 1, id: 1 })).toThrow(/載重/)
  expect(totalKg(reservedFor(tasks, 1))).toBe(120)
  run({ type: 'depart', driver: 1, id: 6 })
  run({ type: 'arrive', driver: 1, id: 6 })
  run({ type: 'exception', driver: 1, id: 6, choice: '收件人改期' })
  expect(schedule(tasks, 1).returns).toHaveLength(2)
  expect(loadOf(tasks, 1)).toBe(60)
  expect(() => run({ type: 'back', driver: 1, id: 5 })).toThrow()
  expect(() => run({ type: 'depart', driver: 1, id: 10 })).toThrow()
  run({ type: 'back', driver: 1, id: 6 })
  expect(loadOf(tasks, 1)).toBe(0)
  for (const id of [5, 6]) {
    expect(statusOf(find(id))).toBe('待派車')
    expect(eventsOf(find(id)).at(-1)!.at).toBe(trial.back!.at)
  }
  run({ type: 'depart', driver: 1, id: 10 })
  expect(loadOf(tasks, 1)).toBe(120)
  run({ type: 'arrive', driver: 1, id: 10 })
  expect(eventsOf(find(10)).at(-1)!.at).toBe(trial.stops[1].at)
})
