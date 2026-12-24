import { useRef, useEffect, useState, type ReactNode } from 'react'
import { Minus, Plus, X } from 'lucide-react'
import {
  alternatives,
  change,
  dates,
  place,
  range,
  replaceWeather,
  schedule,
  time,
  two,
  type Action,
  type Day,
  type Plan,
  type Row,
} from './itinerary'
import { photo } from './photos'

export type Dialog =
  | { kind: 'edit'; row: Row }
  | { kind: 'when' }
  | { kind: 'rain'; wet: boolean }
  | { kind: 'spare' }
  | { kind: 'reset' }
  | { kind: 'import' }
type Props = {
  plan: Plan
  day: number
  dialog: Dialog
  close: () => void
  save: (a: Action) => void
  reset: (imported: boolean) => void
}
function Step({
  value,
  min,
  max,
  on,
  label,
}: {
  value: number
  min: number
  max: number
  on: (v: number) => void
  label: string
}) {
  return (
    <div className="jc-step">
      <button
        type="button"
        disabled={value <= min}
        aria-label={label + '減少 15 分鐘'}
        onClick={() => on(value - 15)}
      >
        <Minus size={16} />
      </button>
      <output aria-label={label}>{value} 分</output>
      <button
        type="button"
        disabled={value >= max}
        aria-label={label + '增加 15 分鐘'}
        onClick={() => on(value + 15)}
      >
        <Plus size={16} />
      </button>
    </div>
  )
}
export function Ride({ taxi, on }: { taxi: boolean; on: (t: boolean) => void }) {
  return (
    <div className="jc-segment">
      {[false, true].map((t) => (
        <button type="button" key={String(t)} aria-pressed={taxi === t} onClick={() => on(t)}>
          {t ? '計程車' : '步行'}
        </button>
      ))}
    </div>
  )
}
function Apply({
  action,
  plan,
  save,
  label,
}: {
  action: Action
  plan: Plan
  save: Props['save']
  label: string
}) {
  let error = '',
    note = ''
  try {
    const next = change(plan, action)
    if (action.kind === 'visit') {
      const route = schedule(next.days[action.to])
      const row = route.rows[action.at]
      note =
        time(row.enter) +
        ' – ' +
        time(row.leave) +
        ' · ' +
        (row.conflict || '預計 ' + time(route.end) + ' 回到車站')
    }
  } catch (e) {
    error = e instanceof Error ? e.message : '請檢查輸入'
  }
  return (
    <>
      {(note || error) && (
        <p className={error ? 'jc-error' : ''} role="status">
          {error || note}
        </p>
      )}
      <button className="jc-submit" disabled={!!error} onClick={() => save(action)}>
        {label}
      </button>
    </>
  )
}
function StopEditor({
  plan,
  day,
  row,
  save,
}: {
  plan: Plan
  day: number
  row: Row
  save: Props['save']
}) {
  const [v, set] = useState({ ...row.v })
  const [amount, price] = useState(String(v.price))
  const [to, pickDay] = useState(day)
  const [at, pickIndex] = useState(row.index)
  const p = place(v)
  const target = plan.days[to]
  const options = target.visits.filter((t) => t.id !== v.id)
  const value = amount.trim() === '' ? NaN : Number(amount)
  return (
    <>
      <div className="jc-place">
        <img src={photo(v)} alt="" />
        <div>
          <h3>{p.name}</h3>
          <p>{p.area}</p>
          <small>開放 {range(p)}</small>
        </div>
      </div>
      <p>{p.note}</p>
      {v.id in alternatives && (
        <button
          className="jc-link"
          onClick={() => {
            const other = replaceWeather(v, !v.wet)
            set(other)
            price(String(other.price))
          }}
        >
          {v.wet ? '回原行程' : '改用雨備'} · {place(replaceWeather(v, !v.wet)).name}
        </button>
      )}
      <div className="jc-grid">
        <label>
          日期
          <select
            value={to}
            onChange={(e) => {
              const n = Number(e.target.value)
              pickDay(n)
              pickIndex(n === day ? row.index : plan.days[n].visits.length)
            }}
          >
            {dates.map((date, i) => (
              <option key={i} value={i}>
                {date}
              </option>
            ))}
          </select>
        </label>
        <label>
          位置
          <select value={at} onChange={(e) => pickIndex(Number(e.target.value))}>
            {options.map((visit, i) => (
              <option key={visit.id} value={i} disabled={target.done > i}>
                第 {two(i)} 站
              </option>
            ))}
            <option value={options.length}>第 {two(options.length)} 站</option>
          </select>
        </label>
        <small>{options[at] ? '排在' + place(options[at]).name + '之前' : '當天最後一站'}</small>
      </div>
      <div className="jc-field">
        到這站
        <Ride taxi={v.taxi} on={(taxi) => set({ ...v, taxi })} />
      </div>
      <div className="jc-field">
        停留時間
        <Step
          label="停留時間"
          min={15}
          max={180}
          value={v.minutes}
          on={(minutes) => set({ ...v, minutes })}
        />
      </div>
      <label className="jc-field">
        此站花費（元）
        <input
          type="number"
          min={0}
          max={10000}
          inputMode="numeric"
          value={amount}
          onChange={(e) => price(e.target.value)}
        />
      </label>
      {Number.isInteger(value) && value >= 0 && value <= 10000 ? (
        <Apply
          save={save}
          plan={plan}
          action={{ kind: 'visit', day, index: row.index, v: { ...v, price: value }, to, at }}
          label="儲存這一站"
        />
      ) : (
        <p className="jc-error">花費請輸入 0 至 10,000 元的整數。</p>
      )}
      <button
        className="jc-park"
        disabled={
          plan.days[day].visits.length <= 1 || !Number.isInteger(value) || value < 0 || value > 10000
        }
        onClick={() => save({ kind: 'park', day, index: row.index, v: { ...v, price: value } })}
      >
        先不去，移到備選
      </button>
      {plan.days[day].visits.length <= 1 && <small>每天最少保留一站。</small>}
    </>
  )
}
function Spare({ plan, day, save }: Pick<Props, 'plan' | 'day' | 'save'>) {
  const [id, select] = useState(plan.spare[0].id)
  const [to, target] = useState(day)
  const [at, pick] = useState(plan.days[day].visits.length)
  const v = plan.spare.find((v) => v.id === id)!
  const d = plan.days[to]
  return (
    <>
      <p>未排入的地點不計時間和費用。選好日期與位置，會沿用原先停留和交通。</p>
      <label>
        備選地點
        <select value={id} onChange={(e) => select(Number(e.target.value))}>
          {plan.spare.map((s) => (
            <option key={s.id} value={s.id}>
              {place(s).name}
            </option>
          ))}
        </select>
      </label>
      <div className="jc-place">
        <img alt="" src={photo(v)} />
        <div>
          <strong>
            {v.taxi ? '計程車' : '步行'} · {v.minutes} 分 · NT${v.price}
          </strong>
          <small>{range(place(v))}</small>
        </div>
      </div>
      <div className="jc-grid">
        <label>
          放回日期
          <select
            value={to}
            onChange={(e) => {
              const n = Number(e.target.value)
              target(n)
              pick(plan.days[n].visits.length)
            }}
          >
            {dates.map((t, i) => (
              <option key={t} value={i}>
                {t}
              </option>
            ))}
          </select>
        </label>
        <label>
          放回位置
          <select value={at} onChange={(e) => pick(Number(e.target.value))}>
            {d.visits.map((u, i) => (
              <option key={i} value={i} disabled={i < d.done}>
                第 {two(i)} 站
              </option>
            ))}
            <option value={d.visits.length}>第 {two(d.visits.length)} 站</option>
          </select>
        </label>
        <small>{d.visits[at] ? '排在' + place(d.visits[at]).name + '之前' : '當天最後一站'}</small>
      </div>
      <Apply action={{ kind: 'restore', id, day: to, at }} plan={plan} save={save} label="放回行程" />
    </>
  )
}
function Timing({ d, day, plan, save }: { d: Day; day: number; plan: Plan; save: Props['save'] }) {
  const [start, select] = useState(d.start)
  const [taxiBack, ride] = useState(d.taxiBack)
  return (
    <>
      <label className="jc-field">
        車站出發
        <select value={start} disabled={!!d.done} onChange={(e) => select(Number(e.target.value))}>
          {Array.from({ length: 39 }, (_, i) => 390 + i * 15).map((at) => (
            <option key={at} value={at}>
              {time(at)}
            </option>
          ))}
        </select>
      </label>
      {!!d.done && <small>已走完第一站，出發時間已保留。</small>}
      <div className="jc-field">
        返回車站
        <Ride taxi={taxiBack} on={ride} />
      </div>
      <p>走路每分鐘約 70 公尺，計程車含候車 5 分鐘。路程與車資皆為示範估算。</p>
      <Apply
        plan={plan}
        save={save}
        action={{ kind: 'timing', day, start, taxiBack }}
        label="套用時間與交通"
      />
    </>
  )
}
export default function Editor({ plan, day, dialog, save, close, reset }: Props) {
  const ref = useRef<HTMLDialogElement>(null)
  const d = plan.days[day]
  let title: string, body: ReactNode
  useEffect(() => {
    const el = ref.current!
    if (el.showModal) el.showModal()
    else el.open = true
    return () => el.close?.()
  }, [])
  switch (dialog.kind) {
    case 'edit':
      title = '調整行程'
      body = <StopEditor {...{ plan, day, save, row: dialog.row }} />
      break
    case 'spare':
      title = '備選地點'
      body = <Spare plan={plan} day={day} save={save} />
      break
    case 'when':
      title = dates[day] + ' · 時間與交通'
      body = <Timing {...{ d, day, plan, save }} />
      break
    case 'rain':
      title = dialog.wet ? '改走雨備路線' : '恢復原路線'
      body = (
        <>
          <p>只調整今天還沒去的戶外景點。下列替換會改用對應的建議停留與費用。</p>
          <ul>
            {d.visits.slice(d.done).map((v) => {
              const alt = replaceWeather(v, dialog.wet)
              return alt === v ? null : (
                <li key={v.id}>
                  {place(v).name} → {place(alt).name}
                </li>
              )
            })}
          </ul>
          <Apply
            action={{ kind: 'rain', day, wet: dialog.wet }}
            save={save}
            plan={plan}
            label={dialog.wet ? '套用雨備' : '恢復原路線'}
          />
        </>
      )
      break
    default:
      title = dialog.kind === 'import' ? '使用這份路書' : '重設兩日行程'
      body = (
        <>
          <p>
            {dialog.kind === 'import'
              ? '將以這份路書取代目前的嘉義行程與走訪進度。'
              : '會清除這個分頁的行程變更、旅費和走訪紀錄。'}
          </p>
          <button className="jc-submit" onClick={() => reset(dialog.kind === 'import')}>
            {dialog.kind === 'import' ? '確認取代' : '確認重設'}
          </button>
        </>
      )
  }
  return (
    <dialog
      ref={ref}
      aria-label={title}
      className="jc-dialog"
      onCancel={close}
      onClick={(e) => {
        if (e.currentTarget === e.target) close()
      }}
    >
      <div>
        <div className="jc-pair">
          <h2>{title}</h2>
          <button aria-label="關閉" onClick={close}>
            <X size={22} />
          </button>
        </div>
        {body}
      </div>
    </dialog>
  )
}
