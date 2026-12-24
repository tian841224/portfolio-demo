import { useRef } from 'react'
import { ArrowRight, CalendarDays, ChevronLeft, ChevronRight, PackageCheck, Plus, Wrench } from 'lucide-react'
import { homes, localDay, rooms, slotLabel, stamp } from './model'
import { byPriority, pending } from './parcels'
import { agenda, points } from './rooms'
import { ParcelRow, ParcelSpot } from './Parcels'
import { BookingRow } from './Spaces'
import { JobLine } from './Maintenance'
import { Picture, type Controls } from './shared'

export function Home(c: Controls) {
  const { s, unit, go, open, selected, set } = c
  const boxes = pending(s, unit).sort(byPriority)
  const box = boxes.find((v) => v.id === selected) ?? boxes[0]
  const idx = boxes.indexOf(box)
  const touch = useRef<{ x: number; y: number } | null>(null)
  const change = (offset: number) => set({ selected: boxes[(idx + boxes.length + offset) % boxes.length].id })
  const upcoming = agenda(s, unit),
    first = upcoming[0]
  const jobs = s.jobs.filter((j) => j.unit === unit && j.status !== '已結案')
  const update = s.bookings
    .filter((b) => b.unit === unit && b.trail.at(-1)?.text.includes('公設'))
    .sort((a, b) => b.trail.at(-1)!.at - a.trail.at(-1)!.at)[0]
  const reminder = s.parcels.find((p) => !p.closed && p.unit === unit && p.reminded !== undefined)
  return (
    <>
      <div className="ct-welcome">
        <h1>
          {homes[unit].name.slice(1)}，
          {box ? (
            <>
              還有 <strong>{boxes.length}</strong> 件待領
            </>
          ) : (
            '包裹都領齊了'
          )}
        </h1>
        <span>
          {homes[unit].label} <i /> 一樓管理室
        </span>
      </div>
      {update && (
        <button className="ct-note" onClick={() => open('booking', update.id)}>
          <CalendarDays size={18} />
          <span>
            <b>{rooms[update.room].name}有異動</b> · {update.trail.at(-1)!.text}
          </span>
          <ChevronRight size={17} />
        </button>
      )}
      {reminder && (
        <button className="ct-note" onClick={() => open('parcel', reminder.id)}>
          <span>
            {stamp(reminder.reminded!)} 管理室提醒你領取 {reminder.cell} 的包裹。
          </span>
          <ChevronRight size={17} />
        </button>
      )}
      <div className="ct-home">
        <section className="ct-home-pack">
          <div className="ct-sub">
            <h2>待領包裹</h2>
            {boxes.length > 1 && (
              <div className="ct-pager">
                <button disabled={idx === 0} onClick={() => change(-1)} aria-label="上一件包裹">
                  <ChevronLeft size={18} />
                </button>
                <span>
                  {idx + 1} / {boxes.length}
                </span>
                <button disabled={idx === boxes.length - 1} onClick={() => change(1)} aria-label="下一件包裹">
                  <ChevronRight size={18} />
                </button>
              </div>
            )}
          </div>
          {box ? (
            <div
              className="ct-swipe"
              aria-live="polite"
              onTouchStart={(e) => {
                const first = e.touches[0]
                touch.current = e.touches.length === 1 ? { x: first.clientX, y: first.clientY } : null
              }}
              onTouchCancel={() => (touch.current = null)}
              onTouchEnd={(e) => {
                if (!touch.current || boxes.length < 2) return
                const point = e.changedTouches[0]
                const dx = point.clientX - touch.current.x,
                  dy = point.clientY - touch.current.y
                touch.current = null
                if (
                  Math.abs(dx) > 42 &&
                  Math.abs(dx) > 2 * Math.abs(dy) &&
                  ((dx < 0 && idx + 1 < boxes.length) || (dx > 0 && idx > 0))
                )
                  change(dx < 0 ? 1 : -1)
              }}
            >
              <ParcelSpot key={box.id} p={box} {...c} />
            </div>
          ) : (
            <div className="ct-all-done">
              <PackageCheck size={60} strokeWidth={1.3} />
              <h2>目前沒有待領件</h2>
              <button className="ct-link" onClick={() => go('parcels')}>
                查看領取紀錄
                <ArrowRight size={16} />
              </button>
            </div>
          )}
          <div className="ct-rest-packs">
            {boxes
              .filter((v) => v !== box)
              .map((p) => (
                <ParcelRow p={p} key={p.id} {...c} />
              ))}
          </div>
        </section>
        <section className="ct-home-space">
          <div className="ct-sub">
            <h2>{first?.at === s.now ? '正在使用' : '下一筆預約'}</h2>
            <button onClick={() => go('spaces')}>
              <Plus size={17} />
              預約公設
            </button>
          </div>
          {first ? (
            <button className="ct-upcoming" onClick={() => open('booking', first.id)}>
              <Picture room={first.room} />
              <div>
                <div>
                  <span>
                    {first.at === s.now ? '使用中' : localDay(first.at) === localDay(s.now) ? '今天' : '已預約'} ·{' '}
                    {rooms[first.room].location}
                  </span>
                  <h3>
                    {rooms[first.room].name} <small>{first.party} 人</small>
                  </h3>
                  <b>{slotLabel(first.at)}</b>
                </div>
                <ChevronRight size={19} />
              </div>
            </button>
          ) : (
            <button className="ct-upcoming" onClick={() => go('spaces')}>
              <Picture room={0} />
              <div>
                <div>
                  <h3>想用公設嗎？</h3>
                  <span>查看場地與時段 · 尚有 {points(s, unit)} 點</span>
                </div>
                <ChevronRight size={19} />
              </div>
            </button>
          )}
          {upcoming.slice(1, 2).map((b) => (
            <BookingRow {...c} b={b} key={b.id} />
          ))}
        </section>
        <section className="ct-home-jobs">
          <div className="ct-sub">
            <h2>維修進度</h2>
            <button onClick={() => open('report')}>
              <Wrench size={15} />
              新增報修
            </button>
          </div>
          {jobs.length ? (
            jobs.map((j) => <JobLine j={j} {...c} key={j.id} />)
          ) : (
            <p className="ct-empty">目前沒有處理中的報修。</p>
          )}
        </section>
      </div>
    </>
  )
}
