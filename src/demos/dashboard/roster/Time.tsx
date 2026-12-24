import { useState } from 'react'
import { AlarmClock, ArrowRight, Check, ChevronRight, Download, Timer } from 'lucide-react'
import { personalLock } from './actions'
import {
  attendance,
  download,
  duty,
  lineHours,
  printEntry,
  punchIssue,
  report,
  showTime,
  summary,
  type Line,
} from './attendance'
import {
  absences,
  clock,
  date,
  dayLabel,
  dayOff,
  duration,
  halfOf,
  hours,
  members,
  nameOf,
  periods,
  planned,
  requestId,
  reserved,
  roleOf,
  slotLabel,
  staffCode,
  timeSpan,
  today,
  weekDays,
  weekOf,
} from './model'
import { DayStrip } from './Plan'
import { parseTime } from './Requests'
import { Face, Role, WeekPick, Worker, type Controls } from './shared'

export function Dial({ now }: { now: number }) {
  return (
    <svg className="rota-dial" aria-hidden viewBox="0 0 200 200" fill="none">
      <circle cx="100" cy="100" r="98" fill="var(--dial-outer)" />
      <circle cx="100" cy="100" r="83.5" fill="var(--dial-inner)" />
      {Array.from({ length: 60 }, (_, i) => (
        <path
          key={i}
          d={i % 15 === 0 ? 'M100 26v15' : i % 5 === 0 ? 'M100 26v9' : 'M100 26v4'}
          strokeWidth={i % 15 === 0 ? 4 : i % 5 === 0 ? 2.5 : 1.4}
          stroke="currentColor"
          opacity={i % 5 ? 0.54 : 1}
          transform={'rotate(' + i * 6 + ' 100 100)'}
        />
      ))}
      <g strokeLinecap="round" stroke="currentColor">
        <path
          className="rota-hand"
          strokeWidth="8"
          d="M100 105V56"
          style={{ transform: 'rotate(' + now * 0.5 + 'deg)' }}
        />
        <path
          className="rota-hand"
          strokeWidth="5.5"
          d="M100 108V38"
          style={{ transform: 'rotate(' + (now % 60) * 6 + 'deg)' }}
        />
        <path strokeWidth="3" stroke="var(--dial-pin)" d="M100 118V30" transform="rotate(130 100 100)" />
      </g>
      <circle cx="100" cy="100" r="6" fill="var(--dial-pin)" />
    </svg>
  )
}

export function SetClock({ s, commit }: Controls) {
  const [to, setTo] = useState(clock(Math.min(1140, Math.ceil((s.now + 1) / 60) * 60)))
  const next = parseTime(to)
  return (
    <>
      <div className="rota-test-clock">
        <Dial now={s.now} />
        <div>
          <small>今日 · {dayLabel(today)}</small>
          <b>{clock(s.now)}</b>
        </div>
      </div>
      <p className="rota-hint">向前調整全店時間，方便試打上下班卡。當天最晚 19:00。重設展示可回到早上。</p>
      {s.now < 1140 && (
        <>
          <div className="rota-quick">
            {[720, 780, 1020, 1035, 1140]
              .filter((t) => t > s.now)
              .map((t) => (
                <button key={t} className="rota-btn" aria-pressed={t === next} onClick={() => setTo(clock(t))}>
                  {clock(t)}
                </button>
              ))}
          </div>
          <label className="rota-input">
            自訂時間
            <input type="time" min={clock(s.now + 1)} max="19:00" value={to} onChange={(e) => setTo(e.target.value)} />
          </label>
          {(!next || next <= s.now || next > 1140) && <p className="rota-error">請選現在之後、19:00 以前的時間。</p>}
          <div className="rota-actions">
            <button
              className="rota-btn rota-primary"
              disabled={!next || next <= s.now || next > 1140}
              onClick={() => commit({ type: 'clock', to: next! }, '全店時間已前進至 ' + to)}
            >
              前進至 {to}
              <ArrowRight size={17} />
            </button>
          </div>
        </>
      )}
    </>
  )
}

