import { change, openHotel, type Command, type Hotel } from './hotel'

export const sessionKey = 'tide.shift.log.2'
export type Shift = { state: Hotel; log: Command[]; revision: string }
let memory: { base: string; raw: string } | undefined

function read() {
  try {
    const raw = sessionStorage.getItem(sessionKey) ?? '[]'
    if (memory?.base === raw) return memory.raw
    memory = undefined
    return raw
  } catch {
    return memory?.raw ?? '[]'
  }
}

export function init(): Shift {
  const revision = read()
  try {
    const log: Command[] = JSON.parse(revision)
    const state = log.reduce((s, c) => change(s, c).state, openHotel())
    return { state, log, revision }
  } catch {
    return { state: openHotel(), log: [], revision }
  }
}

// 同一分頁的兩個工作區一次寫入整筆交易。付款失敗不會留下半張訂房。
export function persist(before: Shift, commands: Command[] | 'reset') {
  if (read() !== before.revision) return { changed: true as const, next: init() }
  const log = commands === 'reset' ? [] : [...before.log, ...commands]
  const state =
    commands === 'reset' ? openHotel() : commands.reduce((s, c) => change(s, c).state, before.state)
  const revision = JSON.stringify(log)
  let saved = true
  try {
    sessionStorage.setItem(sessionKey, revision)
    memory = undefined
  } catch {
    memory = { base: memory?.base ?? before.revision, raw: revision }
    saved = false
  }
  return { changed: false as const, next: { state, log, revision }, saved }
}
