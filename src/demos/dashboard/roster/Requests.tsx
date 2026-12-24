import { useState } from 'react'
import { ArrowRight, Check, ChevronRight, Undo2 } from 'lucide-react'
import { apply, available, coverageIssue, personalLock } from './actions'
import { amendmentIssue, attendance, printEntry, worked } from './attendance'
import {
  amendNotes,
  assigned,
  clock,
  dayLabel,
  dayOf,
  dayOff,
  declines,
  duration,
  involved,
  members,
  nameOf,
  nameSlot,
  openRequest,
  planned,
  requestId,
  requestNotes,
  roleOf,
  timeSpan,
  weekOf,
  type Request,
  type State,
} from './model'
import { Face, Role, Select, Worker, options, type Controls } from './shared'

const notes = (r: Request) => (r.kind === '補登' ? amendNotes : requestNotes)[r.note]
const summary = (r: Request) => (r.kind === '補登' ? printEntry(r.after!) : r.slots.map(nameSlot).join('、'))
const actor = (r: Request) => nameOf(r.person) + (r.to === undefined ? '' : ' → ' + nameOf(r.to))
const canRespond = (r: Request, c: Controls) =>
  c.staff ? r.status === '等同事回覆' && r.to === c.person : r.status === '待店長核准'
export function RequestList(c: Controls) {
  const { s, person, staff, show, go } = c
  const rows = s.requests.filter((r) => !staff || involved(r, person))
  const todo = rows.filter((r) => canRespond(r, c)),
    waiting = rows.filter((r) => openRequest(r) && !canRespond(r, c)),
    done = rows.filter((r) => !openRequest(r))
  const groups = [
    { title: staff ? '等你回覆' : '等你簽核', items: todo },
    { title: staff ? '申請中' : '等同事回覆', items: waiting },
    { title: '處理紀錄', items: done },
  ]
  return (
    <div className="rota-list-screen">
      <div className="rota-heading">
        <h1>{staff ? '我的申請' : '簽核'}</h1>
        {staff && (
          <button className="rota-btn" onClick={() => go('personal')}>
            到班表請假或找代班
            <ArrowRight size={16} />
          </button>
        )}
      </div>
      {groups.map(({ title, items }, k) =>
        k > 0 && !items.length ? null : (
          <section key={k}>
            <h2>
              {title}
              <small>{items.length}</small>
            </h2>
            {!items.length ? (
              <p className="rota-empty">
                <Check size={17} />
                目前沒有待處理的申請
              </p>
            ) : (
              <div className="rota-requests">
                {items.map((r) => (
                  <button key={r.id} onClick={() => show('request', r.id)}>
                    <span className="rota-paper-id">{requestId(r)}</span>
                    <span className="rota-kind" data-kind={r.kind}>
                      {r.kind}
                    </span>
                    <span className="rota-requester">
                      <Face p={r.person} />
                      <b>{actor(r)}</b>
                    </span>
                    <span className="rota-detail">
                      {dayLabel(r.day)} · {summary(r)}
                    </span>
                    <small>{r.reason !== undefined ? declines[r.reason] : notes(r)}</small>
                    <span className="rota-status" data-priority={!k}>
                      {r.status}
                    </span>
                    <ChevronRight size={18} />
                  </button>
                ))}
              </div>
            )}
          </section>
        ),
      )}
    </div>
  )
}

