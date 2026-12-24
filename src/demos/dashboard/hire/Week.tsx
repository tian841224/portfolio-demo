import { useState, useEffect, useRef } from 'react'
import { ArrowRight, X, Plus } from 'lucide-react'
import {
  available,
  canInvite,
  conflict,
  date,
  member,
  opening,
  profile,
  scheduled,
  slotDay,
  stageText,
  times,
  venues,
  week,
  when,
  type Meeting as Booking,
} from './hiring'
import { Meeting, Resume, ToApplicant, type Props } from './Elements'
export function Next(props: Props) {
  const { f, s, confirm, go } = props
  const p = profile(f.id)
  return (
    <section>
      {scheduled(f) ? (
        <>
          <Meeting f={f} />
          <div className="hs-actions">
            {f.stage === 'confirmed' ? (
              <button
                className="hs-primary"
                onClick={() =>
                  confirm(
                    '模擬面談完成',
                    <p>{p.name} 已確認出席。完成後兩位面試官可各自記錄本次觀察。</p>,
                    '開始面試評核',
                    { op: 'complete', id: f.id },
                    'people',
                  )
                }
              >
                模擬面談完成
              </button>
            ) : (
              <button className="hs-primary" onClick={() => go('portal', f.id)}>
                切換應徵者回覆 <ArrowRight size={16} />
              </button>
            )}
            <button
              className="hs-link"
              onClick={() =>
                confirm(
                  '取消面試邀請',
                  <p>將通知 {p.name} 並釋出原時段。之後仍可重新安排。</p>,
                  '確認取消邀約',
                  { op: 'cancel', id: f.id },
                )
              }
            >
              取消邀約
            </button>
          </div>
        </>
      ) : (
        <>
          {canInvite(f) && !available(s, p.job) && <p>職缺已額滿或有聘書待覆，無法新增邀約。</p>}
          <button className="hs-primary" onClick={() => go('people', f.id)}>
            {f.stage === 'inbox'
              ? '先完成主管初審'
              : f.stage === 'review'
                ? '前往面試評核'
                : '查看履歷與紀錄'}{' '}
            <ArrowRight size={16} />
          </button>
        </>
      )}
    </section>
  )
}
export default function Week(props: Props) {
  const { s, f, job, go, confirm } = props
  const p = profile(f.id)
  const [peer, setPeer] = useState(f.meeting?.peer ?? 'yu')
  const [venue, setVenue] = useState(f.meeting?.venue ?? venues[0])
  const [slot, pick] = useState<number>()
  const choice = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (slot !== undefined) choice.current?.scrollIntoView?.({ block: 'nearest' })
  }, [slot])
  const can = canInvite(f) && available(s, job) > 0
  const little = member(opening(job).owner)
  const meeting: Booking = { peer, venue, slot: slot ?? -1 }
  const busy = slot === undefined ? undefined : conflict(s, f.id, meeting)
  const schedule = Array.from({ length: 25 }, (_, i) => conflict(s, f.id, { peer, venue, slot: i }))
  const days = week.map((_, i) => i)
  const invite = () =>
    confirm(
      '核對面試邀請',
      <>
        <p>
          {p.name}　·　{opening(job).title}
        </p>
        <p>
          {when(meeting.slot)}　·　60 分鐘
          <br />
          {venue}　·　{little.name}、{member(peer).name}
        </p>
        <p>邀請會顯示在應徵者端，等待回覆期間先保留時段。</p>
      </>,
      '送出邀請',
      { op: 'invite', id: f.id, meeting },
      'week',
    )
  return (
    <main className="hs-planning">
      <section className="hs-sheet">
        <div className="hs-section-top">
          <div>
            <small>2026　／　12.07 — 12.11</small>
            <h1>面試週曆</h1>
          </div>
          <p>
            每場 60 分鐘
            <br />
            預留 30 分鐘
          </p>
        </div>
        {!can && <Next {...props} />}
        <div className="hs-params">
          <div>
            <small>用人主管</small>
            <b>{little.name}</b>
          </div>
          <label>
            共同面試官
            <select
              value={peer}
              onChange={(e) => {
                setPeer(e.target.value)
                pick(undefined)
              }}
            >
              {['yu', 'ts'].map((id) => (
                <option key={id} value={id}>
                  {member(id).name}　{member(id).title}
                </option>
              ))}
            </select>
          </label>
          <label>
            面試方式
            <select
              value={venue}
              onChange={(e) => {
                setVenue(e.target.value)
                pick(undefined)
              }}
            >
              {venues.map((v) => (
                <option key={v}>{v}</option>
              ))}
            </select>
          </label>
        </div>
        <div className="hs-calendar">
          <div className="hs-axis">
            <small>台北</small>
            {times.map((t) => (
              <span key={t}>{t}</span>
            ))}
          </div>
          {days.map((day) => (
            <div key={day} className={day === f.preference ? 'preferred' : ''}>
              <header>
                <span>週{week[day]}</span>
                <strong>{String(day + 7).padStart(2, '0')}</strong>
                {day === f.preference && <small>希望日</small>}
              </header>
              {times.map((_, i) => {
                const k = day * 5 + i,
                  b = schedule[k]
                const title = b ? b.name : can ? '可約' : '空檔'
                return (
                  <button
                    key={k}
                    className={b?.id ? 'reserved' : b ? 'blocked' : 'free'}
                    aria-label={date(day) + ' ' + times[i] + ' ' + title}
                    aria-pressed={slot === k}
                    title={b?.detail ?? '共同空檔'}
                    onClick={() => pick(k)}
                  >
                    {b ? (
                      b.name
                    ) : (
                      <>
                        {can && <Plus size={14} />}
                        <span>{title}</span>
                      </>
                    )}
                  </button>
                )
              })}
            </div>
          ))}
        </div>
        <div className="hs-key">
          <span>共同空檔</span>
          <span>已有面試</span>
          <span>無法安排</span>
        </div>
        {slot !== undefined && (
          <div className="hs-choice" ref={choice} role="status">
            <div>
              <b>{when(slot)}</b>
              <p>
                {busy
                  ? busy.detail
                  : can
                    ? p.name + '　·　' + venue
                    : '目前為共同空檔。此人選並非待邀約狀態。'}
              </p>
            </div>
            {busy?.id && busy.id !== f.id ? (
              <button className="hs-link" onClick={() => go('week', busy.id)}>
                查看邀約
              </button>
            ) : !busy && can ? (
              <button className="hs-primary" onClick={invite}>
                核對邀請 <ArrowRight size={15} />
              </button>
            ) : (
              <button className="hs-link" aria-label="關閉時段" onClick={() => pick(undefined)}>
                <X size={17} />
              </button>
            )}
          </div>
        )}
        {can && slot === undefined && (
          <p className="hs-tip">
            選擇「可約」時段，替 {p.name} 安排面試。
            {f.preference !== undefined && ' 希望改至 ' + date(f.preference) + '。'}
          </p>
        )}
      </section>
      <aside className="hs-dossier">
        <div className="hs-section-top">
          <h3>候選人</h3>
          <strong>{stageText[f.stage]}</strong>
        </div>
        <Resume id={p.id} brief />
        <button className="hs-link" onClick={() => go('people', f.id)}>
          讀取完整履歷 <ArrowRight size={15} />
        </button>
        <ToApplicant {...props} />
      </aside>
    </main>
  )
}