function Timeline({ a, c }: { a: Line; c: Controls }) {
  const left = (t: number) => ((t - 420) / 720) * 100 + '%'
  return (
    <div className="rota-timeline" aria-hidden>
      <div>
        <i className="rota-break" style={{ left: left(720), width: 100 / 12 + '%' }} />
        {a.slots.map((i) => (
          <span data-job={roleOf(i)} key={i} style={{ left: left(hours[halfOf(i)][0]), width: 100 / 3 + '%' }} />
        ))}
        <b style={{ left: left(c.s.now) }} />
      </div>
      {[480, 720, 780, 1020].map((t) => (
        <span key={t} style={{ left: left(t) }}>
          {t / 60}
        </span>
      ))}
    </div>
  )
}
export function Today(c: Controls) {
  const { s, person, go, show, commit } = c
  const a = attendance(s, person, today)
  const field = a.entry.start === undefined ? 'start' : 'end'
  const issue = punchIssue(s, person, field)
  const progress = field === 'start' ? '上班打卡' : '下班打卡'
  const alert = summary(s, person, 0).lines.filter((v) => v.missing && !v.pending)
  const invites = s.requests.filter((r) => r.to === person && r.status === '等同事回覆')
  const next = summary(s, person, 0)
    .lines.concat(summary(s, person, 1).lines)
    .find((v) => v.d > today && v.slots.length)
  return (
    <div className="rota-today">
      <section className="rota-clock-card">
        <header>
          <h1>
            {dayLabel(today)}
            <span>海棠麵包工房</span>
          </h1>
          <button onClick={() => show('clock')}>
            <Timer size={17} />
            模擬時間
          </button>
        </header>
        <div className="rota-clock-body">
          <Dial now={s.now} />
          <div>
            <p>
              {duty(a) || '今日休息'}
              {a.slots.length > 0 && <small>{a.status}</small>}
            </p>
            <b key={s.now}>{clock(s.now)}</b>
          </div>
        </div>
        {a.slots.length > 0 && (
          <>
            <Timeline a={a} c={c} />
            <p className="rota-planned">
              排班 {lineHours(a)}
              {a.slots.length > 1 ? ' · 午休 1 小時' : ''}
            </p>
          </>
        )}
        <div className="rota-stamps">
          {(['start', 'end'] as const).map((k, i) => (
            <div key={k}>
              <span>{i ? '下班' : '上班'}</span>
              <b key={a.entry[k]} data-set={a.entry[k] !== undefined}>
                {showTime(a.entry[k])}
              </b>
            </div>
          ))}
          <div>
            <span>{a.complete ? '已扣休息' : a.entry.start === undefined ? '排班' : '遲到'}</span>
            <b>
              {a.complete
                ? a.rest + ' 分'
                : a.entry.start === undefined
                  ? a.slots.length * 4 + ' 小時'
                  : a.late + ' 分'}
            </b>
          </div>
        </div>
        {a.complete ? (
          <p className="rota-done">
            <Check size={19} />
            今日出勤 {duration(a.minutes)}
          </p>
        ) : !a.slots.length ? (
          <button className="rota-time-btn" onClick={() => go('personal')}>
            我的班表
            <ArrowRight size={19} />
          </button>
        ) : a.missing ? (
          <button
            className="rota-time-btn"
            onClick={() => (a.pending ? show('request', a.change!.id) : show('amend', today))}
          >
            {a.pending ? '查看補登申請' : '申請補登'}
          </button>
        ) : issue ? (
          <button className="rota-time-btn" onClick={() => show('clock')}>
            {issue}
            <ArrowRight size={17} />
          </button>
        ) : (
          <button
            className="rota-time-btn"
            onClick={() =>
              commit({ type: 'punch', person, field }, clock(s.now) + ' ' + nameOf(person) + ' ' + progress + '成功')
            }
          >
            <AlarmClock size={21} />
            {progress}
          </button>
        )}
      </section>
      <div className="rota-today-list">
        <h2>工作提醒</h2>
        {invites.map((r) => (
          <button key={r.id} onClick={() => show('request', r.id)}>
            <Face p={r.person} />
            <span>
              <b>{nameOf(r.person)} 邀你代班</b>
              <small>{slotLabel(r.slots[0])}</small>
            </span>
            <ChevronRight size={18} />
          </button>
        ))}
        {alert.map((line) => (
          <button key={line.d} onClick={() => show('amend', line.d)}>
            <span className="rota-bell">
              <Timer size={21} />
            </span>
            <span>
              <b>{date(line.d)} 缺卡 · 申請補登</b>
              <small>{printEntry(line.entry)}</small>
            </span>
            <ChevronRight size={18} />
          </button>
        ))}
        {next && (
          <button onClick={() => go('personal', { day: next.d, week: weekOf(next.d) })}>
            <span className="rota-tile">{7 + next.d}</span>
            <span>
              <b>下一班 · {dayLabel(next.d)}</b>
              <small>
                {duty(next)} {lineHours(next)}
              </small>
            </span>
            <ChevronRight size={18} />
          </button>
        )}
        {!next && !invites.length && !alert.length && <p className="rota-empty">所有通知已處理。</p>}
        <button className="rota-jump" onClick={() => go('personal')}>
          這週班表 · {planned(s.live, person, 0)} 小時
          <ArrowRight size={16} />
        </button>
      </div>
    </div>
  )
}

