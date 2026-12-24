import { ArrowLeft, ArrowRight, Check, ChevronRight, Clock3, Monitor, Sun, Sunrise } from 'lucide-react'
import { useState } from 'react'
import type { Props } from './Clinic'
import {
  active,
  ahead,
  attendance,
  conflict,
  date,
  days,
  doctors,
  eligible,
  family,
  halves,
  number,
  orderedVisits,
  slotChoice,
  sessions,
  statusNames,
  ticket,
  valid,
  type Session,
  type Visit,
} from './clinic'
import photo from './consultation.webp'
import { SessionInfo } from './Queue'

export function Profile({ doc }: { doc: (typeof doctors)[number] }) {
  return (
    <div className="hq-profile">
      <img src={doc.portrait} alt="" />
      <div>
        <strong>
          {doc.name} <small>醫師</small>
        </strong>
        <span>
          {doc.dept}　｜　{doc.room} 診
        </span>
      </div>
    </div>
  )
}
function Blocked({ go }: { go: Props['go'] }) {
  return (
    <section className="hq-body">
      <h1>這筆掛號已無法改期</h1>
      <button className="hq-main" onClick={() => go('visits')}>
        回到我的掛號
        <ArrowRight size={17} />
      </button>
    </section>
  )
}
function Upcoming({ state, go, v }: { state: Props['state']; go: Props['go']; v: Visit }) {
  const s = sessions[v.slot],
    count = ahead(state, v)
  const person = family[v.person!]
  const live = v.status !== 'booked'
  return (
    <div className="hq-upcoming">
      <div>
        <span>網路掛號　／　{live ? '看診進度' : '下一次看診'}</span>
        <h1>
          {person.role}　{date(s.day)} {s.time.name}
        </h1>
        <p>
          {s.doc.name}醫師　·　{s.doc.dept}　·　{s.doc.room} 診
        </p>
        <strong>
          {number(v.num)} 號　{statusNames[v.status]}
          {count !== null ? '　前方 ' + count + ' 人' : ''}
        </strong>
      </div>
      <div>
        <button className="hq-main" onClick={() => go('pass', { id: v.id })}>
          查看掛號單 <ChevronRight size={17} />
        </button>
        <button className="hq-link" onClick={() => go('board', { slot: s.id })}>
          該診進度 <ChevronRight size={17} />
        </button>
      </div>
    </div>
  )
}

