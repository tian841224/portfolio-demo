import { useState } from 'react'
import { ArrowRight, Backpack, Check, ChevronRight, PenLine } from 'lucide-react'
import type { Scope } from './Classroom'
import {
  fullDate,
  names,
  seat,
  mark,
  statuses,
  signed,
  subjects,
  completed,
  latest,
  granted,
} from './register'
import campus from './campus.webp'

export function Journal({ s, student, day, act, go }: Scope) {
  const tasks = s.tasks.filter((t) => t.day === day)
  const seen = signed(s, day, student)
  const notes = latest(s).filter((n) => n.day === day)
  const present = mark(s, student, day)
  const done = completed(s, day, student)
  return (
    <div className="ac-spread ac-paper">
      <section>
        <div className="ac-title">
          <h1>{names[student]}的聯絡簿</h1>
          <button className="ac-text" onClick={() => go('leave')}>
            {statuses[present]}
            <ChevronRight size={15} />
          </button>
        </div>
        <div className="ac-sub">
          {fullDate(day)}　／　座號 {seat(student)}
        </div>
        <div className="ac-title ac-ruled">
          <h2>今日功課</h2>
          <b>
            {done} / {tasks.length}
          </b>
        </div>
        <div className="ac-lines">
          {tasks.length === 0 && <p>這一天還沒有交代事項。</p>}
          {tasks.map((t) => {
            const checked = t.done.includes(student)
            return (
              <label key={t.id}>
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => act({ type: 'complete', id: t.id, student, done: !checked })}
                />
                <span>
                  <Check size={16} />
                </span>
                <b>
                  {t.subject === 7 ? (
                    <>
                      <Backpack size={18} />
                      攜帶
                    </>
                  ) : (
                    subjects[t.subject]
                  )}
                </b>
                <span>{t.body}</span>
              </label>
            )
          })}
        </div>
        <div className="ac-sign" aria-live="polite">
          {seen ? (
            <>
              <b className="ac-seal">家長已閱</b>
              <small>變更勾選後需要重新簽閱</small>
            </>
          ) : (
            <>
              <small>
                {done < tasks.length ? '還有 ' + (tasks.length - done) + ' 項未勾選' : '已確認今日進度'}
              </small>
              <button className="ac-fill" onClick={() => act({ type: 'sign', student, day })}>
                <PenLine size={17} /> 家長簽閱
              </button>
            </>
          )}
        </div>
      </section>
      <section>
        <div className="ac-title">
          <h2>班級消息</h2>
          <button className="ac-text" onClick={() => go('notes')}>
            本週回條
            <ChevronRight size={15} />
          </button>
        </div>
        <img className="ac-campus" src={campus} alt="橡果國小操場旁的校舍和大樹" />
        {notes.map((n) => {
          const reply = n.answers.find((r) => r.student === student)
          const closed = n.due < s.clock
          const action = reply ? '查看回覆' : closed ? '查看內容' : '填寫回條'
          return (
            <article key={n.id} className="ac-announcement">
              <small>
                {reply ? '已回覆' : closed ? '已截止' : n.read.includes(student) ? '已讀 · 待回覆' : '新回條'}
                　／　9 月 {14 + n.due} 日截止
              </small>
              <h3>{n.title}</h3>
              <p>{n.body}</p>
              <button className="ac-link" onClick={() => go('reply', { id: n.id })}>
                {action}
                <ArrowRight size={18} />
              </button>
            </article>
          )
        })}
        {!notes.length && <p>這一天沒有新通知。</p>}
      </section>
    </div>
  )
}

