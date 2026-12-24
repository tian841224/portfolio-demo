import { useState } from 'react'
import { ArrowRight, CalendarClock, Check, ChevronRight, Route } from 'lucide-react'
import { Back, month, Photo } from './Property'
import {
  byId,
  clock,
  dayChoices,
  problem,
  schedule,
  slotLabel,
  stamp,
  upcoming,
  booked,
  type Catalog,
  type Meeting,
  type Slot,
} from './rental'
import { transfer, journey, stops, type Home } from './routes'

function TravelNote({ c, h, start }: { c: Catalog; h: Home; start?: number }) {
  const p = c.plan
  const t = journey(h, p.dest, p.arrival, p.workdays, p.kwh)
  return (
    <p className="ro-travel-note">
      每月支出 NT{month(t.total)}　單程 {t.duration} 分
      {start && (
        <>
          <br />從{stops[p.dest][2]}前往看屋，請於 {clock(start - t.duration)} 前出發。
        </>
      )}
    </p>
  )
}
type FormProps = {
  c: Catalog
  h: Home
  now: number
  old?: Meeting
  book: (s: Slot) => void
  back: () => void
}
export function VisitForm({ c, h, now, old, book, back }: FormProps) {
  const days = dayChoices(now)
  const [chosen, setDay] = useState(old?.day)
  const day = chosen && days.includes(chosen) ? chosen : days[0]
  const [start, setStart] = useState<number>()
  const [review, confirm] = useState(false)
  const invalid = (slot: Slot) => problem(c, h, slot, now, old?.id)
  const me = start && !invalid({ day, start }) ? { day, start } : null
  const sameDay = c.meetings.filter((m) => m.day === day && m.id !== old?.id && upcoming(m, now))
  return (
    <main className="ro-page ro-form">
      <Back action={back}>{old ? '保留原預約' : '回到房源'}</Back>
      <h1>{old ? '調整看屋時間' : '預約看屋'}</h1>
      <section className="ro-booking">
        <article>
          <Photo home={h} />
          <h2>{h.name}</h2>
          <p>
            {h.area}・{h.address}
          </p>
          <p>
            {h.rooms}　{h.size} 坪　{month(h.rent)} / 月
          </p>
          <TravelNote c={c} h={h} start={start} />
          {c.notes[h.id] && <p className="ro-memo">{c.notes[h.id]}</p>}
          {old && (
            <p className="ro-hint">
              原約　{slotLabel(old)}
              <br />
              確認改期前保留原時段。
            </p>
          )}
        </article>
        {review && me ? (
          <section className="ro-verify">
            <h2>核對看屋行程</h2>
            <strong>{slotLabel(me)}</strong>
            <p>
              {h.area}・{h.address} 巷口集合
            </p>
            <p>現場看屋 30 分鐘。此為展示用行程，不會對外聯絡。</p>
            <button className="ro-accent" onClick={() => book(me)}>
              {old ? '確認改期' : '確認預約'}
              <Check size={18} />
            </button>
            <button className="ro-text" onClick={() => confirm(false)}>
              重選時段
            </button>
          </section>
        ) : (
          <section className="ro-calendar">
            <h2>選擇日期</h2>
            <div className="ro-dates">
              {days.map((d) => (
                <button
                  key={d}
                  aria-pressed={day === d}
                  onClick={() => {
                    setDay(d)
                    setStart(undefined)
                    confirm(false)
                  }}
                >
                  <span>{stamp(d).slice(6, 7)}</span>
                  {stamp(d).slice(0, 5)}
                </button>
              ))}
            </div>
            <h2>看屋時段</h2>
            <p>每場 30 分鐘。排在同一天會預留兩間房之間的移動時間。</p>
            {sameDay.map((m) => (
              <p className="ro-hint" key={m.id}>
                <Route size={16} />
                {clock(m.start)} {byId(m.home)!.name}，相距 {transfer(byId(m.home)!, h)} 分
              </p>
            ))}
            <div className="ro-slots">
              {schedule.map((t) => {
                const reason = invalid({ day, start: t })
                return (
                  <button key={t} disabled={!!reason} aria-pressed={start === t} onClick={() => setStart(t)}>
                    {clock(t)}
                    <small>{reason || '可預約'}</small>
                  </button>
                )
              })}
            </div>
            <button className="ro-accent" disabled={!me} onClick={() => confirm(true)}>
              核對行程
              <ArrowRight size={18} />
            </button>
          </section>
        )}
      </section>
    </main>
  )
}

