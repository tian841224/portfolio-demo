import {
  absences,
  amendNotes,
  assigned,
  clock,
  correction,
  date,
  halfHours,
  halfOf,
  hours,
  members,
  openRequest,
  planned,
  roles,
  roleOf,
  staffCode,
  stampId,
  team,
  today,
  weekDays,
  type Punch,
  type State,
} from './model'

export function worked(start: number, end: number) {
  const rest = Math.max(0, Math.min(end, 780) - Math.max(start, 720))
  return { rest, minutes: Math.max(0, end - start - rest) }
}
export function showTime(value?: number) {
  return value === undefined ? '—' : clock(value)
}
export function printEntry(v: Punch) {
  return showTime(v.start) + ' – ' + showTime(v.end)
}
export function attendance(s: State, p: number, d: number) {
  const slots = assigned(s.live, p, d)
  const start = slots.length ? hours[halfOf(slots[0])][0] : 0
  const end = slots.length ? hours[halfOf(slots.at(-1)!)][1] : 0
  const entry = s.entries[stampId(d, p)] ?? {}
  const change = correction(s, p, d)
  const pending = !!change && openRequest(change)
  const complete = entry.start !== undefined && entry.end !== undefined
  const absent = absences(s, p, d).length * halfHours
  const missing =
    !!slots.length && !complete && (d < today || (d === today && s.now >= end && entry.start === undefined))
  const { rest, minutes } = complete ? worked(entry.start!, entry.end!) : { rest: 0, minutes: 0 }
  const late = entry.start !== undefined ? Math.max(0, entry.start - start) : 0
  const extra = Math.max(0, minutes - slots.length * halfHours * 60)
  const status = !slots.length
    ? absent
      ? '特休'
      : '休息'
    : complete
      ? change?.status === '已核准'
        ? '已補登'
        : late
          ? '遲到'
          : '已完成'
      : pending
        ? '補登待審'
        : missing
          ? '缺卡'
          : entry.start !== undefined
            ? '出勤中'
            : d > today || s.now < start
              ? '未到班次'
              : s.now === start
                ? '待打卡'
                : '尚未打卡'
  return {
    p,
    d,
    slots,
    start,
    end,
    entry,
    change,
    pending,
    complete,
    missing,
    minutes,
    rest,
    late,
    extra,
    status,
    absent,
  }
}
export type Line = ReturnType<typeof attendance>
export const lineHours = (a: Line) => (a.slots.length ? clock(a.start) + ' – ' + clock(a.end) : '—')
export const duty = (a: Line) => Array.from(new Set(a.slots.map((i) => roles[roleOf(i)]))).join('、')
export function amendmentIssue(s: State, a: Line, patch: Punch) {
  if (!a.missing) return '這一天沒有需要補登的缺卡。'
  if (a.pending) return '已送出補登，請等待店長核對。'
  for (const field of ['start', 'end'] as const) {
    if (a.entry[field] !== undefined && a.entry[field] !== patch?.[field]) return '已打卡的時間不能覆寫。'
  }
  const { start, end } = patch ?? {}
  if (start === undefined || end === undefined || !Number.isInteger(start) || !Number.isInteger(end))
    return '請填寫完整的上下班時間。'
  if (start < 0 || end >= 1440 || end <= start || worked(start, end).minutes === 0)
    return '下班需晚於上班，且不能只涵蓋午休時間。'
  if (start < a.start - 60 || start >= a.end || end <= a.start || end > a.end + 120)
    return '請填當班時段。可提早一小時或延後兩小時。'
  if (a.d === today && end > s.now) return '不能補登未來的時間。'
  return ''
}
export function punchIssue(s: State, p: number, kind: 'start' | 'end') {
  const a = attendance(s, p, today)
  if (!a.slots.length) return '今日沒有排班。'
  if (a.complete) return '今日已完成上下班打卡。'
  if (a.pending) return '補登申請審核中。'
  if (kind === 'start') {
    if (a.entry.start !== undefined) return '已經打過上班卡。'
    if (s.now < a.start - 30) return '最早可在 ' + clock(a.start - 30) + ' 打卡。'
    if (s.now >= a.end) return '班次已結束，請申請補登。'
    return ''
  }
  if (a.entry.start === undefined) return '請先打上班卡。'
  if (!worked(a.entry.start, s.now).minutes) return '請等開始工作後再打下班卡。'
  return ''
}
export function summary(s: State, p: number, week: number) {
  const lines = weekDays(week).map((d) => attendance(s, p, d))
  const sum = (k: 'minutes' | 'extra' | 'absent' | 'late') => lines.reduce((n, a) => n + a[k], 0)
  return {
    p,
    lines,
    scheduled: planned(s.live, p, week),
    minutes: sum('minutes'),
    extra: sum('extra'),
    absent: sum('absent'),
    late: sum('late'),
    incomplete: lines.filter((l) => l.missing).length,
  }
}
export function report(s: State, week: number) {
  const rows = members.map((p) => summary(s, p, week))
  const sum = (k: 'scheduled' | 'minutes' | 'extra' | 'absent' | 'late' | 'incomplete') =>
    rows.reduce((n, r) => n + r[k], 0)
  return {
    rows,
    scheduled: sum('scheduled'),
    minutes: sum('minutes'),
    extra: sum('extra'),
    absent: sum('absent'),
    late: sum('late'),
    incomplete: sum('incomplete'),
  }
}
export function csv(s: State, week: number) {
  const body = [
    [
      '日期',
      '員編',
      '姓名',
      '職務',
      '公告班次',
      '排班時數',
      '特休時數',
      '上班',
      '下班',
      '午休分鐘',
      '出勤分鐘',
      '超時分鐘',
      '遲到分鐘',
      '狀態',
      '補登前',
      '補登原因',
    ],
  ]
  for (const p of members)
    for (const d of weekDays(week)) {
      const a = attendance(s, p, d)
      if (!a.slots.length && !a.absent) continue
      const approved = a.change?.status === '已核准' ? a.change : undefined
      body.push([
        '2027/' + date(d),
        staffCode(p),
        team[p].name,
        duty(a),
        lineHours(a),
        String(a.slots.length * 4),
        String(a.absent),
        showTime(a.entry.start),
        showTime(a.entry.end),
        a.complete ? String(a.rest) : '',
        a.complete ? String(a.minutes) : '',
        a.complete ? String(a.extra) : '',
        a.entry.start !== undefined ? String(a.late) : '',
        a.status,
        approved ? printEntry(approved.before!) : '',
        approved ? amendNotes[approved.note] : '',
      ])
    }
  return (
    '\uFEFF' + body.map((row) => row.map((v) => '"' + v.replaceAll('"', '""') + '"').join(',')).join('\r\n') + '\r\n'
  )
}
export function download(s: State, week: number) {
  const data = new Blob([csv(s, week)], { type: 'text/csv;charset=utf-8' })
  const link = document.createElement('a')
  link.href = URL.createObjectURL(data)
  link.download = '班刻-出勤-2027-06-' + String(7 + week * 7).padStart(2, '0') + '.csv'
  document.body.appendChild(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(link.href), 10000)
}
