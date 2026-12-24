import {
  homes,
  last,
  localDay,
  mark,
  periods,
  requireThat,
  results,
  roomSlots,
  rooms,
  slotLabel,
  staff,
  valid,
  type Booking,
  type Estate,
  type Job,
  type Stop,
} from './model'
export type Resolution = { id: number; to: number | null }
export type FacilityChange =
  | { type: 'book'; unit: number; room: number; at: number; party: number }
  | { type: 'reschedule'; unit: number; id: number; at: number; party: number }
  | { type: 'cancel'; unit: number; id: number }
  | { type: 'report'; unit: number; room: number; issue: number }
  | { type: 'block'; room: number; from: number; to: number; resolutions: Resolution[]; job?: number; team?: number }
  | { type: 'release'; id: number }
  | { type: 'start'; id: number }
  | { type: 'finish'; id: number; result: number }
  | { type: 'inspect'; id: number; unit: number; passed: boolean }
  | { type: 'advance'; to: number }

export const points = (s: Estate, unit: number) =>
  homes[unit].points -
  s.bookings.filter((b) => b.unit === unit && !b.cancel).reduce((n, b) => n + rooms[b.room].cost, 0)
export const upcoming = (s: Estate, b: Booking) => !b.cancel && b.at > s.now
export const agenda = (s: Estate, unit?: number) =>
  s.bookings
    .filter((b) => !b.cancel && b.at >= s.now && (unit === undefined || b.unit === unit))
    .sort((a, b) => a.at - b.at)
export const bookingStatus = (s: Estate, b: Booking) =>
  b.cancel ?? (b.at === s.now ? '使用中' : b.at > s.now ? '已預約' : '已結束')
export const bookingAt = (s: Estate, room: number, at: number) =>
  s.bookings.find((b) => !b.cancel && b.room === room && b.at === at)
export const covers = (stop: Pick<Stop, 'from' | 'to'>, at: number) => at >= stop.from && at < stop.to
export const stopAt = (s: Estate, room: number, at: number) =>
  s.stops.find((v) => v.released === undefined && v.room === room && covers(v, at))
export const affected = (s: Estate, room: number, from: number, to: number) =>
  agenda(s).filter((b) => b.room === room && covers({ from, to }, b.at))
export const jobStop = (s: Estate, r: Job) => s.stops.find((v) => v.id === r.stop)
export const bookedBy = (s: Estate, unit: number, at: number) =>
  s.bookings.find((b) => !b.cancel && b.unit === unit && b.at === at)
export const teamFor = (r: Job) => (r.team === undefined ? '未派工' : staff[r.team])
export const reason = (job: Job) => rooms[job.room].faults[job.issue]
export const starts = (day: number) => periods.map((h) => day * 24 + h)
export const turnaround = (s: Estate) =>
  Math.min(last, ...s.stops.filter((v) => v.job !== undefined && v.released === undefined).map((v) => v.to))
export const activeJob = (s: Estate, room: number) => s.jobs.find((job) => job.room === room && job.status !== '已結案')
export const openSlot = (s: Estate, unit: number, room: number, at: number, ignore?: number) => {
  if (!roomSlots.includes(at)) return '非開放時段'
  if (at <= s.now) return '已過時間'
  const stop = stopAt(s, room, at)
  if (stop) return stop.job === undefined ? '保養停用' : '排修停用'
  const booked = bookingAt(s, room, at)
  if (booked && booked.id !== ignore) return booked.unit === unit ? '本戶已訂' : '已額滿'
  const clash = bookedBy(s, unit, at)
  if (clash && clash.id !== ignore) return '本戶另有預約'
  return ''
}

