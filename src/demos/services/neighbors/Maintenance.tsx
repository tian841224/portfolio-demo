import { useState } from 'react'
import { ArrowRight, Check, ChevronRight, Clock3, Plus, Wrench } from 'lucide-react'
import {
  homes,
  hour,
  last,
  localDay,
  repairCode,
  roomSlots,
  rooms,
  results,
  slotLabel,
  staff,
  stamp,
  type Job,
  type Stop,
} from './model'
import {
  affected,
  alternatives,
  blockIssue,
  busyCrew,
  jobStop,
  nextRepairSlot,
  reason,
  starts,
  stopAt,
  teamFor,
  turnaround,
  type Resolution,
} from './rooms'
import { Choices, Picture, Select, Trail, choices, dayOptions, type Controls } from './shared'

const unitOnly = (c: Controls) => c.s.jobs.filter((j) => c.desk || j.unit === c.unit)
const assignments = (c: Controls) => unitOnly(c).filter((j) => j.status !== '已結案')
const statusHint = (job: Job, desk: boolean) => {
  switch (job.status) {
    case '待受理':
      return desk ? '需要安排時段與人員' : '管理室將安排維修'
    case '已排修':
      return teamFor(job) + ' · 已安排時間'
    case '維修中':
      return teamFor(job) + ' · 到場處理'
    case '待驗收':
      return desk ? '等待住戶確認' : '請確認是否已恢復'
    case '已結案':
      return '住戶已確認'
  }
}
export function JobLine(c: Controls & { j: Job }) {
  const { desk, open, j } = c
  return (
    <button className="ct-job-line" onClick={() => open('job', j.id)}>
      <span>
        <small>
          {repairCode(j.id)} · {desk ? homes[j.unit].key : rooms[j.room].location}
        </small>
        <b>
          {rooms[j.room].name} · {reason(j)}
        </b>
        <small>{statusHint(j, desk)}</small>
      </span>
      <span data-active={desk ? j.status === '待受理' : j.status === '待驗收'}>{j.status}</span>
      <ChevronRight size={17} />
    </button>
  )
}
export function Repairs(c: Controls) {
  const { desk, open, go } = c
  const jobs = assignments(c)
  const archived = unitOnly(c).filter((j) => j.status === '已結案')
  return (
    <div className="ct-narrow">
      <div className="ct-heading">
        <h1>{desk ? '維修派工' : '我的報修'}</h1>
        {desk ? (
          <button className="ct-btn" onClick={() => go('calendar')}>
            查看公設
            <ArrowRight size={16} />
          </button>
        ) : (
          <button className="ct-btn ct-dark" onClick={() => open('report')}>
            <Plus size={17} />
            新增報修
          </button>
        )}
      </div>
      <h2 className="ct-sub">處理中 · {jobs.length} 件</h2>
      {jobs.length ? (
        jobs.map((j) => <JobLine {...c} j={j} key={j.id} />)
      ) : (
        <p className="ct-empty">
          <Check size={17} />
          目前沒有待處理的報修。
        </p>
      )}
      {archived.length > 0 && (
        <>
          <h2 className="ct-sub">已結案</h2>
          {archived.map((j) => (
            <JobLine {...c} j={j} key={j.id} />
          ))}
        </>
      )}
    </div>
  )
}

function ScheduleLimit({ c, room }: { c: Controls; room: number }) {
  if (nextRepairSlot(c.s, room) !== undefined) return null
  return (
    <div className="ct-warning">
      <p>示範可排修至 {stamp(last)}，這個公設已沒有可用時段。仍可留下報修紀錄，重設後可從 9/8 13:00 重新體驗派工。</p>
      <button className="ct-link" onClick={() => c.open('reset')}>
        重設展示 <ArrowRight size={16} />
      </button>
    </div>
  )
}
export function Report(c: Controls) {
  const { s, unit, commit } = c
  const [room, choose] = useState(c.room)
  const [issue, pick] = useState(-1)
  const r = rooms[room]
  const ongoing = s.jobs.some((j) => j.room === room && j.issue === issue && j.status !== '已結案')
  return (
    <>
      <Select
        label="公設"
        value={room}
        options={choices(rooms.map((v) => v.name))}
        onChange={(v) => {
          choose(v)
          pick(-1)
        }}
      />
      <div className="ct-room-info">
        <Picture room={room} />
        <div>
          <h3>{r.name}</h3>
          <p>{r.location}</p>
          <small>{r.features}</small>
        </div>
      </div>
      <Choices label="遇到什麼問題？" options={choices(r.faults)} value={issue} onChange={pick} />
      <ScheduleLimit c={c} room={room} />
      {ongoing ? (
        <p className="ct-warning">相同問題已有通報，管理室正在處理。</p>
      ) : (
        <p className="ct-muted">送出後由管理室排修。完工時，請回到這筆紀錄確認是否已恢復。</p>
      )}
      <div className="ct-actions">
        <button
          className="ct-btn ct-dark"
          disabled={issue === -1 || ongoing}
          onClick={() =>
            commit({ type: 'report', unit, room, issue }, '已送出報修', { sheet: 'job', id: s.jobs[0].id + 1, room })
          }
        >
          送出報修
          <ArrowRight size={17} />
        </button>
      </div>
    </>
  )
}