function candidates(s: State, slot: number, owner: number, r?: Request) {
  const rows = members
    .filter((p) => owner !== p)
    .map((p) => {
      const issue = r ? coverageIssue(s, r, slot, p) : available(s, slot, p, s.live) || available(s, slot, p)
      const next = planned(s.live, p, weekOf(dayOf(slot))) + 4
      return { id: p, disabled: !!issue, text: nameOf(p) + ' · ' + (issue || '接班後 ' + next + ' 小時') }
    })
  return [
    { id: -1, text: rows.every((r) => r.disabled) ? '目前無人可接班' : '選擇接班同事', disabled: true },
    ...rows.sort((a, b) => Number(a.disabled) - Number(b.disabled)),
  ]
}
export function ShiftRequest(c: Controls & { leave: boolean }) {
  const { s, id, person, leave, commit } = c
  const day = dayOf(id),
    balance = dayOff(s, person)
  const [sel, select] = useState([id])
  const [note, setNote] = useState(-1),
    [to, setTo] = useState(-1)
  const issue = personalLock(s, id, person)
  if (issue) return <p className="rota-error">{issue}</p>
  const slots = assigned(s.live, person, day)
  const tooMany = leave && sel.length * 4 > balance.available
  return (
    <>
      <p className="rota-hint">
        {nameOf(person)} · {dayLabel(day)}
      </p>
      {leave ? (
        <div className="rota-checks">
          {slots.map((i) => (
            <label key={i}>
              <input
                type="checkbox"
                checked={sel.includes(i)}
                disabled={!!personalLock(s, i, person)}
                onChange={() => select((a) => (a.includes(i) ? a.filter((k) => k !== i) : [...a, i]))}
              />
              <Role role={roleOf(i)} />
              <b>{timeSpan(i)}</b>
              <span>{personalLock(s, i, person) ? '暫不可選' : '4 小時'}</span>
            </label>
          ))}
        </div>
      ) : (
        <>
          <div className="rota-ticket">
            <Role role={roleOf(id)} />
            <b>{timeSpan(id)}</b>
          </div>
          <Select value={to} onChange={setTo} label="邀請同事" choices={candidates(s, id, person)} />
        </>
      )}
      <Select label="申請事由" value={note} choices={options(requestNotes, '選擇事由')} onChange={setNote} />
      <p className="rota-hint">
        {leave
          ? '特休可用 ' + balance.available + ' 小時，這次申請 ' + sel.length * 4 + ' 小時。店長核准後才扣假。'
          : '同事答應後要等店長核准，才由對方接班。確認前仍由你出勤。'}
      </p>
      {tooMany && <p className="rota-error">可用特休不足，請調整時段或改找代班。</p>}
      <div className="rota-actions">
        <button
          className="rota-btn rota-primary"
          disabled={note === -1 || !sel.length || tooMany || (!leave && to < 0)}
          onClick={() =>
            leave
              ? commit({ type: 'leave', person, slots: sel, note }, '特休已送店長簽核')
              : commit({ type: 'offer', person, to, slot: id, note }, '已邀請 ' + nameOf(to) + ' 代班')
          }
        >
          {leave ? '送出特休申請' : '送出代班邀請'}
          <ArrowRight size={16} />
        </button>
      </div>
    </>
  )
}

export function parseTime(value: string) {
  const [h, m] = value.split(':').map(Number)
  return Number.isInteger(h) && Number.isInteger(m) && h >= 0 && h < 24 && m >= 0 && m < 60 ? h * 60 + m : undefined
}
export function Amend(c: Controls) {
  const { s, id, person, commit } = c
  const a = attendance(s, person, id)
  const [from, setFrom] = useState(clock(a.entry.start ?? a.start)),
    [end, setEnd] = useState(clock(a.entry.end ?? a.end))
  const [note, setNote] = useState(-1)
  const after = { start: parseTime(from), end: parseTime(end) }
  const issue = amendmentIssue(s, a, after)
  return (
    <>
      <p className="rota-hint">
        {nameOf(person)} · {dayLabel(a.d)}
        <br />
        班次 {clock(a.start)} – {clock(a.end)}，已打卡時間不能修改。
      </p>
      <div className="rota-pair">
        <label>
          上班時間
          <input
            type="time"
            value={from}
            onChange={(e) => setFrom(e.target.value)}
            disabled={a.entry.start !== undefined}
          />
        </label>
        <label>
          下班時間
          <input
            type="time"
            value={end}
            onChange={(e) => setEnd(e.target.value)}
            disabled={a.entry.end !== undefined}
          />
        </label>
      </div>
      <Select label="補登原因" value={note} choices={options(amendNotes, '選擇原因')} onChange={setNote} />
      {issue ? (
        <p className="rota-error">{issue}</p>
      ) : (
        <p className="rota-hint">核准後計入 {duration(worked(after.start!, after.end!).minutes)}，已扣除重疊的午休。</p>
      )}
      <div className="rota-actions">
        <button
          className="rota-btn rota-primary"
          disabled={!!issue || note === -1}
          onClick={() => commit({ type: 'amend', day: id, person, after, note }, '補登已送店長簽核')}
        >
          送出補登
          <ArrowRight size={16} />
        </button>
      </div>
    </>
  )
}