export function Personal(c: Controls) {
  const { s, person, week, show, go } = c
  const balance = dayOff(s, person)
  return (
    <div className="rota-personal">
      <div className="rota-heading">
        <h1>我的班表</h1>
        <WeekPick {...c} />
      </div>
      <div className="rota-overview">
        <span>公告第 {s.versions[week]} 版</span>
        <span>
          <b>{planned(s.live, person, week)}</b> 小時
        </span>
        <span>
          特休可用 <b>{balance.available}</b> 小時{balance.pending ? ' · 待審 ' + balance.pending + ' 小時' : ''}
        </span>
      </div>
      {weekDays(week).map((d) => {
        const a = attendance(s, person, d),
          leave = absences(s, person, d)
        return (
          <section key={d} data-today={d === today} className="rota-person-day">
            <h2>
              {dayLabel(d)}
              {d === today ? <small>今天</small> : null}
            </h2>
            <div>
              {!a.slots.length && !leave.length && <p className="rota-quiet">休息</p>}
              {a.slots.map((i) => {
                const r = reserved(s, i)
                return (
                  <div className="rota-my-shift" key={i}>
                    <span>
                      <Role role={roleOf(i)} />
                      <b>{timeSpan(i)}</b>
                    </span>
                    {d > today &&
                      (r ? (
                        <button onClick={() => show('request', r.id)}>
                          {r.kind} · {r.status}
                          <ChevronRight size={16} />
                        </button>
                      ) : personalLock(s, i, person) ? (
                        <small>排班調整中</small>
                      ) : (
                        <div>
                          <button onClick={() => show('leave', i)}>請假</button>
                          <button onClick={() => show('offer', i)}>找代班</button>
                        </div>
                      ))}
                  </div>
                )
              })}
              {leave.map((i) => (
                <p key={i} className="rota-quiet">
                  {periods[halfOf(i)]}特休 · 已核准
                </p>
              ))}
              {d <= today && a.slots.length > 0 && (
                <div className="rota-my-note">
                  <span>
                    {a.status} · {printEntry(a.entry)}
                  </span>
                  {a.change ? (
                    <button onClick={() => show('request', a.change!.id)}>
                      {requestId(a.change)}
                      <ChevronRight size={14} />
                    </button>
                  ) : a.missing ? (
                    <button onClick={() => show('amend', d)}>申請補登</button>
                  ) : d === today ? (
                    <button onClick={() => go('today')}>今日打卡</button>
                  ) : null}
                </div>
              )}
            </div>
          </section>
        )
      })}
    </div>
  )
}