export function Calendar({
  state,
  go,
  day,
  doctor,
  prior,
  person,
  nextVisit,
}: Props & { day: number; doctor: number; prior?: number; person?: number; nextVisit?: Visit }) {
  const original = prior !== undefined ? ticket(state, prior) : undefined
  if (prior !== undefined && (!original || original.status !== 'booked' || original.person === null))
    return <Blocked go={go} />
  const doctorMode = valid(doctor, doctors.length)
  const selectedDay = valid(day, days.length) ? day : 0
  const choose = (d: number, doc?: number) =>
    go('calendar', { day: d, doctor: doc, id: prior, person }, true)
  const doc = doctors[doctorMode ? doctor : 0]
  const available = (s: Session) => !slotChoice(state, s, person, original).reason
  const first = sessions.find((s) => s.doc === doc && available(s))
  const rows = doctorMode ? days.map((_, i) => i) : doctors.map((_, i) => i)
  const next = sessions.find((s) => s.day > selectedDay && available(s))
  return (
    <>
      {!original && nextVisit ? (
        <Upcoming state={state} go={go} v={nextVisit} />
      ) : !original ? (
        <div className="hq-banner">
          <div>
            <span>HEQING　／　家庭照護</span>
            <h1>網路掛號</h1>
            <p>選擇日期或醫師，為自己與家人預約。</p>
            <button onClick={() => go('board', { slot: 0 })}>
              <i />
              今日看診進度
              <ChevronRight size={17} />
            </button>
          </div>
          <img src={photo} alt="醫師在診間傾聽來診者的說明" />
        </div>
      ) : (
        <div className="hq-change">
          <button onClick={() => go('pass', { id: prior })}>
            <ArrowLeft size={16} />
            原掛號
          </button>
          <h1>為{family[original.person!].name}改期</h1>
          <p>
            {date(sessions[original.slot].day)} {sessions[original.slot].time.name}　
            {sessions[original.slot].doc.name}醫師　／　新時段確認前，會保留原掛號。
          </p>
        </div>
      )}
      <section className="hq-calendar">
        <div className="hq-switch">
          <button aria-pressed={!doctorMode} onClick={() => choose(selectedDay)}>
            依日期
          </button>
          <button
            aria-pressed={doctorMode}
            onClick={() => choose(selectedDay, doctorMode ? doctor : 0)}
          >
            找醫師
          </button>
          <span>
            2026 年 9 月<small>模擬時程</small>
          </span>
        </div>
        {!original && (
          <div className="hq-for" role="group" aria-label="選擇就診人">
            <span>就診人</span>
            {['不限', '本人', '女兒（兒童）', '父親'].map((name, i) => (
              <button
                key={name}
                aria-pressed={(person ?? -1) === i - 1}
                onClick={() =>
                  go(
                    'calendar',
                    {
                      doctor: doctorMode ? doctor : undefined,
                      day: selectedDay,
                      person: i === 0 ? undefined : i - 1,
                    },
                    true,
                  )
                }
              >
                {name}
              </button>
            ))}
          </div>
        )}
        {!doctorMode ? (
          <div className="hq-dates">
            {days.map((label, i) => (
              <button
                key={i}
                aria-pressed={i === selectedDay}
                aria-label={(i ? '週' + label : '今天') + ' ' + (14 + i) + ' 日'}
                onClick={() => choose(i)}
              >
                <span>{i ? '週' + label : '今天'}</span>
                <b>{14 + i}</b>
              </button>
            ))}
          </div>
        ) : (
          <>
            <div className="hq-doctors">
              {doctors.map((d, i) => (
                <button key={i} aria-pressed={doctor === i} onClick={() => choose(selectedDay, i)}>
                  <Profile doc={d} />
                </button>
              ))}
            </div>
            <p>
              {first
                ? '最近可約　' + date(first.day) + ' ' + first.time.name
                : '本週沒有此身分可約的時段'}
            </p>
          </>
        )}
        <div className="hq-row hq-row-head">
          <span>{doctorMode ? '看診日期' : '科別與醫師'}</span>
          {halves.map(({ name, hours }, i) => (
            <div key={i}>
              {i ? <Sun size={20} /> : <Sunrise size={20} />}
              {name}
              <small>{hours}</small>
            </div>
          ))}
        </div>
        <div key={doctorMode ? 'd' + doctor : selectedDay} className="hq-slots">
          {rows.map((i) => (
            <div className="hq-row" key={i}>
              {doctorMode ? (
                <b>{date(i)}</b>
              ) : (
                <button className="hq-doctor" onClick={() => choose(selectedDay, i)}>
                  <Profile doc={doctors[i]} />
                  <ChevronRight size={18} />
                </button>
              )}
              {halves.map((time, k) => {
                const s =
                  sessions[(doctorMode ? i : selectedDay) * 6 + (doctorMode ? doctor : i) * 2 + k]
                const q = attendance(state, s.id)
                const { reason } = slotChoice(state, s, person, original)
                return (
                  <button
                    key={k}
                    className="hq-time"
                    aria-label={
                      date(s.day) +
                      ' ' +
                      s.doc.name +
                      ' ' +
                      time.name +
                      ' ' +
                      time.hours +
                      ' ' +
                      (reason || '剩 ' + q.remaining + ' 名 掛號')
                    }
                    disabled={!!reason}
                    onClick={() => go('register', { slot: s.id, id: prior, person })}
                  >
                    <span>
                      {time.name}
                      <small>{time.hours}</small>
                    </span>
                    {reason ? (
                      <strong>{reason}</strong>
                    ) : (
                      <>
                        <b>剩 {q.remaining} 名</b>
                        <span>
                          掛號
                          <ArrowRight size={16} />
                        </span>
                      </>
                    )}
                  </button>
                )
              })}
            </div>
          ))}
        </div>
        <div className="hq-next">
          <p>開診後網路掛號截止。現場加號須由櫃檯處理。</p>
          {next && !doctorMode && (
            <button onClick={() => choose(next.day)}>
              下一個可約日　9/{14 + next.day}
              <ArrowRight size={16} />
            </button>
          )}
          {selectedDay === 6 && !doctorMode && <button onClick={() => choose(0)}>回到今天</button>}
        </div>
      </section>
    </>
  )
}
export function Register({
  state,
  go,
  apply,
  s,
  prior,
  selected,
}: Props & { s: Session; prior?: number; selected?: number }) {
  const original = prior !== undefined ? ticket(state, prior) : undefined
  const [person, setPerson] = useState(
    original?.person ?? selected ?? slotChoice(state, s).person ?? (s.doctor === 1 ? 1 : 0),
  )
  const [kind, setKind] = useState<'初診' | '複診'>(original?.kind === '複診' ? '複診' : '初診')
  if (prior !== undefined && (!original || original.status !== 'booked' || original.person === null))
    return <Blocked go={go} />
  const action = { type: 'book', person, kind, slot: s.id, prior } as const
  const message = conflict(state, action)
  function book() {
    const id = apply(action)
    if (id) go('pass', { id }, true)
  }
  return (
    <section className="hq-body">
      <button
        className="hq-back"
        onClick={() => go('calendar', { day: s.day, id: prior, person: selected })}
      >
        <ArrowLeft size={16} />
        換個時段
      </button>
      <h1>{original ? '確認改期' : '核對掛號'}</h1>
      <div className="hq-columns">
        <div>
          <h2>就診人</h2>
          <p>使用範例身分體驗掛號，不用提供真實資料。</p>
          <div className="hq-family">
            {family.map((p, i) => (
              <button
                key={i}
                aria-pressed={person === i}
                disabled={!!original || !eligible(s, i)}
                onClick={() => setPerson(i)}
              >
                <strong>{p.name}</strong>
                {p.role}
                {person === i && <Check size={17} />}
              </button>
            ))}
          </div>
          {s.doctor === 1 && <p>兒科可為兒童掛號。</p>}
          <h2>就診類型</h2>
          <div className="hq-types">
            {(['初診', '複診'] as const).map((k) => (
              <button
                key={k}
                aria-pressed={kind === k}
                disabled={!!original}
                onClick={() => setKind(k)}
              >
                {k}
                {kind === k && <Check size={16} />}
              </button>
            ))}
          </div>
          <p>
            {kind === '初診'
              ? '首次來診，請預留時間在櫃檯完成初診登記。'
              : '再次來診，請在候診前先到櫃檯報到。'}
          </p>
        </div>
        <aside>
          {original && (
            <p>
              原掛號　{date(sessions[original.slot].day)} {sessions[original.slot].time.name}{' '}
              {sessions[original.slot].doc.name}
            </p>
          )}
          <SessionInfo s={s} />
          <Profile doc={s.doc} />
          {message ? (
            <>
              <p role="alert">{message}</p>
              <button className="hq-main" onClick={() => go('visits')}>
                查看我的掛號
              </button>
            </>
          ) : (
            <button className="hq-main" onClick={book}>
              {original ? '確認改期' : '確認掛號'}
              <ArrowRight size={18} />
            </button>
          )}
          <small>僅供體驗，不會建立實際預約。</small>
        </aside>
      </div>
    </section>
  )
}