export function Roll({ s, go, day, act }: Scope) {
  const [pen, select] = useState(1)
  const marks = names.map((_, i) => mark(s, i, day))
  const pending = s.leave.filter((l) => l.status === '待核准').length
  const count = (v: number) => marks.filter((t) => t === v).length
  return (
    <section className="ac-sheet ac-paper">
      <div className="ac-title">
        <h1>班級點名簿</h1>
        <button className="ac-text" onClick={() => go('review')}>
          假單審核 {pending || ''} <ChevronRight size={16} />
        </button>
      </div>
      <p>
        {fullDate(day)}　／　應到 {names.length} 人
      </p>
      <div className="ac-call">
        <div className="ac-pens">
          {[1, 2, 3, 0].map((i) => (
            <button key={i} data-status={i} aria-pressed={i === pen} onClick={() => select(i)}>
              {statuses[i]} <b>{count(i)}</b>
            </button>
          ))}
          <span>請假 {count(4)}</span>
        </div>
        <button className="ac-fill" disabled={!count(0)} onClick={() => act({ type: 'all', day })}>
          其餘 {count(0)} 人到校
        </button>
      </div>
      <p>點座位登記「{statuses[pen]}」。已核准的請假須從假單撤銷。</p>
      <div className="ac-seats">
        {names.map((name, i) => (
          <button
            key={i}
            data-status={marks[i]}
            disabled={marks[i] === 4}
            onClick={() => act({ type: 'mark', day, student: i, status: pen })}
          >
            <small>{seat(i)}</small>
            <b>{name}</b>
            <span>{statuses[marks[i]]}</span>
          </button>
        ))}
      </div>
      <details>
        <summary>點名與假單異動（{s.history.length}）</summary>
        {[...s.history].reverse().map((line, i) => (
          <p key={i}>{line}</p>
        ))}
      </details>
    </section>
  )
}

export function Tasks({ s, day, act }: Scope) {
  const [subject, set] = useState(0)
  const [body, edit] = useState('')
  const tasks = s.tasks.filter((t) => t.day === day)
  const duplicate = tasks.some((t) => t.subject === subject && t.body === body.trim())
  const tally = names.filter((_, i) => signed(s, day, i)).length
  const [feedback, say] = useState('')
  return (
    <div className="ac-spread ac-paper">
      <section>
        <h1>作業與攜帶物品</h1>
        <p>
          {fullDate(day)}　／　已發布 {tasks.length} 項
        </p>
        <form
          onSubmit={(e) => {
            e.preventDefault()
            if (act({ type: 'assign', day, subject, body })) {
              edit('')
              say('已發布到 ' + fullDate(day) + ' 的聯絡簿。')
            }
          }}
        >
          <label>
            科目或類型
            <select value={subject} onChange={(e) => set(Number(e.target.value))}>
              {subjects.map((name, i) => (
                <option key={i} value={i}>
                  {name}
                </option>
              ))}
            </select>
          </label>
          <label>
            作業內容
            <input
              maxLength={100}
              placeholder="例：唸讀第 4 課，標記生字"
              value={body}
              onChange={(e) => {
                edit(e.target.value)
                say('')
              }}
            />
          </label>
          {duplicate && <p role="alert">當天已有相同內容。</p>}
          {tally > 0 && <p>當日聯絡簿內容更動後，{tally} 位家長需要重新簽閱。</p>}
          <button disabled={!body.trim() || duplicate} className="ac-fill">
            發布作業
          </button>
          {feedback && <p role="status">{feedback}</p>}
        </form>
        {tasks.map((t) => (
          <div key={t.id} className="ac-row">
            <span>
              <b>{subjects[t.subject]}</b>　{t.body}
            </span>
            <small>完成 {t.done.length} 人</small>
          </div>
        ))}
      </section>
      <section>
        <h2>
          聯絡簿已簽閱　{tally} / {names.length}
        </h2>
        <p>勾選表示在家完成，進度由家長確認。</p>
        <div className="ac-register" tabIndex={0} role="region" aria-label="全班簽閱清單">
          {names.map((name, i) => (
            <div key={i} className="ac-row">
              <span>
                {seat(i)}　{name}
                {granted(s, i, day) && '（請假）'}
              </span>
              <small>
                完成 {completed(s, day, i)} / {tasks.length}
              </small>
              <b>{signed(s, day, i) ? '已簽閱' : '未簽閱'}</b>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
