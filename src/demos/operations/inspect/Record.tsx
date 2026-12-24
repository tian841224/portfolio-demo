import { useState } from 'react'
import { ArrowRight, ChevronRight } from 'lucide-react'
import {
  dates,
  format,
  spots,
  workers,
  trades,
  serial,
  status,
  tone,
  problem,
  type Issue,
  type Notice,
  type State,
} from './docket'
import type { Scope } from './Inspect'
import { Compare, Events, MarkPhoto, Photo } from './Evidence'

export function Tag({ x, s }: { x: Issue; s: State }) {
  return (
    <span className="pu-tag" data-tone={tone(x)}>
      {status(x, s.day)}
    </span>
  )
}
export function Summary({ x, s }: { x: Issue; s: State }) {
  const p = spots[x.id]
  return (
    <>
      <div className="pu-row">
        <b className="pu-code">
          {serial(x.id)}　{p.room}・{p.location}
        </b>
        <Tag s={s} x={x} />
      </div>
      <h2>{x.title}</h2>
    </>
  )
}
export function Facts({ x }: { x: Issue }) {
  return (
    <dl className="pu-facts">
      <div>
        <dt>交付等級</dt>
        <dd>{x.major ? '重大・阻擋交屋' : '一般改善'}</dd>
      </div>
      <div>
        <dt>責任工班</dt>
        <dd>
          {trades[x.trade]}　{workers[x.trade]}
        </dd>
      </div>
      <div>
        <dt>改善期限</dt>
        <dd>2026 年 10 月 {x.due} 日</dd>
      </div>
      <div>
        <dt>通過標準</dt>
        <dd>{x.criterion}</dd>
      </div>
    </dl>
  )
}
type SelectProps = { value: number; onChange: (i: number) => void }
function Due({ s, value, onChange }: { s: State } & SelectProps) {
  return (
    <label>
      改善期限
      <select value={value} onChange={(e) => onChange(+e.target.value)}>
        {dates
          .filter((d) => d >= s.day)
          .map((d) => (
            <option key={d} value={d}>
              10 月 {d} 日
            </option>
          ))}
      </select>
    </label>
  )
}
function Trade({ value, onChange }: SelectProps) {
  return (
    <label>
      責任工班
      <select value={value} onChange={(e) => onChange(+e.target.value)}>
        {trades.map((t, i) => (
          <option value={i} key={i}>
            {t}／{workers[i]}
          </option>
        ))}
      </select>
    </label>
  )
}
function Register({ x, s, save }: Scope) {
  const [data, set] = useState<Notice>({
    title: x.title,
    criterion: x.criterion,
    trade: x.trade,
    point: x.point,
    major: x.major,
    due: Math.max(x.due, s.day),
  })
  const patch = (p: Partial<Notice>) => set({ ...data, ...p })
  const due = Math.max(data.due, s.day)
  const error = problem({ ...data, due }, s.day)
  return (
    <div className="pu-record">
      <div>
        <MarkPhoto x={x} point={data.point} onPlace={(point) => patch({ point })} />
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          if (!error) save({ type: 'open', fields: { ...data, due } })
        }}
      >
        <h2>開立缺失單</h2>
        <label>
          缺失說明
          <input maxLength={48} value={data.title} onChange={(e) => patch({ title: e.target.value })} />
        </label>
        <label>
          通過標準
          <textarea
            rows={2}
            maxLength={120}
            value={data.criterion}
            onChange={(e) => patch({ criterion: e.target.value })}
          />
        </label>
        <Trade value={data.trade} onChange={(trade) => patch({ trade })} />
        <Due value={due} s={s} onChange={(due) => patch({ due })} />
        <label className="pu-tick">
          <input type="checkbox" checked={data.major} onChange={(e) => patch({ major: e.target.checked })} />
          重大缺失，阻擋交屋
        </label>
        {error && <p role="alert">{error}</p>}
        <button disabled={!!error} className="pu-primary">
          建立並派工
          <ArrowRight size={16} />
        </button>
      </form>
    </div>
  )
}
function Assign({ s, x, save }: Scope) {
  const [trade, change] = useState(x.trade)
  const [deadline, to] = useState(Math.max(s.day, x.due))
  const due = Math.max(deadline, s.day)
  const [why, text] = useState('')
  const changed = trade !== x.trade || due !== x.due
  return (
    <details>
      <summary>調整派工與期限</summary>
      <Trade value={trade} onChange={change} />
      <Due s={s} value={due} onChange={to} />
      <label>
        調整原因
        <textarea maxLength={150} rows={2} value={why} onChange={(e) => text(e.target.value)} />
      </label>
      {trade !== x.trade && <p>更換工班後，需要由新工班重新接單。</p>}
      <button
        className="pu-outline"
        disabled={!changed || !why.trim()}
        onClick={() => save({ type: 'amend', trade, due, why })}
      >
        確認調整
      </button>
    </details>
  )
}
function Work({ s, x, go, save }: Scope) {
  const [image, select] = useState<1 | 2>(x.round ? 2 : 1)
  const [notes, set] = useState([spots[x.id].partial, spots[x.id].full])
  const note = notes[image - 1]
  return (
    <>
      <h2>{workers[x.trade]}</h2>
      {x.status === '待接單' ? (
        <>
          <p>確認現場位置及通過標準後接單，請在 {format(x.due)} 前回報。</p>
          <button className="pu-primary" onClick={() => save({ type: 'take', trade: x.trade })}>
            確認接單
            <ArrowRight size={17} />
          </button>
        </>
      ) : x.status === '待複驗' ? (
        <>
          <p>第 {x.round} 次改善已送監造複驗。</p>
          <button className="pu-primary" onClick={() => go('record', x.id, 'lead')}>
            切換監造複驗
            <ArrowRight size={17} />
          </button>
        </>
      ) : (
        <>
          {x.status === '退回改善' && (
            <p className="pu-warning">
              退回原因　{[...x.events].reverse().find((v) => v.step.endsWith('退回'))?.body}
            </p>
          )}
          <p>選擇本次改善的現場照片。</p>
          <div className="pu-options">
            {([1, 2] as const).map((i) => (
              <button key={i} aria-pressed={image === i} onClick={() => select(i)}>
                <Photo x={x} picture={i} />
                {i === 1 ? '局部修補' : '完整修補'}
              </button>
            ))}
          </div>
          <label>
            施工回報
            <textarea
              rows={3}
              maxLength={150}
              value={note}
              onChange={(e) => set(notes.map((v, i) => (image === i + 1 ? e.target.value : v)))}
            />
          </label>
          <button
            className="pu-primary"
            disabled={!note.trim()}
            onClick={() => save({ type: 'finish', picture: image, note, trade: x.trade })}
          >
            送出第 {x.round + 1} 次改善
            <ArrowRight size={16} />
          </button>
        </>
      )}
    </>
  )
}
function Review({ s, x, save }: Scope) {
  const p = spots[x.id]
  const [point, place] = useState<number[]>(p.pin)
  const [reject, toggle] = useState(x.last === 1)
  const [reason, write] = useState(x.last === 1 ? p.reason : '')
  const [deadline, to] = useState(Math.min(31, s.day + 2))
  const due = Math.max(deadline, s.day)
  const [note, set] = useState('現場複查已符合通過標準。')
  const last = x.events.at(-1)!
  return (
    <>
      <h2>第 {x.round} 次複驗</h2>
      <p>工班回報　{last.body}</p>
      {x.last === 1 ? (
        <p className="pu-warning">本次回報僅局部修補，請標出需要再處理的位置。</p>
      ) : (
        <div className="pu-pair">
          <button aria-pressed={!reject} onClick={() => toggle(false)}>
            符合標準
          </button>
          <button aria-pressed={reject} onClick={() => toggle(true)}>
            仍須改善
          </button>
        </div>
      )}
      {reject ? (
        <>
          <MarkPhoto x={x} picture={x.last} point={point} onPlace={place} />
          <label>
            退回原因
            <textarea value={reason} maxLength={150} rows={2} onChange={(e) => write(e.target.value)} />
          </label>
          <Due s={s} value={due} onChange={to} />
          <button
            className="pu-primary pu-return"
            disabled={!reason.trim()}
            onClick={() => save({ type: 'return', why: reason, due, point })}
          >
            退回工班改善
          </button>
        </>
      ) : (
        <>
          <label>
            複驗紀錄
            <textarea value={note} maxLength={150} rows={3} onChange={(e) => set(e.target.value)} />
          </label>
          <button className="pu-primary" disabled={!note.trim()} onClick={() => save({ type: 'pass', note })}>
            確認複驗通過
          </button>
        </>
      )}
    </>
  )
}
function Mark({ x, save }: Scope) {
  const [point, set] = useState(x.point)
  return (
    <details>
      <summary>調整首驗圈註</summary>
      <MarkPhoto x={x} point={point} onPlace={set} />
      <button
        className="pu-outline"
        disabled={point.every((v, i) => v === x.point[i])}
        onClick={() => save({ type: 'annotate', point })}
      >
        儲存圈註
      </button>
    </details>
  )
}
export function Process(scope: Scope) {
  const { s, x, role, go } = scope
  const empty = x.status === '待登記'
  const next = s.items.find((t) => t.id !== x.id && t.status !== '已通過')
  return (
    <>
      <div className="pu-record-header">
        <Summary x={x} s={s} />
      </div>
      {empty && role === 'lead' ? (
        <Register {...scope} />
      ) : (
        <>
          <div className="pu-record">
            <div>
              {x.last ? <Compare x={x} /> : <Photo x={x} point={x.point} />}
              {!empty && <Facts x={x} />}
            </div>
            <section className="pu-action">
              {empty ? (
                <>
                  <p>這個位置還沒有缺失單。</p>
                  <button className="pu-primary" onClick={() => go('record', x.id, 'lead')}>
                    切換監造開單
                  </button>
                </>
              ) : x.status === '已通過' ? (
                <>
                  <h2>已完成複驗</h2>
                  <p>{x.events.at(-1)?.body}</p>
                  {next && (
                    <button className="pu-primary" onClick={() => go('record', next.id, 'lead')}>
                      下一處・{spots[next.id].room}
                      <ChevronRight size={17} />
                    </button>
                  )}
                  <button className="pu-outline" onClick={() => go('report', x.id, 'lead')}>
                    查看交屋報告
                  </button>
                </>
              ) : role === 'crew' ? (
                <Work {...scope} />
              ) : x.status === '待複驗' ? (
                <Review {...scope} />
              ) : (
                <>
                  <h2>{x.status === '退回改善' ? '已退回工班' : '等待工班回報'}</h2>
                  {x.status === '退回改善' && (
                    <p>{[...x.events].reverse().find((v) => v.step.endsWith('退回'))?.body}</p>
                  )}
                  <p>
                    {workers[x.trade]}　／　{format(x.due)} 到期
                  </p>
                  <button className="pu-primary" onClick={() => go('record', x.id, 'crew')}>
                    切換工班{x.status === '待接單' ? '接單' : '回報'}
                    <ArrowRight size={17} />
                  </button>
                  <Assign {...scope} />
                  <Mark {...scope} />
                </>
              )}
            </section>
          </div>
          {!empty && (
            <section className="pu-trace">
              <h2>查驗歷程</h2>
              <Events x={x} />
            </section>
          )}
        </>
      )}
    </>
  )
}