export function Work(c: Controls & { job: Job }) {
  const { s, job: j, desk, commit, go, open } = c
  const { id, room, unit, status } = j
  const r = rooms[room],
    stop = jobStop(s, j)
  const [result, choose] = useState(-1)
  const keep = { sheet: 'job', id }
  return (
    <>
      <div className="ct-room-info">
        <Picture room={room} />
        <div>
          <h3>
            {r.name} · {reason(j)}
          </h3>
          <p>
            {r.location} · {homes[unit].key}
          </p>
          <small>
            {repairCode(id)} · {status}
          </small>
        </div>
      </div>
      {stop && (
        <div className="ct-line">
          <span>{teamFor(j)}</span>
          <b>{slotLabel(stop.from, stop.to)}</b>
        </div>
      )}
      <p className="ct-muted">
        {statusHint(j, desk)}
        {stop?.released !== undefined ? '，本次停用已解除。' : ''}
      </p>
      {(status === '待受理' || status === '待驗收') && <ScheduleLimit c={c} room={room} />}
      {desk && status === '待受理' && (
        <div className="ct-actions">
          <button
            className="ct-btn ct-dark"
            disabled={nextRepairSlot(s, room) === undefined}
            onClick={() => open('block', id, { room, at: undefined })}
          >
            <Wrench size={16} />
            安排排修與停用
          </button>
        </div>
      )}
      {desk && status === '已排修' && stop && (
        <div className="ct-actions">
          {s.now < stop.from ? (
            stop.from <= turnaround(s) ? (
              <button
                className="ct-btn ct-dark"
                onClick={() => commit({ type: 'advance', to: stop.from }, '已到排修時間', keep)}
              >
                <Clock3 size={16} />
                模擬到 {stamp(stop.from)}
              </button>
            ) : (
              <button className="ct-btn" onClick={() => open('clock')}>
                先處理較早的排修
              </button>
            )
          ) : (
            <button className="ct-btn ct-dark" onClick={() => commit({ type: 'start', id }, '已紀錄到場', keep)}>
              維修人員到場
            </button>
          )}
        </div>
      )}
      {desk && status === '維修中' && (
        <>
          <Select
            label="處理結果"
            value={result}
            options={[{ id: -1, label: '選擇完工紀錄', disabled: true }, ...choices(results)]}
            onChange={choose}
          />
          <div className="ct-actions">
            <button
              className="ct-btn ct-dark"
              disabled={result < 0}
              onClick={() => commit({ type: 'finish', id, result }, '已完工，等待住戶驗收', keep)}
            >
              完工並重新開放
            </button>
          </div>
        </>
      )}
      {!desk && status === '待驗收' && (
        <div className="ct-actions">
          <button
            className="ct-btn"
            onClick={() => commit({ type: 'inspect', id, unit, passed: false }, '已請管理室重新處理', keep)}
          >
            仍有問題
          </button>
          <button
            className="ct-btn ct-dark"
            onClick={() => commit({ type: 'inspect', id, unit, passed: true }, '已確認結案', keep)}
          >
            <Check size={17} />
            確認修復
          </button>
        </div>
      )}
      <button className="ct-link" onClick={() => go(desk ? 'repair' : 'service', { unit, room, sheet: 'job', id })}>
        {desk ? '切換住戶查看報修' : '切換管理室處理這件'}
        <ArrowRight size={17} />
      </button>
      <Trail items={j.trail} />
    </>
  )
}