export function busyCrew(s: Estate, team: number, from: number, to: number) {
  return s.stops.find(
    (stop) =>
      stop.released === undefined &&
      stop.job !== undefined &&
      stop.from < to &&
      stop.to > from &&
      s.jobs.some((job) => job.id === stop.job && job.team === team),
  )
}
export function nextRepairSlot(s: Estate, room: number) {
  return roomSlots.find(
    (at) => at > s.now && at <= last && !stopAt(s, room, at) && staff.some((_, team) => !busyCrew(s, team, at, at + 1)),
  )
}
export function blockIssue(s: Estate, room: number, from: number, to: number) {
  if (
    !valid(rooms, room) ||
    !roomSlots.includes(from) ||
    !roomSlots.includes(to - 1) ||
    to <= from ||
    to - from > 3 ||
    localDay(from) !== localDay(to - 1)
  )
    return '請選同一天內一至三小時的開放時段。'
  if (from <= s.now) return '已開始的時段不能停用。'
  if (s.stops.some((v) => v.released === undefined && v.room === room && v.from < to && v.to > from))
    return '時段已經停用，請改選其他時間。'
  return ''
}
export function alternatives(s: Estate, b: Booking, from: number, to: number, selected: Resolution[]) {
  return roomSlots
    .filter(
      (at) =>
        !covers({ from, to }, at) &&
        !openSlot(s, b.unit, b.room, at, b.id) &&
        !selected.some((q) => q.id !== b.id && q.to === at),
    )
    .sort((a, b2) => Math.abs(a - b.at) - Math.abs(b2 - b.at) || a - b2)
}
function startBlock(s: Estate, a: Extract<FacilityChange, { type: 'block' }>) {
  const { room, from, to, resolutions } = a
  const why = blockIssue(s, room, from, to)
  requireThat(!why, why)
  const job = s.jobs.find((j) => j.id === a.job)
  if (a.job !== undefined) {
    requireThat(job && job.room === room && job.status === '待受理', '該報修單已派工或與場地不符。')
    requireThat(a.team !== undefined && valid(staff, a.team), '請指派維修人員。')
    requireThat(!busyCrew(s, a.team, from, to), '這個維修組在同一時間已派往其他現場。')
    requireThat(from <= last, '維修開始時間超出本次模擬，請選擇較早的時段。')
  }
  const clash = affected(s, room, from, to)
  requireThat(Array.isArray(resolutions) && clash.length === resolutions.length, '請先處理每一筆衝突的預約。')
  for (const b of clash) {
    const choice = resolutions.find((q) => q.id === b.id)
    requireThat(!!choice, '有預約還沒選擇處理方式。')
    if (choice.to !== null)
      requireThat(
        alternatives(s, b, from, to, resolutions).includes(choice.to),
        '替代時段已被預約、重複或與本戶行程衝突。',
      )
  }
  const id = (s.stops[0]?.id ?? 100) + 1
  s.stops.unshift({ id, room, from, to, job: job?.id })
  for (const b of clash) {
    const next = resolutions.find((q) => q.id === b.id)!.to
    const cause = job ? '公設排修' : '公設保養'
    if (next === null) {
      b.cancel = '停用退點'
      b.trail.push(mark(s.now, cause + ' · 取消 ' + slotLabel(b.at) + '，退回 ' + rooms[b.room].cost + ' 點'))
    } else {
      b.trail.push(mark(s.now, cause + ' · ' + slotLabel(b.at) + ' 改到 ' + slotLabel(next) + '，點數不變'))
      b.at = next
    }
  }
  if (job) {
    job.team = a.team
    job.status = '已排修'
    job.stop = id
    job.trail.push(mark(s.now, '已派給' + teamFor(job) + ' · ' + slotLabel(from, to) + ' 停用'))
  }
}
export function changeFacility(s: Estate, a: FacilityChange) {
  if ('unit' in a) requireThat(valid(homes, a.unit), '請先選擇住戶。')
  if ('room' in a) requireThat(valid(rooms, a.room), '找不到此公設。')
  switch (a.type) {
    case 'book': {
      const { room, unit, party, at } = a
      const why = openSlot(s, unit, room, at)
      requireThat(!why, why)
      requireThat(Number.isInteger(party) && party > 0 && party <= rooms[room].size, '請核對人數與上限。')
      const cost = rooms[room].cost
      requireThat(points(s, unit) >= cost, '本戶點數不足。')
      s.bookings.unshift({
        id: s.bookings[0].id + 1,
        unit,
        room,
        at,
        party,
        trail: [mark(s.now, '已預約 ' + slotLabel(at) + '，扣除 ' + cost + ' 點')],
      })
      return
    }
    case 'reschedule':
    case 'cancel': {
      const b = s.bookings.find((b) => a.id === b.id)
      requireThat(b && b.unit === a.unit && upcoming(s, b), '找不到可變更的本戶預約。')
      if (a.type === 'cancel') {
        b.cancel = '住戶取消'
        b.trail.push(mark(s.now, '住戶取消，退回 ' + rooms[b.room].cost + ' 點'))
        return
      }
      const why = openSlot(s, b.unit, b.room, a.at, b.id)
      requireThat(!why, why)
      requireThat(Number.isInteger(a.party) && a.party > 0 && a.party <= rooms[b.room].size, '請核對人數與上限。')
      requireThat(a.party !== b.party || a.at !== b.at, '人數與時段沒有變動。')
      b.trail.push(
        mark(s.now, '住戶調整 · ' + slotLabel(b.at) + ' 改為 ' + slotLabel(a.at) + '，共 ' + a.party + ' 人，點數不變'),
      )
      b.at = a.at
      b.party = a.party
      return
    }
    case 'report': {
      const { room, unit, issue } = a
      requireThat(valid(rooms[room].faults, issue), '請選擇現場情況。')
      requireThat(
        !s.jobs.some((j) => j.room === room && j.issue === issue && j.status !== '已結案'),
        '這個問題已在處理中，請勿重複通報。',
      )
      s.jobs.unshift({
        id: s.jobs[0].id + 1,
        unit,
        room,
        issue,
        status: '待受理',
        trail: [mark(s.now, '住戶報修 · ' + rooms[room].faults[issue])],
      })
      return
    }
    case 'block':
      return startBlock(s, a)
    case 'release': {
      const stop = s.stops.find((v) => v.id === a.id)
      requireThat(
        stop && stop.job === undefined && stop.released === undefined && stop.to > s.now,
        '已結束或須由對應維修單完成後才能重新開放。',
      )
      stop.released = s.now
      return
    }
    case 'start':
    case 'finish':
    case 'inspect': {
      const job = s.jobs.find((j) => j.id === a.id)
      requireThat(job, '沒有這筆報修。')
      if (a.type === 'inspect') {
        requireThat(
          job.unit === a.unit && job.status === '待驗收' && typeof a.passed === 'boolean',
          '只有原通報人可驗收完工的修繕。',
        )
        job.status = a.passed ? '已結案' : '待受理'
        if (!a.passed) {
          job.stop = undefined
          job.team = undefined
        }
        job.trail.push(mark(s.now, a.passed ? '住戶確認正常，已結案' : '住戶回報問題仍在，請重新安排維修'))
        return
      }
      const stop = jobStop(s, job)
      requireThat(stop && stop.released === undefined, '目前沒有這筆排修。')
      if (a.type === 'start') {
        requireThat(job.status === '已排修' && s.now >= stop.from, '尚未到排修時間或已經開工。')
        job.status = '維修中'
        job.trail.push(mark(s.now, teamFor(job) + ' 到場維修'))
      } else {
        requireThat(job.status === '維修中' && valid(results, a.result), '需先到場並填寫完工紀錄。')
        job.status = '待驗收'
        stop.released = s.now
        job.trail.push(mark(s.now, teamFor(job) + results[a.result] + '，已解除本次停用，等住戶確認'))
      }
      return
    }
    case 'advance': {
      requireThat(Number.isInteger(a.to) && a.to > s.now && a.to <= last, '只能在展示期間內向前調整時間。')
      requireThat(a.to <= turnaround(s), '請先完成已到期的排修。')
      s.now = a.to
      return
    }
    default:
      throw Error('無法辨識此公設操作。')
  }
}