export function Visits({ state, go, selected }: Props & { selected?: number }) {
  const items = orderedVisits(state, selected)
  return (
    <section className="hq-body">
      <h1>我的掛號</h1>
      <div className="hq-filter">
        {['全家', ...family.map((f) => f.name)].map((p, i) => (
          <button
            key={i}
            aria-pressed={(selected ?? -1) === i - 1}
            onClick={() => go('visits', { person: i ? i - 1 : undefined }, true)}
          >
            {p}
          </button>
        ))}
      </div>
      {!items.length && <p>尚無掛號紀錄。先選擇日期或醫師，替自己或家人掛號。</p>}
      <div>
        {items.map((v) => {
          const s = sessions[v.slot]
          return (
            <button className="hq-visit" key={v.id} onClick={() => go('pass', { id: v.id })}>
              <span>
                <strong>{family[v.person!].name}</strong>
                <small>{v.kind}</small>
              </span>
              <b>
                {date(s.day)} {s.time.name}
              </b>
              <span>
                {s.doc.dept}　{s.doc.name}
              </span>
              <b>{number(v.num)} 號</b>
              <span data-active={active(v)}>{statusNames[v.status]}</span>
              <ChevronRight size={18} />
            </button>
          )
        })}
      </div>
      <button className="hq-link" onClick={() => go('calendar')}>
        網路掛號
        <ArrowRight size={17} />
      </button>
    </section>
  )
}
export function Pass({ state, go, visit: v, apply }: Props & { visit: Visit }) {
  const [cancel, ask] = useState(false)
  const s = sessions[v.slot],
    q = attendance(state, v.slot)
  const aheadCount = ahead(state, v)
  const title =
    v.status === 'booked' ? (v.history.length ? '改期成功' : '掛號成功') : statusNames[v.status]
  const notes = {
    booked: q.open
      ? '此診已開診，請持掛號單至櫃檯報到。'
      : '開診後到櫃檯報到。可在櫃檯模擬此診次開診。',
    waiting: '前面還有 ' + aheadCount + ' 人，請留意診間叫號。',
    called: '已叫到你的號碼，請到 ' + s.doc.room + ' 診。',
    inside: '已進入診間，本次掛號無法再變更。',
    done: '本次看診已結束。',
    passed: '請至櫃檯重新報到，保留原號並排在候診隊伍最後。',
    cancelled: '原來的時段已釋出，這張掛號單不再有效。',
  }
  return (
    <section className="hq-body">
      <button className="hq-back" onClick={() => go('visits')}>
        <ArrowLeft size={16} />
        我的掛號
      </button>
      <h1 aria-live="polite">{title}</h1>
      <div className="hq-columns">
        <div className="hq-ticket" data-active={active(v)}>
          <div>
            <strong>掛號單</strong>
            <span>
              {family[v.person!].name}　／　{v.kind}
            </span>
          </div>
          <div>
            <SessionInfo s={s} />
            <b>
              {number(v.num)}
              <small>號</small>
            </b>
          </div>
          <Profile doc={s.doc} />
        </div>
        <div>
          <h2>
            <Clock3 size={19} /> {statusNames[v.status]}
          </h2>
          <p>{notes[v.status]}</p>
          {active(v) ? (
            <>
              <button className="hq-main" onClick={() => go('desk', { slot: s.id, id: v.id })}>
                <Monitor size={17} />
                {v.status === 'booked' || v.status === 'passed' ? '到櫃檯報到' : '進入櫃檯作業'}
                <ArrowRight size={17} />
              </button>
              <button className="hq-link" onClick={() => go('board', { slot: s.id })}>
                看候診進度
                <ChevronRight size={16} />
              </button>
            </>
          ) : (
            <button className="hq-main" onClick={() => go('calendar')}>
              重新掛號
              <ArrowRight size={16} />
            </button>
          )}
          {v.status === 'booked' &&
            (cancel ? (
              <div className="hq-actions">
                <p>確定取消這筆掛號？原號碼不會保留。</p>
                <button onClick={() => ask(false)}>保留掛號</button>
                <button
                  onClick={() => {
                    apply({ type: 'cancel', id: v.id })
                    ask(false)
                    if (window.scrollY > 0) window.scrollTo({ top: 0 })
                  }}
                >
                  確認取消
                </button>
              </div>
            ) : (
              <div className="hq-actions">
                <button onClick={() => go('calendar', { day: s.day, id: v.id })}>改期</button>
                <button onClick={() => ask(true)}>取消掛號</button>
              </div>
            ))}
        </div>
      </div>
      <details className="hq-log">
        <summary>掛號歷程　{v.history.length + 1} 筆</summary>
        {[...v.history, v].map((step, i) => {
          const prev = sessions[step.slot]
          return (
            <p key={i}>
              {i + 1}．{date(prev.day)} {prev.time.name}　{prev.doc.name}　{number(step.num)} 號　
              {statusNames[step.status]}
            </p>
          )
        })}
      </details>
    </section>
  )
}
