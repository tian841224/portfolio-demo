import { useEffect, useRef, useState, type DragEvent } from 'react'
import { ArrowRight, Check, ChevronRight, LockKeyhole, Plus, Undo2, UserRoundMinus } from 'lucide-react'
import { available, releaseIssue, seatLock } from './actions'
import {
  absences,
  assigned,
  changes,
  clock,
  date,
  dayLabel,
  dayOf,
  halfOf,
  hours,
  intervals,
  members,
  nameOf,
  nameSlot,
  periods,
  planned,
  requestId,
  reserved,
  roleOf,
  roles,
  slotLabel,
  timeSpan,
  today,
  unfilled,
  vacant,
  weekDays,
  weekdays,
} from './model'
import { Role, Worker, WeekPick, type Controls } from './shared'

function useCompact() {
  const read = () => window.matchMedia?.('(max-width: 734px)')
  const [compact, set] = useState(() => !!read()?.matches)
  useEffect(() => {
    const query = read()
    if (!query) return
    const update = () => set(query.matches)
    query.addEventListener?.('change', update)
    return () => query.removeEventListener?.('change', update)
  }, [])
  return compact
}

export function DayStrip({ day, set, week, s, staff, view }: Controls) {
  return (
    <div className="rota-strip" aria-label="選擇日期" role="group">
      {weekDays(week).map((d) => {
        const open = intervals(d).filter((i) => (staff ? s.live : s.draft)[i] === unfilled).length
        return (
          <button key={d} aria-pressed={d === day} onClick={() => set({ day: d })}>
            <small>{today === d ? '今天' : weekdays[d % 7]}</small>
            <b>{7 + d}</b>
            {view === 'week' && open > 0 && <span>缺{open}</span>}
          </button>
        )
      })}
    </div>
  )
}
function DayPlan(c: Controls) {
  const { s, day, show } = c
  return (
    <>
      <DayStrip {...c} />
      <div className="rota-daily">
        {hours.map((span, h) => (
          <section key={h}>
            <h3>
              {periods[h]}
              <span>{span.map(clock).join(' – ')}</span>
            </h3>
            {intervals(day)
              .filter((i) => halfOf(i) === h)
              .map((i) => {
                const q = reserved(s, i),
                  p = s.draft[i]
                return (
                  <button key={i} data-job={roleOf(i)} data-gap={p === unfilled} onClick={() => show('plan', i)}>
                    <span>{roles[roleOf(i)]}</span>
                    <b>
                      {p === unfilled ? (
                        <>
                          <Plus size={17} />
                          補人
                        </>
                      ) : (
                        nameOf(p)
                      )}
                    </b>
                    <small>{q ? q.kind + '申請中' : s.live[i] !== p ? '草稿' : day <= today ? '已鎖定' : ''}</small>
                    <ChevronRight size={16} />
                  </button>
                )
              })}
          </section>
        ))}
      </div>
    </>
  )
}

