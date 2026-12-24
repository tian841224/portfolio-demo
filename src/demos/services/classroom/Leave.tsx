import { useState } from 'react'
import { ChevronRight } from 'lucide-react'
import type { Scope } from './Classroom'
import {
  requestProblem,
  dates,
  names,
  reasons,
  returns,
  weekdays,
  fullDate,
  mark,
  statuses,
  type Leave as Slip,
} from './register'

export function Days({
  name,
  value,
  onChange,
  min = 0,
}: {
  name: string
  value: number
  onChange: (v: number) => void
  min?: number
}) {
  return (
    <label>
      {name}
      <select value={value} onChange={(e) => onChange(+e.target.value)}>
        {weekdays.map((w, i) => (
          <option key={w} value={i} disabled={i < min}>
            {fullDate(i)}
          </option>
        ))}
      </select>
    </label>
  )
}
function Application({ s, student, act, day, go }: Scope) {
  const [from, start] = useState(day)
  const [to, end] = useState(day)
  const [reason, choose] = useState(0)
  const [note, edit] = useState('')
  const [sent, set] = useState(0)
  const a = { type: 'request', student, from, to, reason, note } as const
  const problem = requestProblem(s, a)
  const summary = weekdays.map((_, i) => (
    <div className="ac-row" key={i}>
      <span>{fullDate(i)}</span>
      <b>{statuses[mark(s, student, i)]}</b>
    </div>
  ))
  return (
    <section>
      <h1>{names[student]}的假單</h1>
      <p>全日假，核准後會同步更新出席紀錄。</p>
      {s.leave.some((l) => l.id === sent && l.status === '待核准') ? (
        <div className="ac-thanks">
          <h2 role="status">假單已送出</h2>
          <p>
            {dates(from, to)}　{reasons[reason]}　待核准
          </p>
          <div className="ac-actions">
            <button className="ac-fill" onClick={() => go('review', { day: from })}>
              切換導師審核
              <ChevronRight size={16} />
            </button>
            <button
              className="ac-text"
              onClick={() => {
                set(0)
                edit('')
              }}
            >
              再請一筆
            </button>
          </div>
        </div>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault()
            if (act(a)) set(s.leave.length + 1)
          }}
        >
          <div className="ac-dates">
            <Days
              name="開始日期"
              value={from}
              onChange={(d) => {
                start(d)
                end(Math.max(to, d))
              }}
            />
            <Days name="結束日期" min={from} value={to} onChange={end} />
          </div>
          <label>
            假別
            <select value={reason} onChange={(e) => choose(+e.target.value)}>
              {reasons.map((r, i) => (
                <option key={r} value={i}>
                  {r}
                </option>
              ))}
            </select>
          </label>
          <label>
            說明（選填）
            <textarea
              maxLength={120}
              rows={2}
              value={note}
              placeholder="請使用虛構資料"
              onChange={(e) => edit(e.target.value)}
            />
          </label>
          {problem && <p role="alert">{problem}</p>}
          <button className="ac-fill" disabled={!!problem}>
            送出假單
          </button>
        </form>
      )}
      <details>
        <summary>本週出席狀況</summary>
        {summary}
      </details>
    </section>
  )
}
function SlipRow({ teacher, slip: l, s, go, act }: { teacher: boolean; slip: Slip } & Scope) {
  const [returning, toggle] = useState(false)
  const [feedback, note] = useState('')
  const id = l.id
  const approved = l.status === '已核准'
  const pending = l.status === '待核准'
  const why = approved ? '撤銷核准' : '退回假單'
  return (
    <article className="ac-slip">
      <div className="ac-title">
        <h3>
          #{String(id).padStart(2, '0')}　{names[l.student]}・{reasons[l.reason]}
        </h3>
        <strong>{l.status}</strong>
      </div>
      <p>
        {dates(l.from, l.to)}　全日 {l.to - l.from + 1} 天
      </p>
      {l.note && <p>說明　{l.note}</p>}
      {l.feedback && <p>導師　{l.feedback}</p>}
      {teacher && (approved || pending) && (
        <p>
          {approved ? '撤銷後恢復' : '原出席'}　
          {weekdays
            .flatMap((_, d) =>
              d < l.from || d > l.to
                ? []
                : ['9/' + (14 + d) + ' ' + statuses[s.attendance[d * names.length + l.student]]],
            )
            .join('、')}
        </p>
      )}
      {teacher &&
        (pending || approved) &&
        (returning ? (
          <div>
            <label>
              {why}原因
              <input
                maxLength={90}
                value={feedback}
                list={'reason' + id}
                placeholder="請填寫原因"
                onChange={(e) => note(e.target.value)}
              />
            </label>
            <datalist id={'reason' + id}>
              {returns.map((r) => (
                <option key={r} value={r} />
              ))}
            </datalist>
            <div className="ac-actions">
              <button
                className="ac-fill"
                disabled={!feedback.trim()}
                onClick={() => act({ type: approved ? 'revoke' : 'reject', id, feedback })}
              >
                確認{why}
              </button>{' '}
              <button className="ac-text" onClick={() => toggle(false)}>
                取消
              </button>
            </div>
          </div>
        ) : (
          <div className="ac-actions">
            {pending ? (
              <button className="ac-fill" onClick={() => act({ type: 'approve', id })}>
                核准假單
              </button>
            ) : (
              <button className="ac-text" onClick={() => go('roll', { day: l.from })}>
                看點名簿
                <ChevronRight size={16} />
              </button>
            )}{' '}
            <button className="ac-text" onClick={() => toggle(true)}>
              {why}
            </button>
          </div>
        ))}
      {!teacher && pending && (
        <button className="ac-text" onClick={() => act({ type: 'withdraw', id })}>
          撤回假單
        </button>
      )}
    </article>
  )
}
export default function Leave(props: Scope & { teacher: boolean }) {
  const { teacher, s, student } = props
  const rows = s.leave.filter((l) => teacher || l.student === student)
  const waiting = rows.filter((l) => l.status === '待核准')
  const archived = rows.filter((l) => l.status !== '待核准')
  return (
    <div className="ac-spread ac-paper">
      {teacher ? (
        <section>
          <h1>假單審核</h1>
          <p>本週待核准 {waiting.length} 筆。核准後取代當日點名結果。</p>
          {waiting.map((l) => (
            <SlipRow key={l.id} slip={l} {...props} />
          ))}
          {!waiting.length && (
            <button className="ac-link" onClick={() => props.go('roll')}>
              回點名簿
              <ChevronRight size={16} />
            </button>
          )}
        </section>
      ) : (
        <Application {...props} />
      )}
      <section>
        <h2>{teacher ? '本週已處理' : '我的假單紀錄'}</h2>
        {!teacher && waiting.map((l) => <SlipRow key={l.id} slip={l} {...props} />)}
        {archived.map((l) => (
          <SlipRow key={l.id} slip={l} {...props} />
        ))}
        {!(teacher ? archived : rows).length && <p>目前沒有紀錄。</p>}
      </section>
    </div>
  )
}