export function Block(c: Controls & { job?: Job }) {
  const { s, job, commit } = c
  const [room, choose] = useState(job?.room ?? c.room)
  const [team, pick] = useState(-1)
  const [length, duration] = useState(1)
  const firstSlot = (room: number, day: number) =>
    roomSlots.find((t) => t > s.now && t >= day * 24 && !stopAt(s, room, t) && (!job || t <= last)) ?? -1
  const initial = job ? (nextRepairSlot(s, room) ?? -1) : firstSlot(room, c.day)
  const [from, start] = useState(
    c.at > s.now && roomSlots.includes(c.at) ? c.at : initial < 0 ? firstSlot(room, localDay(s.now)) : initial,
  )
  const [answers, set] = useState<Resolution[]>([])
  const to = from + length
  const day = from < 0 ? localDay(s.now) : localDay(from)
  const issue = blockIssue(s, room, from, to)
  const clashes = issue ? [] : affected(s, room, from, to)
  const busy = job && team !== -1 ? busyCrew(s, team, from, to) : undefined
  const ready = !issue && !busy && (!job || team !== -1) && clashes.length === answers.length
  const place = rooms[room]
  function changeTime(at: number) {
    start(at)
    duration(1)
    set([])
  }
  function respond(id: number, v: number) {
    set((prev) => [...prev.filter((q) => q.id !== id), { id, to: v < 0 ? null : v }])
  }
  return (
    <>
      {job ? (
        <>
          <div className="ct-line">
            <b>
              {place.name} · {reason(job)}
            </b>
            <span>{repairCode(job.id)}</span>
          </div>
          <Select
            label="指派人員"
            value={team}
            options={[
              { id: -1, label: '請選擇維修單位', disabled: true },
              ...choices(staff).map((v) => {
                const b = busyCrew(s, v.id, from, to)
                return b ? { ...v, disabled: true, label: v.label + ' · 已派至' + rooms[b.room].name } : v
              }),
            ]}
            onChange={pick}
          />
        </>
      ) : (
        <Select
          label="停用公設"
          value={room}
          options={choices(rooms.map((r) => r.name))}
          onChange={(r) => {
            choose(r)
            changeTime(firstSlot(r, day))
          }}
        />
      )}
      <div className="ct-date-pair">
        <Select
          label="日期"
          value={day}
          options={dayOptions(s, localDay(s.now), job ? localDay(last) : 6).map((v) => ({
            ...v,
            disabled: !starts(v.id).some((t) => t > s.now && !stopAt(s, room, t)),
          }))}
          onChange={(d) => changeTime(firstSlot(room, d))}
        />
        <Select
          label="開始時間"
          value={from}
          options={[
            ...(from < 0 ? [{ id: -1, label: '無時段', disabled: true }] : []),
            ...starts(day).map((t) => ({ id: t, label: hour(t), disabled: t <= s.now || !!stopAt(s, room, t) })),
          ]}
          onChange={changeTime}
        />
      </div>
      <Choices
        value={length}
        options={[1, 2, 3].map((id) => ({ id, label: id + ' 小時', disabled: !!blockIssue(s, room, from, from + id) }))}
        label="停用多久？"
        onChange={(n) => {
          duration(n)
          set([])
        }}
      />
      {busy && (
        <p className="ct-warning">
          {staff[team]} 在該時段已派往{rooms[busy.room].name}，請換組或換時間。
        </p>
      )}
      {job && <ScheduleLimit c={c} room={room} />}
      {issue ? (
        <p className="ct-warning">{issue}</p>
      ) : (
        <>
          <div className="ct-line">
            <b>{slotLabel(from, to)}</b>
            <span>{clashes.length ? '影響 ' + clashes.length + ' 筆' : '沒有預約衝突'}</span>
          </div>
          {clashes.length > 0 && <p className="ct-muted">請逐筆選擇同場地、同點數的空檔或退回全額點數。</p>}
          {clashes.map((b) => {
            const opts = alternatives(s, b, from, to, answers)
            const decision = answers.find((v) => v.id === b.id)
            return (
              <Select
                key={b.id}
                label={homes[b.unit].key + ' · 原時段 ' + hour(b.at) + ' · ' + b.party + ' 人'}
                value={decision ? (decision.to ?? -1) : -2}
                onChange={(v) => respond(b.id, v)}
                options={[
                  { id: -2, label: '請選擇處理方式', disabled: true },
                  { id: -1, label: '取消並退回 ' + place.cost + ' 點' },
                  ...opts.map((id) => ({ id, label: '改至 ' + slotLabel(id) })),
                ]}
              />
            )
          })}
        </>
      )}
      <div className="ct-actions">
        <button
          className="ct-btn ct-dark"
          disabled={!ready}
          onClick={() =>
            commit(
              { type: 'block', room, from, to, resolutions: answers, job: job?.id, team: job ? team : undefined },
              '已套用全部預約調整',
              { sheet: job ? 'job' : 'stop', id: job?.id ?? (s.stops[0]?.id ?? 100) + 1, room, day },
            )
          }
        >
          {job ? '確認派工與停用' : '確認停用'}
          <ArrowRight size={17} />
        </button>
      </div>
    </>
  )
}

export function Closure({ s, stop, open, commit }: Controls & { stop: Stop }) {
  const ended = s.now >= stop.to || stop.released !== undefined
  return (
    <>
      <div className="ct-line">
        <b>{rooms[stop.room].name}</b>
        <span>{slotLabel(stop.from, stop.to)}</span>
      </div>
      <p className="ct-muted">
        {ended
          ? '本次停用已結束。'
          : stop.job
            ? '維修完工後會同步重新開放。'
            : '解除保養後，其他住戶可預約後續空檔。已調整的預約不會自動還原。'}
      </p>
      <div className="ct-actions">
        {stop.job ? (
          <button className="ct-btn ct-dark" onClick={() => open('job', stop.job)}>
            開啟維修單 {repairCode(stop.job)}
          </button>
        ) : (
          !ended && (
            <button
              className="ct-btn ct-dark"
              onClick={() => commit({ type: 'release', id: stop.id }, '公設已重新開放')}
            >
              解除保養停用
            </button>
          )
        )}
      </div>
    </>
  )
}