function Schedule(c: Controls) {
  const { s, week, show, commit } = c
  const days = weekDays(week)
  const [drag, start] = useState(-1)
  const dragging = useRef(-1)
  const [target, over] = useState(-1)
  const end = () => {
    dragging.current = -1
    start(-1)
    over(-1)
  }
  function slot(i: number) {
    const p = s.draft[i],
      gap = p === unfilled,
      lock = !!seatLock(s, i),
      q = reserved(s, i)
    const changed = s.live[i] !== p
    return (
      <button
        key={i + '-' + p}
        onClick={() => show('plan', i)}
        aria-label={[
          slotLabel(i),
          gap ? '未排班 補人' : nameOf(p),
          q ? q.kind + '申請中' : lock ? '已鎖定' : changed ? '草稿' : '',
        ].join(' ')}
        data-job={roleOf(i)}
        className={'rota-shift' + (gap ? ' rota-gap' : '') + (changed ? ' rota-changed' : '')}
        draggable={!lock}
        onDragStart={(e) => {
          e.dataTransfer.effectAllowed = 'move'
          e.dataTransfer.setData('text/plain', String(i))
          dragging.current = i
          start(i)
        }}
        onDragEnd={end}
        title={timeSpan(i) + ' ' + (q ? q.kind + '申請中' : lock ? '查看出勤' : '點選換人，或拖到同一天的同事列')}
      >
        {gap ? (
          <>
            <Plus size={14} />
            {nameSlot(i)}
          </>
        ) : (
          <>
            <span>{periods[halfOf(i)]}</span>
            <b>{roles[roleOf(i)]}</b>
            {q ? <LockKeyhole size={12} /> : changed ? <i aria-hidden /> : null}
          </>
        )}
      </button>
    )
  }
  function drop(e: DragEvent, p: number, d: number) {
    const source = dragging.current
    if (d !== dayOf(source) || s.draft[source] === p) return
    e.preventDefault()
    commit({ type: 'assign', slot: source, person: p }, nameOf(p) + ' 接手 ' + slotLabel(source) + '，已存草稿')
    end()
  }
  return (
    <div className="rota-schedule">
      <table>
        <thead>
          <tr>
            <th scope="col">團隊 · {members.length} 人</th>
            {days.map((d) => (
              <th key={d} scope="col" data-today={d === today} data-off={d % 7 > 4}>
                <span>{d === today ? '今天' : '週' + weekdays[d % 7]}</span>
                <b>{date(d)}</b>
              </th>
            ))}
            <th scope="col">每週時數</th>
          </tr>
        </thead>
        <tbody>
          {!!vacant(s.draft, week).length && (
            <tr className="rota-gaps">
              <th scope="row">待補人力</th>
              {days.map((d) => (
                <td key={d} data-today={d === today}>
                  {assigned(s.draft, unfilled, d).map(slot)}
                </td>
              ))}
              <td>{vacant(s.draft, week).length} 段</td>
            </tr>
          )}
          {members.map((p) => (
            <tr key={p}>
              <th scope="row">
                <Worker p={p} />
              </th>
              {days.map((d) => {
                const slots = assigned(s.draft, p, d)
                const leave = absences(s, p, d)
                const active = drag !== -1 && dayOf(drag) === d && p !== s.draft[drag]
                const issue = active ? available(s, drag, p) : ''
                return (
                  <td
                    key={d}
                    data-today={d === today}
                    data-drop={active ? (issue ? 'invalid' : target === p ? 'target' : 'valid') : undefined}
                    onDragOver={(e) => {
                      if (dayOf(dragging.current) === d && p !== s.draft[dragging.current]) {
                        e.preventDefault()
                        e.dataTransfer.dropEffect = 'move'
                        over(p)
                      }
                    }}
                    onDrop={(e) => drop(e, p, d)}
                  >
                    {active && target === p && <span className="rota-drop">{issue || '交給' + nameOf(p)}</span>}
                    {slots.map(slot)}
                    {leave.map((i) => (
                      <small className="rota-away" key={i}>
                        {periods[halfOf(i)]}特休
                      </small>
                    ))}
                    {!slots.length && !leave.length && <span className="rota-rest">休</span>}
                  </td>
                )
              })}
              <td>
                <b>{planned(s.draft, p, week)}</b>
                <span> / 40</span>
                <i className="rota-meter">
                  <i style={{ width: planned(s.draft, p, week) * 2.5 + '%' }} />
                </i>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export function Plan(c: Controls) {
  const { s, week, show, commit, go } = c
  const changed = changes(s, week)
  const gaps = vacant(s.draft, week)
  const compact = useCompact()
  return (
    <>
      <div className="rota-heading">
        <div>
          <h1>週班表</h1>
          <WeekPick {...c} />
        </div>
        <div className="rota-tools">
          <button
            className="rota-btn"
            disabled={!s.undo[week].length}
            onClick={() => commit({ type: 'undo', week }, '已復原上一個排班動作')}
          >
            <Undo2 size={16} />
            復原
          </button>
          <button className="rota-btn" disabled={!changed.length} onClick={() => show('discard')}>
            捨棄
          </button>
          <button className="rota-btn rota-primary" disabled={!changed.length} onClick={() => show('publish')}>
            預覽發布{changed.length ? ' · ' + changed.length : ''}
            <ArrowRight size={16} />
          </button>
        </div>
      </div>
      <div className="rota-plan-info">
        {gaps.length ? (
          <button onClick={() => show('plan', gaps[0], { day: dayOf(gaps[0]) })} className="rota-alert">
            <span>{gaps.length} 段待補</span>
            {slotLabel(gaps[0])}
            <ChevronRight size={16} />
          </button>
        ) : (
          <span className="rota-fit">
            <Check size={15} />
            42 段皆有人值班
          </span>
        )}
        {compact ? (
          <small>公告第 {s.versions[week]} 版</small>
        ) : (
          <>
            <div>
              {roles.map((_, i) => (
                <Role key={i} role={i} />
              ))}
            </div>
            <span>
              {changed.length ? changed.length + ' 段草稿未發布' : '公告第 ' + s.versions[week] + ' 版'} ·
              點班次或上下拖曳換人
            </span>
          </>
        )}
      </div>
      {compact ? <DayPlan {...c} /> : <Schedule {...c} key={week} />}
      {compact && (
        <button className="rota-jump" onClick={() => go('report')}>
          查看公告工時
          <ArrowRight size={16} />
        </button>
      )}
    </>
  )
}

export function Assign(c: Controls) {
  const { id: i, s, commit, go, show } = c
  const current = s.draft[i],
    d = dayOf(i),
    locked = seatLock(s, i),
    req = reserved(s, i)
  const list = members
    .map((p) => ({ p, issue: p === current ? '目前人員' : available(s, i, p) }))
    .sort((a, b) => Number(!!a.issue) - Number(!!b.issue))
  return (
    <>
      <div className="rota-ticket">
        <Role role={roleOf(i)} />
        <b>{timeSpan(i)}</b>
        <span>{nameOf(current)}</span>
      </div>
      {locked ? (
        <>
          <p className="rota-hint">{locked}</p>
          <div className="rota-actions">
            {req ? (
              <button className="rota-btn rota-primary" onClick={() => show('request', req.id)}>
                開啟申請 {requestId(req)}
              </button>
            ) : (
              <button className="rota-btn rota-primary" onClick={() => go('attendance', { day: d, week: 0 })}>
                檢視 {dayLabel(d)} 出勤
              </button>
            )}
          </div>
        </>
      ) : (
        <>
          <p className="rota-hint">選擇接班人 · 發布後員工才看得到新班表</p>
          <div className="rota-candidates">
            {list.map(({ p, issue }) => {
              const old = planned(s.draft, p, c.week)
              return (
                <button
                  key={p}
                  disabled={!!issue}
                  onClick={() =>
                    commit({ type: 'assign', slot: i, person: p }, nameOf(p) + ' 接手 ' + slotLabel(i) + '，已存草稿')
                  }
                >
                  <Worker p={p} />
                  <span>{issue || old + ' → ' + (old + 4) + ' 小時'}</span>
                  {!issue && <ChevronRight size={15} />}
                </button>
              )
            })}
          </div>
          {current !== unfilled && (
            <div className="rota-actions">
              <button
                className="rota-btn"
                onClick={() => commit({ type: 'assign', person: unfilled, slot: i }, slotLabel(i) + ' 已改為待補')}
              >
                <UserRoundMinus size={16} />
                將班次移到待補
              </button>
            </div>
          )}
        </>
      )}
    </>
  )
}

export function Release(c: Controls & { discard: boolean }) {
  const { s, week, commit, discard, close, show } = c
  const why = releaseIssue(s, week),
    gaps = vacant(s.draft, week)
  const type = discard ? 'discard' : 'publish'
  const modified = changes(s, week)
  if (!modified.length) return <p className="rota-hint">目前沒有變更。</p>
  return (
    <>
      <p className="rota-hint">
        {discard
          ? '只還原本週草稿，已核准的申請會保留。'
          : '發布後取代這週原有的公告。員工將看到第 ' + (s.versions[week] + 1) + ' 版班表。'}
      </p>
      <ul className="rota-changes">
        {modified.map((i) => (
          <li key={i}>
            <span>{slotLabel(i)}</span>
            <b>
              {nameOf(s.live[i])}
              <ArrowRight size={16} />
              {nameOf(s.draft[i])}
            </b>
          </li>
        ))}
      </ul>
      {!discard && (
        <>
          <h3>每週工時變化</h3>
          <ul className="rota-changes">
            {members
              .filter((p) => planned(s.draft, p, week) !== planned(s.live, p, week))
              .map((p) => (
                <li key={p}>
                  <span>{nameOf(p)}</span>
                  <b>
                    {planned(s.live, p, week)}
                    <ArrowRight size={16} />
                    {planned(s.draft, p, week)} 小時
                  </b>
                </li>
              ))}
          </ul>
          {why && <p className="rota-error">{why}</p>}
        </>
      )}
      <div className="rota-actions">
        <button onClick={close} className="rota-btn">
          返回
        </button>
        {!discard && gaps.length ? (
          <button className="rota-btn rota-primary" onClick={() => show('plan', gaps[0], { day: dayOf(gaps[0]) })}>
            去補人
            <ArrowRight size={16} />
          </button>
        ) : (
          <button
            className="rota-btn rota-primary"
            disabled={!discard && !!why}
            onClick={() =>
              commit(
                { type, week },
                discard ? '已捨棄這週草稿' : '已發布第 ' + (s.versions[week] + 1) + ' 版班表，員工班表已更新',
              )
            }
          >
            {discard ? '確認捨棄' : '確認發布'}
          </button>
        )}
      </div>
    </>
  )
}
