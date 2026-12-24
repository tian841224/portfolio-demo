import { ArrowRight, Check, ChevronRight, Maximize2, Minimize2, Monitor, Plus } from 'lucide-react'
import { useRef, useState } from 'react'
import {
  attendance,
  ahead,
  date,
  days,
  doctors,
  halves,
  number,
  family,
  sessions,
  statusNames,
  type Session,
  type Visit,
  type Action,
} from './clinic'
import type { Props } from './Clinic'

type Context = Props & { s: Session }
export function SessionInfo({ s }: { s: Session }) {
  return (
    <div className="hq-info">
      <strong>{date(s.day)}</strong>
      <span>
        {s.time.name}　{s.time.hours}
      </span>
    </div>
  )
}
function SelectSession({ s, go, staff }: Pick<Context, 's' | 'go'> & { staff: boolean }) {
  const move = (d: number, doc: number, h: number) =>
    go(staff ? 'desk' : 'board', { slot: d * 6 + doc * 2 + h }, true)
  return (
    <div className="hq-select">
      <select
        aria-label="選擇診次日期"
        value={s.day}
        onChange={(e) => move(Number(e.target.value), s.doctor, s.half)}
      >
        {days.map((_, i) => (
          <option key={i} value={i}>
            {date(i)}
          </option>
        ))}
      </select>
      <select
        aria-label="選擇午別"
        value={s.half}
        onChange={(e) => move(s.day, s.doctor, Number(e.target.value))}
      >
        {halves.map((t, i) => (
          <option key={i} value={i}>
            {t.name}
          </option>
        ))}
      </select>
      <select
        aria-label="選擇診間"
        value={s.doctor}
        onChange={(e) => move(s.day, Number(e.target.value), s.half)}
      >
        {doctors.map((d, i) => (
          <option key={i} value={i}>
            {d.room} 診　{d.dept}　{d.name}
          </option>
        ))}
      </select>
    </div>
  )
}
const tag = (v: Visit) => number(v.num) + ' 號'
function QueueNumbers({ items }: { items: Visit[] }) {
  return (
    <div className="hq-sequence">
      {items.length ? items.map((v) => <strong key={v.id}>{number(v.num)}</strong>) : <span>暫無</span>}
    </div>
  )
}
export function Board({ state, go, s }: Context) {
  const q = attendance(state, s.id)
  const display = useRef<HTMLDialogElement>(null)
  const mark = q.current
    ? statusNames[q.current.status]
    : s.closed
      ? '休診'
      : !q.open
        ? '尚未開診'
        : q.waiting.length
          ? '等待叫號'
          : '等待報到'
  const screen = (
    <div className="hq-board" aria-live="polite">
      <div className="hq-screen">
        <div>
          <b>
            {s.doc.room} 診　{s.doc.dept}
          </b>
          <span>{s.doc.name} 醫師</span>
        </div>
        <h2>{mark}</h2>
        <div key={q.current?.id} className="hq-number">
          {q.current ? number(q.current.num) : '—'}
          <span>號</span>
        </div>
        <p>
          {date(s.day)}　{s.time.name}
        </p>
      </div>
      <div>
        <h2>依報到順序候診　{q.waiting.length} 人</h2>
        <QueueNumbers items={q.waiting} />
        <h2>已過號</h2>
        <QueueNumbers items={q.passed} />
        <p>過號請至櫃檯重新報到。</p>
      </div>
    </div>
  )

  return (
    <section className="hq-body">
      <div className="hq-top">
        <h1>候診看板</h1>
        <SelectSession s={s} staff={false} go={go} />
      </div>
      {screen}
      <dialog aria-label="公用候診看板" ref={display} className="hq-public">
        {screen}
        <button onClick={() => display.current?.close()}>
          <Minimize2 size={19} />
          收合看板
        </button>
      </dialog>
      <div className="hq-actions">
        <button className="hq-main" onClick={() => go('desk', { slot: s.id })}>
          <Monitor size={17} />
          切換櫃檯作業
        </button>
        <button onClick={() => display.current?.showModal()}>
          <Maximize2 size={16} />
          展開公用看板
        </button>
        <button onClick={() => go('visits')}>
          我的掛號
          <ChevronRight size={16} />
        </button>
      </div>
    </section>
  )
}
export function Desk({ state, go, s, apply, focus }: Context & { focus?: Visit }) {
  const q = attendance(state, s.id)
  const [feedback, set] = useState('')
  const { current, waiting, passed, booked } = q
  function handle(a: Action, msg: string) {
    if (apply(a)) set(msg)
  }
  const label = (v: Visit) =>
    v.person === null ? (v.kind === '現場' ? '現場加號' : '範例預約') : family[v.person].name + '・' + v.kind
  const rows = (items: Visit[], action?: string) =>
    items.map((v) => (
      <div className="hq-desk-row" key={v.id}>
        <b>{tag(v)}</b>
        <span>{label(v)}</span>
        {v.person !== null && (
          <button aria-label={'掛號單・' + family[v.person].name} onClick={() => go('pass', { id: v.id })}>
            掛號單
            <ChevronRight size={15} />
          </button>
        )}
        {action ? (
          <button
            className="hq-check"
            disabled={!q.open}
            aria-label={tag(v) + ' ' + label(v) + ' ' + action}
            onClick={() =>
              handle(
                { type: 'checkin', id: v.id },
                tag(v) + ' 已完成報到，前面有 ' + (waiting.length + Number(!!current)) + ' 人。',
              )
            }
          >
            {action}
          </button>
        ) : (
          <span>前方 {ahead(state, v)} 人</span>
        )}
      </div>
    ))
  const featured = focus && (focus.status === 'booked' || focus.status === 'passed') ? focus : null
  const first = [...passed, ...booked]
    .filter((v) => v !== featured)
    .sort((a, b) => Number(a.person === null) - Number(b.person === null))
  return (
    <section className="hq-body">
      <div className="hq-top">
        <h1>櫃檯作業</h1>
        <SelectSession s={s} staff go={go} />
      </div>
      <div className="hq-shift">
        <div>
          <b>
            {s.doc.room} 診　{s.doc.name} 醫師
          </b>
          <span>
            {s.closed ? '休診' : q.open ? '看診時段' : '尚未開診'}　{s.time.hours}
          </span>
        </div>
        {!s.closed && !q.open ? (
          <button
            className="hq-main"
            onClick={() =>
              handle({ type: 'open', slot: s.id }, '已開診。這一診網路掛號截止，可為就診人報到。')
            }
          >
            模擬開診
            <ArrowRight size={17} />
          </button>
        ) : (
          <button onClick={() => go('board', { slot: s.id })}>
            查看候診看板
            <ArrowRight size={17} />
          </button>
        )}
      </div>
      <p role="status" className="hq-feedback">
        {feedback ||
          (s.closed
            ? '本診休診，請切換其他時段。'
            : q.open
              ? '依實際報到順序叫號，過號重新報到後排到隊尾。'
              : '各診獨立模擬。開診後停止這一診的網路掛號，才可以報到和叫號。')}
      </p>
      {featured && (
        <div className="hq-focus">
          <b>本次掛號</b>
          {rows([featured], featured.status === 'passed' ? '重新報到' : '報到')}
        </div>
      )}
      {!s.closed && (
        <div className="hq-queue">
          <div>
            <div className="hq-console">
              <h2>{current ? statusNames[current.status] : q.open ? '等待叫號' : '尚未開診'}</h2>
              <strong key={current?.id}>{current ? tag(current) : '—'}</strong>
              {current && <span>{label(current)}</span>}
              <div className="hq-actions">
                {!current ? (
                  <button
                    className="hq-main"
                    disabled={!waiting.length || !q.open}
                    onClick={() =>
                      handle(
                        { type: 'call', slot: s.id },
                        '已叫號，請確認 ' + tag(waiting[0]) + ' 是否到場。',
                      )
                    }
                  >
                    叫下一號{waiting.length > 0 && '・' + tag(waiting[0])}
                  </button>
                ) : current.status === 'inside' ? (
                  <button
                    className="hq-main"
                    onClick={() =>
                      handle({ type: 'finish', id: current.id }, tag(current) + ' 已看完，可叫下一號。')
                    }
                  >
                    <Check size={18} />
                    看診完成
                  </button>
                ) : (
                  <>
                    <button
                      className="hq-main"
                      onClick={() => handle({ type: 'enter', id: current.id }, tag(current) + ' 已進診間。')}
                    >
                      確認進診
                    </button>
                    <button
                      onClick={() =>
                        handle({ type: 'pass', id: current.id }, tag(current) + ' 已過號，回來後可重新報到。')
                      }
                    >
                      標為過號
                    </button>
                  </>
                )}
              </div>
            </div>
            <h2>候診　{waiting.length} 人</h2>
            {rows(waiting)}
            {!waiting.length && <p>目前沒有人等候。</p>}
            <div className="hq-actions">
              <span>已看完 {q.done.length} 人</span>
              <button onClick={() => go('board', { slot: s.id })}>
                候診看板
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
          <div>
            <div className="hq-walk">
              <h2>等待報到</h2>
              <button
                disabled={!q.open || !q.walkRoom}
                onClick={() => {
                  const id = apply({ type: 'walk', slot: s.id })
                  if (id) set('現場加號已排入隊尾，可至候診看板查詢。')
                }}
              >
                <Plus size={16} />
                {q.walkRoom ? '現場加號・餘 ' + q.walkRoom : '現場額滿'}
              </button>
            </div>
            {!first.length && <p>{featured ? '沒有其他待報到的號碼。' : '這一診已無待報到的號碼。'}</p>}
            {first.map((v) => rows([v], v.status === 'passed' ? '重新報到' : '報到'))}
          </div>
        </div>
      )}
    </section>
  )
}