export function Log(c: Controls) {
  const { s, day, show, go } = c
  const rows = members.map((p) => attendance(s, p, day)).filter((a) => a.slots.length || a.absent)
  const missing = rows.filter((v) => v.missing)
  return (
    <div className="rota-log">
      <div className="rota-heading">
        <h1>出勤紀錄</h1>
        <button onClick={() => show('clock')} className="rota-btn">
          <Timer size={16} />
          模擬時間
        </button>
      </div>
      <DayStrip {...c} />
      <div className="rota-overview">
        <span>{dayLabel(day)}</span>
        <span>排班 {rows.filter((a) => a.slots.length).length} 人</span>
        <span>已打上班卡 {rows.filter((a) => a.entry.start !== undefined).length} 人</span>
        <span>缺卡 {missing.length} 人</span>
      </div>
      <div className="rota-lines">
        {rows.map((a) => (
          <section key={a.p}>
            <Worker p={a.p} detail={duty(a) || '特休'} />
            <span>
              <small>班次</small>
              <b>{lineHours(a)}</b>
            </span>
            <span>
              <small>打卡</small>
              <b>{printEntry(a.entry)}</b>
            </span>
            <span>
              <small>已計工時</small>
              <b>{a.complete ? duration(a.minutes) : '—'}</b>
            </span>
            <span className="rota-status" data-priority={a.missing || a.late > 0}>
              {a.status}
              {a.late ? (a.status === '遲到' ? ' ' : ' · 遲到 ') + a.late + ' 分' : ''}
            </span>
            {a.change ? (
              <button className="rota-btn" onClick={() => show('request', a.change!.id)}>
                {requestId(a.change)} 補登
                <ChevronRight size={14} />
              </button>
            ) : a.missing ? (
              <button
                className="rota-btn"
                onClick={() => go('personal', { person: a.p, week: 0, panel: 'amend', id: day })}
              >
                切換員工補登
              </button>
            ) : (
              <button className="rota-btn" onClick={() => show('history', a.p)}>
                出勤明細
                <ChevronRight size={14} />
              </button>
            )}
          </section>
        ))}
      </div>
    </div>
  )
}

export function Report(c: Controls) {
  const { s, week, show } = c
  const r = report(s, week)
  return (
    <div className="rota-report">
      <div className="rota-heading">
        <div>
          <h1>工時報表</h1>
          <WeekPick {...c} />
        </div>
        <button className="rota-btn rota-primary" onClick={() => download(s, week)}>
          <Download size={16} />
          下載本週 CSV
        </button>
      </div>
      <div className="rota-rollup">
        <div>
          <small>公告排班</small>
          <b>{r.scheduled} 小時</b>
        </div>
        <div>
          <small>已計工時</small>
          <b>{duration(r.minutes)}</b>
        </div>
        <div>
          <small>未完成打卡</small>
          <b>{r.incomplete} 筆缺卡</b>
        </div>
        <div>
          <small>核准特休</small>
          <b>{r.absent} 小時</b>
        </div>
      </div>
      <p className="rota-hint">僅計入完整上下班紀錄，已扣除午休。點姓名可逐日核對。</p>
      <div className="rota-report-lines">
        {r.rows.map((a) => (
          <button key={a.p} onClick={() => show('history', a.p)}>
            <Worker p={a.p} detail={staffCode(a.p)} />
            <span>
              排班 <b>{a.scheduled} 小時</b>
            </span>
            <span>
              已計 <b>{duration(a.minutes)}</b>
            </span>
            <span>
              缺卡 <b>{a.incomplete} 筆</b>
            </span>
            <span>
              遲到 <b>{a.late} 分</b>
            </span>
            <span>
              超時 <b>{a.extra} 分</b>
            </span>
            <span>
              特休 <b>{a.absent} 小時</b>
            </span>
            <ChevronRight size={17} />
          </button>
        ))}
      </div>
    </div>
  )
}

export function History({ id, s, week, show }: Controls) {
  const a = summary(s, id, week)
  return (
    <>
      <div className="rota-ticket">
        <Worker p={id} detail={staffCode(id)} />
        <b>已計 {duration(a.minutes)}</b>
      </div>
      <div className="rota-records">
        {a.lines.map((line) => (
          <section key={line.d}>
            <h3>
              {dayLabel(line.d)}
              <span>{line.status}</span>
            </h3>
            {!!line.slots.length && (
              <>
                <p>
                  排班 {lineHours(line)} · {duty(line)}
                </p>
                {line.d <= today && (
                  <p>
                    打卡 {printEntry(line.entry)}
                    {line.late ? ' · 遲到 ' + line.late + ' 分' : ''}
                  </p>
                )}
                {line.complete && (
                  <p>
                    扣 {line.rest} 分 · 出勤 {duration(line.minutes)} · 超時 {line.extra} 分
                  </p>
                )}
                {line.change && (
                  <button className="rota-jump" onClick={() => show('request', line.change!.id)}>
                    {requestId(line.change)} 補登依據
                    <ChevronRight size={15} />
                  </button>
                )}
              </>
            )}
            {!!line.absent && <p>特休 {line.absent} 小時</p>}
          </section>
        ))}
      </div>
    </>
  )
}