export function Review(c: Controls & { r: Request }) {
  const { s, person, staff, commit, go, r } = c
  const { id } = r
  const [reason, setReason] = useState(-1),
    [reject, setReject] = useState(false)
  const [cover, choose] = useState(r.slots.map(() => -1))
  const mine = staff && r.person === person,
    pending = openRequest(r),
    amend = r.kind === '補登',
    leave = r.kind === '特休',
    needsMe = canRespond(r, c)
  let why = ''
  if (needsMe && (!leave || !cover.includes(-1))) {
    try {
      apply(s, staff ? { type: 'accept', id, person } : { type: 'approve', id, cover })
    } catch (e) {
      why = (e as Error).message
    }
  }
  const changes = amend ? worked(r.after!.start!, r.after!.end!) : undefined
  const dateParams = { week: weekOf(r.day), day: r.day }
  const coverLabel = staff ? '答應代班' : amend ? '核准補登' : leave ? '核准特休' : '核准代班'
  return (
    <>
      <div className="rota-ticket">
        <Worker p={r.person} detail={notes(r)} />
        <b>{r.status}</b>
      </div>
      <h3>
        {dayLabel(r.day)}
        {leave ? ' · 特休 ' + 4 * r.slots.length + ' 小時' : ''}
      </h3>
      {amend ? (
        <ul className="rota-changes">
          <li>
            <span>原紀錄</span>
            <b>{printEntry(r.before!)}</b>
          </li>
          <li>
            <span>申請時間</span>
            <b>{printEntry(r.after!)}</b>
          </li>
          <li>
            <span>扣除午休 {changes!.rest} 分</span>
            <b>{duration(changes!.minutes)}</b>
          </li>
        </ul>
      ) : (
        <>
          {r.slots.map((i, k) => (
            <div key={i} className="rota-offer">
              <div className="rota-ticket">
                <Role role={roleOf(i)} />
                <b>{timeSpan(i)}</b>
                {r.cover ? (
                  <span>{nameOf(r.cover[k])} 接手</span>
                ) : r.to !== undefined ? (
                  <span>邀請 {nameOf(r.to)}</span>
                ) : null}
              </div>
              {leave && needsMe && !reject && (
                <Select
                  label={nameSlot(i) + ' 支援人員'}
                  choices={candidates(s, i, r.person, r)}
                  value={cover[k]}
                  onChange={(p) => choose((a) => a.map((v, j) => (k === j ? p : v)))}
                />
              )}
            </div>
          ))}
          {pending && (
            <p className="rota-hint">
              {staff
                ? '核准前仍由 ' + nameOf(r.person) + ' 出勤。'
                : r.status === '等同事回覆'
                  ? '等 ' + nameOf(r.to!) + ' 回覆後才能簽核。'
                  : '核准後直接更新雙方的公告與草稿，其他草稿不受影響。'}
            </p>
          )}
        </>
      )}
      {r.reason !== undefined && <p className="rota-hint">原因 · {declines[r.reason]}</p>}
      {needsMe && reject ? (
        <>
          <Select
            label={staff ? '婉拒原因' : '退回原因'}
            choices={options(declines, '請選擇原因')}
            value={reason}
            onChange={setReason}
          />
          <div className="rota-actions">
            <button className="rota-btn" onClick={() => setReject(false)}>
              返回
            </button>
            <button
              className="rota-btn rota-primary"
              disabled={reason === -1}
              onClick={() =>
                staff
                  ? commit({ type: 'decline', id, person, reason }, '已婉拒邀請')
                  : commit({ type: 'deny', id, reason }, '申請已退回，紀錄保留原樣')
              }
            >
              {staff ? '確認婉拒' : '確認退回'}
            </button>
          </div>
        </>
      ) : needsMe ? (
        <>
          {why && <p className="rota-error">{why}</p>}
          <div className="rota-actions">
            <button className="rota-btn" onClick={() => setReject(true)}>
              {staff ? '婉拒' : '退回'}
            </button>
            <button
              className="rota-btn rota-primary"
              disabled={!!why || (leave && cover.includes(-1))}
              onClick={() =>
                staff
                  ? commit({ type: 'accept', id, person }, '已答應代班，等待店長核准')
                  : commit(
                      { type: 'approve', id, cover },
                      amend ? '已核准補登，工時已更新' : '已核准' + r.kind + '，雙方班表已更新',
                    )
              }
            >
              <Check size={17} />
              {coverLabel}
            </button>
          </div>
        </>
      ) : (
        <div className="rota-actions">
          {mine && pending && (
            <button
              className="rota-btn"
              onClick={() => commit({ type: 'withdraw', id, person }, '已撤回' + r.kind + '申請')}
            >
              <Undo2 size={16} />
              撤回申請
            </button>
          )}
          {r.status === '等同事回覆' ? (
            <button className="rota-btn rota-primary" onClick={() => go('requests', { person: r.to })}>
              切換成 {nameOf(r.to!)} 回覆
              <ArrowRight size={16} />
            </button>
          ) : pending && staff ? (
            <button className="rota-btn rota-primary" onClick={() => go('inbox')}>
              切換店長簽核
              <ArrowRight size={16} />
            </button>
          ) : (
            <button
              className="rota-btn rota-primary"
              onClick={() => go(staff ? 'personal' : amend ? 'attendance' : 'week', dateParams)}
            >
              查看{amend && !staff ? '出勤' : '班表'}
              <ArrowRight size={16} />
            </button>
          )}
        </div>
      )}
    </>
  )
}
