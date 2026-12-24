import {
  countActive,
  drivers,
  eventsOf,
  instructions,
  loadOf,
  proofOptions,
  reasons,
  choicesFor,
  description,
  noteOf,
  slotChoices,
  stopOf,
  weight,
  cargos,
  type Task,
  type Entry,
} from './work'
import { lastStop, schedule } from './route'

export type Freight = {
  site: string
  cargo: string
  boxes: number
  kg: number
  time: string
  note: string
}
export type Command =
  | { type: 'save'; data: Freight; id?: number }
  | { type: 'cancel'; id: number }
  | { type: 'assign'; id: number; driver: number }
  | { type: 'depart' | 'arrive'; id: number; driver: number }
  | { type: 'proof' | 'exception'; id: number; driver: number; choice: string }
export const available = (tasks: Task[], i: number, t: Task) =>
  countActive(tasks, i) >= drivers[i].limit
    ? '已滿載'
    : loadOf(tasks, i) + weight(t) > drivers[i].kg
      ? '超出載重'
      : ''
export const editable = (t: Task) => !t.cancelled && t.driver === undefined
const stamp = (t: Task) => eventsOf(t).at(-1)!.at
function verify(valid: unknown, message: string): asserts valid {
  if (!valid) throw new Error(message)
}
export function post(tasks: Task[], cmd: Command) {
  const t = tasks.find((row) => row.id === cmd.id)
  const previous = t ? eventsOf(t) : []
  const changed = (target: Task, patch: Partial<Task>, entry: Entry) => {
    const task = { ...target, ...patch, events: [...previous, entry] }
    return { task, tasks: t ? tasks.map((item) => (item === t ? task : item)) : [...tasks, task] }
  }
  const at = Math.max(t ? stamp(t) : 0, 840)
  if (cmd.type === 'save') {
    verify(cmd.id === undefined || (t && editable(t)), '已派車或已作廢，不能變更託運單')
    const d = cmd.data,
      site = choicesFor(t).find((s) => s.stop === d.site)
    verify(
      site &&
        !tasks.some((row) => row !== t && row.stop === site.stop && !row.receipt && !row.cancelled),
      '此收件點仍有待送託運單，請改選其他地點',
    )
    verify(
      (cargos.includes(d.cargo) || (t && description(t).cargo === d.cargo)) &&
        (slotChoices.includes(d.time) || t?.time === d.time) &&
        (instructions.includes(d.note) || (t && d.note === noteOf(t))),
      '請核對品項、時段與交付備註',
    )
    verify(
      Number.isInteger(d.kg) &&
        d.kg >= 1 &&
        d.kg <= 120 &&
        Number.isInteger(d.boxes) &&
        d.boxes >= 1 &&
        d.boxes <= 20,
      '箱數須為 1 到 20，總重須為 1 到 120 公斤',
    )
    const unit = t && d.cargo === description(t).cargo ? description(t).unit : '箱'
    const task = {
      ...t,
      ...site,
      stop: site.stop === String(t?.id) ? undefined : site.stop,
      id: t?.id ?? Math.max(...tasks.map((row) => row.id)) + 1,
      cargo: d.cargo + ' ' + d.boxes + ' ' + unit,
      time: d.time,
      kg: d.kg,
      note: d.note,
    }
    return changed(
      task,
      {},
      {
        at,
        actor: '河港站',
        text:
          (t ? '修改託運單' : '開立託運單') +
          ' · ' +
          site.customer +
          ' ' +
          d.time +
          ' ' +
          task.cargo +
          ' ' +
          d.kg +
          ' kg',
      },
    )
  }
  verify(t && !t.receipt && !t.cancelled, '已結束的託運單不能重複處理')
  if (cmd.type === 'cancel') {
    verify(editable(t), '已派車不可作廢')
    return changed(
      t,
      { cancelled: true, exception: undefined },
      { at, actor: '河港站', text: '託運單已作廢' },
    )
  }
  const i = cmd.driver,
    d = drivers[i]
  verify(d, '請選擇司機')
  const start = Math.max(at, lastStop(tasks, i).start)
  if (cmd.type === 'assign') {
    verify(editable(t), '已派車')
    const problem = available(tasks, i, t)
    verify(!problem, problem)
    return changed(
      t,
      { driver: i, exception: undefined },
      { at: start, actor: '調度員', driver: i, text: '已指派給' + d.name },
    )
  }
  verify(t.driver === i, '非本車次的託運單')
  const stop = schedule(tasks, i).stops[0]
  verify(stop?.task.id === t.id, '請依車次順序處理下一站')
  const log = { driver: i, actor: d.name }
  if (cmd.type === 'depart') {
    verify(!t.step, '本車次已出發')
    return changed(t, { step: '出發' }, { ...log, at: start, text: '出發前往 ' + t.customer })
  }
  const arrival = Math.max(start, stop.at)
  if (cmd.type === 'arrive') {
    verify(t.step === '出發', '請先出發')
    return changed(t, { step: '抵達' }, { ...log, at: arrival, text: '抵達 ' + t.address })
  }
  verify(t.step === '抵達', '請先抵達收件點')
  const record = { ...log, at: arrival, end: stopOf(t) }
  if (cmd.type === 'exception') {
    verify(reasons.includes(cmd.choice), '請確認異常原因')
    return changed(
      t,
      { driver: undefined, step: undefined, exception: cmd.choice },
      { ...record, text: '回報' + cmd.choice + '，退回待派車' },
    )
  }
  verify(cmd.type === 'proof' && proofOptions(t).includes(cmd.choice), '簽收方式不符')
  return changed(
    t,
    { step: undefined, receipt: cmd.choice, finished: arrival },
    { ...record, text: '完成配送 · ' + cmd.choice },
  )
}

export type View = 'dispatch' | 'orders' | 'driver' | 'proof'
export type Tools = {
  tasks: Task[]
  task: Task
  driver: number
  go: (view: View, id?: number, driver?: number) => void
  submit: (action: Command) => void
  show: (dialog: 'history' | 'edit' | 'cancel' | 'proof' | 'exception' | 'new', id?: number) => void
}
