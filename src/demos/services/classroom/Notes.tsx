import { useState } from 'react'
import { ArrowLeft, ArrowRight, ChevronRight, PenLine } from 'lucide-react'
import type { Scope } from './Classroom'
import { latest, fullDate, names, seat, type Notice, type State } from './register'
import { Days } from './Leave'
type Detail = Scope & { item: Notice }
const answer = (a: boolean) => (a ? '參加' : '不參加')
const expiry = (n: Notice, s: State) => (s.clock > n.due ? '已截止' : '9 月 ' + (14 + n.due) + ' 日截止')
const earlier = (n: Notice, s: State) => s.notices.filter((r) => r.id === n.id && r.version < n.version)
function Info({ item: n }: { item: Notice }) {
  return (
    <>
      <div className="ac-sub">
        {fullDate(n.day)}　／　第 {n.version} 版
      </div>
      <h2>{n.title}</h2>
      <p className="ac-copy">{n.body}</p>
    </>
  )
}
export function Notes({ s, student, go }: Scope) {
  return (
    <section className="ac-sheet ac-narrow ac-paper">
      <h1>{names[student]}的活動回條</h1>
      {latest(s).map((n) => {
        const a = n.answers.find((r) => r.student === student)
        const label = a
          ? '已回覆・' + answer(a.yes)
          : n.due < s.clock
            ? '未回覆'
            : n.read.includes(student)
              ? '已讀待回覆'
              : '未讀'
        return (
          <button className="ac-notice" key={n.id} onClick={() => go('reply', { id: n.id, day: n.day })}>
            <span>
              <small>
                {expiry(n, s)}　／　第 {n.version} 版
              </small>
              <b>{n.title}</b>
            </span>
            <strong>{label}</strong>
            <ChevronRight size={18} />
          </button>
        )
      })}
    </section>
  )
}
export function Read({ s, student, go, act, item: n }: Detail) {
  const a = n.answers.find((r) => r.student === student)
  const [vote, choose] = useState(a?.yes)
  const [note, write] = useState(a?.note || '')
  const [editing, set] = useState(!a)
  const closed = n.due < s.clock
  const archive = earlier(n, s)
  return (
    <div className="ac-spread ac-paper">
      <section>
        <button className="ac-text" onClick={() => go('notes')}>
          <ArrowLeft size={16} /> 本週回條
        </button>
        <h1>活動通知</h1>
        <Info item={n} />
        <strong>{expiry(n, s)}</strong>
        {archive.length > 0 && (
          <details>
            <summary>舊版與我的回覆</summary>
            {archive.map((old) => {
              const r = old.answers.find((x) => x.student === student)
              return (
                <div key={old.version}>
                  <Info item={old} />
                  <p>{r ? answer(r.yes) + '　' + r.note : '未回覆'}</p>
                </div>
              )
            })}
          </details>
        )}
      </section>
      <section>
        <h2>{names[student]}的回條</h2>
        {a && (
          <div className="ac-thanks" role="status">
            <strong>已回覆　{answer(a.yes)}</strong>
            <p>{a.note}</p>
          </div>
        )}
        {closed ? (
          <p>回覆期限已過，無法送出或修改。</p>
        ) : editing ? (
          <form
            onSubmit={(e) => {
              e.preventDefault()
              if (
                vote !== undefined &&
                act({ type: 'answer', id: n.id, student, version: n.version, yes: vote, note })
              )
                set(false)
            }}
          >
            {n.version > 1 && !a && <p>老師更新了內容，請重新回覆。</p>}
            <fieldset>
              <legend>是否參加？</legend>
              {[true, false].map((v) => (
                <label key={String(v)}>
                  <input type="radio" name="choice" checked={vote === v} onChange={() => choose(v)} />
                  {answer(v)}
                </label>
              ))}
            </fieldset>
            <label>
              給老師的話（選填）
              <textarea
                rows={3}
                value={note}
                maxLength={120}
                placeholder="請勿填入個資"
                onChange={(e) => write(e.target.value)}
              />
            </label>
            <div className="ac-actions">
              <button
                className="ac-fill"
                disabled={vote === undefined || (!!a && vote === a.yes && a.note === note.trim())}
              >
                {a ? '更新回覆' : '送出回條'}
              </button>
              {a && (
                <button
                  className="ac-text"
                  type="button"
                  onClick={() => {
                    choose(a.yes)
                    write(a.note)
                    set(false)
                  }}
                >
                  取消修改
                </button>
              )}
            </div>
          </form>
        ) : (
          <button className="ac-text" onClick={() => set(true)}>
            <PenLine size={16} />
            修改回覆
          </button>
        )}
        {(!editing || closed) && (
          <div>
            <button className="ac-link" onClick={() => go('journal', { day: n.day })}>
              回當日聯絡簿
              <ArrowRight size={18} />
            </button>
          </div>
        )}
      </section>
    </div>
  )
}
export function Manage({ s, go }: Scope) {
  return (
    <section className="ac-sheet ac-narrow ac-paper">
      <div className="ac-title">
        <h1>通知與回條</h1>
        <button className="ac-fill" disabled={s.clock >= 5} onClick={() => go('compose')}>
          新增回條
        </button>
      </div>
      {s.clock >= 5 && <p>本週已結束，僅可查閱過往資料。</p>}
      {latest(s).map((n) => (
        <button className="ac-notice" key={n.id} onClick={() => go('stats', { id: n.id, day: n.day })}>
          <span>
            <small>
              {expiry(n, s)}　／　第 {n.version} 版
            </small>
            <b>{n.title}</b>
          </span>
          <strong>
            已讀 {n.read.length}　已回覆 {n.answers.length}
          </strong>
          <ChevronRight size={18} />
        </button>
      ))}
    </section>
  )
}
export function Compose({
  act,
  go,
  s,
  day,
  original: n,
  invalid,
}: Scope & { original?: Notice; invalid: boolean }) {
  const [title, head] = useState(n?.title || '')
  const [body, edit] = useState(n?.body || '')
  const [date, change] = useState(n?.day ?? day)
  const [due, expire] = useState(Math.max(s.clock, n?.due ?? date))
  const [ok, confirm] = useState(false)
  const duplicate = latest(s).some(
    (v) => v.day === date && v.title === title.trim() && v.body === body.trim() && v.due === due,
  )
  if (s.clock >= 5 || invalid)
    return (
      <section className="ac-sheet ac-paper">
        <h1>無法發布回條</h1>
        <p>本週已結束，或找不到這份通知。</p>
        <button className="ac-link" onClick={() => go('manage')}>
          返回通知列表
        </button>
      </section>
    )
  const ready = title.trim() && body.trim() && !duplicate && (!n || ok)
  return (
    <section className="ac-sheet ac-paper ac-narrow">
      <h1>{n ? '更正回條' : '新增回條'}</h1>
      <p>家長收到後可選擇參加或不參加。</p>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          if (ready && act({ type: 'publish', title, body, due, day: date, id: n?.id, version: n?.version }))
            go('stats', { id: n?.id ?? latest(s).length + 1, day: date })
        }}
      >
        <label>
          活動標題
          <input value={title} maxLength={45} onChange={(e) => head(e.target.value)} />
        </label>
        <label>
          通知內容
          <textarea
            aria-label="通知內容"
            value={body}
            rows={4}
            maxLength={320}
            placeholder="活動時間、地點和注意事項"
            onChange={(e) => edit(e.target.value)}
          />
        </label>
        <div className="ac-dates">
          {n ? (
            <div>
              聯絡簿日期<p>{fullDate(date)}</p>
            </div>
          ) : (
            <Days
              name="聯絡簿日期"
              value={date}
              onChange={(d) => {
                change(d)
                expire(Math.max(d, due))
              }}
            />
          )}
          <Days name="回覆期限" min={Math.max(s.clock, date)} value={due} onChange={expire} />
        </div>
        {n && (
          <label className="ac-agree">
            <input type="checkbox" checked={ok} onChange={(e) => confirm(e.target.checked)} />
            保留舊版紀錄，請家長重新閱讀並回覆
          </label>
        )}
        {duplicate && <p role="alert">{n ? '請調整文字或期限再發布。' : '已有相同內容與期限的回條。'}</p>}
        <div className="ac-actions">
          <button className="ac-fill" disabled={!ready}>
            {n ? '發布第 ' + (n.version + 1) + ' 版' : '發布回條'}
          </button>
          <button
            type="button"
            className="ac-text"
            onClick={() => (n ? go('stats', { id: n.id }) : go('manage'))}
          >
            取消
          </button>
        </div>
      </form>
    </section>
  )
}
function Roster({ item: n }: { item: Notice }) {
  const [filter, choose] = useState(0)
  const attending = n.answers.filter((r) => r.yes).length
  const tally = [
    names.length,
    n.read.length,
    n.answers.length,
    names.length - n.answers.length,
    attending,
    n.answers.length - attending,
  ]
  const labels = ['全班', '已讀', '已回覆', '未回覆', '參加', '不參加']
  return (
    <div>
      <div className="ac-filters">
        {labels.map((label, i) => (
          <button key={i} aria-pressed={i === filter} onClick={() => choose(i)}>
            {label} {tally[i]}
          </button>
        ))}
      </div>
      <div className="ac-register" tabIndex={0} role="region" aria-label="全班回條清單">
        {names.map((name, i) => {
          const read = n.read.includes(i)
          const a = n.answers.find((r) => r.student === i)
          if (![true, read, !!a, !a, a?.yes === true, a?.yes === false][filter]) return null
          return (
            <div key={i}>
              <div className="ac-row">
                <span>
                  {seat(i)}　{name}
                </span>
                <small>{read ? '已讀' : '未讀'}</small>
                <b>{a ? answer(a.yes) : '未回覆'}</b>
              </div>
              {a?.note && <p>{a.note}</p>}
            </div>
          )
        })}
        {!tally[filter] && <p>沒有符合條件的學生。</p>}
      </div>
    </div>
  )
}
export function Stats({ s, go, item: n }: Detail) {
  return (
    <div className="ac-spread ac-paper">
      <section>
        <button className="ac-text" onClick={() => go('manage')}>
          <ArrowLeft size={16} />
          所有通知
        </button>
        <h1>回覆統計</h1>
        <Info item={n} />
        <strong>{expiry(n, s)}</strong>
        <div className="ac-actions">
          <button className="ac-fill" disabled={s.clock >= 5} onClick={() => go('compose', { id: n.id })}>
            更正回條
          </button>
          <button className="ac-text" onClick={() => go('reply', { id: n.id })}>
            切換家長回覆
            <ChevronRight size={16} />
          </button>
        </div>
        {earlier(n, s).map((v) => (
          <details key={v.version}>
            <summary>
              第 {v.version} 版・已回覆 {v.answers.length} 人
            </summary>
            <Info item={v} />
            <Roster item={v} />
          </details>
        ))}
      </section>
      <section>
        <h2>三年二班　收件狀況</h2>
        <Roster key={n.version} item={n} />
      </section>
    </div>
  )
}