type AgendaProps = {
  c: Catalog
  now: number
  open: (h: Home) => void
  browse: () => void
  choose: (id: number) => void
}
export function Agenda({ c, now, open, browse, choose }: AgendaProps) {
  const sort = (a: Meeting, b: Meeting) => a.day.localeCompare(b.day) || a.start - b.start
  const future = c.meetings.filter((m) => upcoming(m, now)).sort(sort)
  const past = c.meetings
    .filter((m) => !upcoming(m, now))
    .sort(sort)
    .reverse()
  const row = (m: Meeting) => {
    const h = byId(m.home)!
    return (
      <article key={m.id} className="ro-entry">
        <button className="ro-thumb" onClick={() => open(h)} aria-label={'房源詳情，' + h.name}>
          <Photo home={h} />
        </button>
        <button className="ro-slot" onClick={() => choose(m.id)}>
          <span>
            {stamp(m.day)}　{clock(m.start)}　{upcoming(m, now) ? m.status : booked(m) ? '已結束' : m.status}
          </span>
          <strong>{h.name}</strong>
          <small>
            {h.area}・{h.address}　R{m.id}
          </small>
          <ChevronRight size={20} />
        </button>
      </article>
    )
  }
  return (
    <main className="ro-page ro-agenda">
      <div className="ro-title">
        <h1>看屋行程</h1>
        <button className="ro-text" onClick={browse}>
          地圖找房
          <ArrowRight size={17} />
        </button>
      </div>
      {future.length ? (
        <>
          <h2>即將看屋</h2>
          {future.map(row)}
        </>
      ) : (
        <div className="ro-empty">
          <CalendarClock size={30} />
          <h3>目前沒有預約</h3>
          <p>在房源頁選擇日期和時段，建立看屋行程。</p>
          <button className="ro-dark" onClick={browse}>
            找房源
          </button>
        </div>
      )}
      {!!past.length && (
        <>
          <h2>歷史紀錄</h2>
          {past.map(row)}
        </>
      )}
    </main>
  )
}

type AppointmentProps = {
  c: Catalog
  m: Meeting
  now: number
  open: () => void
  edit: () => void
  cancel: () => void
  back: () => void
}
export function Appointment({ c, m, now, open, edit, cancel, back }: AppointmentProps) {
  const h = byId(m.home)!
  const future = upcoming(m, now)
  return (
    <main className="ro-page ro-appointment">
      <Back action={back}>看屋行程</Back>
      <div className="ro-title">
        <h1>
          {future
            ? m.status === '已改期'
              ? '改期完成'
              : '預約完成'
            : booked(m)
              ? '已結束'
              : m.status === '房源下架'
                ? '房源下架，已取消'
                : '已取消預約'}
        </h1>
        <span>R{m.id}</span>
      </div>
      <div className="ro-booking">
        <article>
          <Photo home={h} />
          <h2>{h.name}</h2>
          <p>
            {h.area}・{h.address}
          </p>
          <button onClick={open} className="ro-text">
            查看房源
            <ArrowRight size={17} />
          </button>
        </article>
        <section className="ro-verify">
          <h2>看屋時間</h2>
          <strong>{slotLabel(m)}</strong>
          <p>集合地點　{h.address} 巷口</p>
          <TravelNote c={c} h={h} start={m.start} />
          {c.notes[m.home] && <p className="ro-memo">{c.notes[m.home]}</p>}
          {!!m.previous.length && (
            <details>
              <summary>改期紀錄 {m.previous.length}</summary>
              {m.previous.map((s, i) => (
                <p key={i}>原約　{slotLabel(s)}</p>
              ))}
            </details>
          )}
          {future ? (
            <>
              <button onClick={edit} className="ro-accent">
                改期
                <ArrowRight size={17} />
              </button>
              <button className="ro-text" onClick={cancel}>
                取消預約
              </button>
            </>
          ) : (
            !c.offline.includes(m.home) && (
              <button className="ro-accent" onClick={open}>
                查看可約時段
                <ArrowRight size={17} />
              </button>
            )
          )}
          <p>示範預約只存在本分頁，沒有聯絡屋主。</p>
        </section>
      </div>
    </main>
  )
}
