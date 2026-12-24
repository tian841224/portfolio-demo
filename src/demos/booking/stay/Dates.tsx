import { useEffect, useRef, useState, type ReactNode } from 'react'
import { CalendarDays, X } from 'lucide-react'
import { lastNight, nights, shortDate, weekday } from '../../dashboard/tide/desk'
import type { Hotel, Stay } from '../../dashboard/tide/hotel'
import { options, type Search } from './booking'

export function Dialog({
  title,
  close,
  children,
}: {
  title: string
  close: () => void
  children: ReactNode
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const el = ref.current!
    if (el.showModal) el.showModal()
    else el.open = true
    return () => el.close?.()
  }, [])
  return (
    <dialog
      className="inn-modal"
      aria-label={title}
      ref={ref}
      onCancel={close}
      onClick={(e) => {
        if (e.currentTarget === e.target) close()
      }}
    >
      <section>
        <header>
          <h2>{title}</h2>
          <button aria-label="關閉" onClick={close}>
            <X size={20} />
          </button>
        </header>
        {children}
      </section>
    </dialog>
  )
}

export function Period({ q }: { q: Search }) {
  return (
    <span>
      {shortDate(q.from)} – {shortDate(q.to)}　{q.to - q.from} 晚 · {q.guests} 位
    </span>
  )
}
export function Dates({
  s,
  q,
  edit,
  apply,
}: {
  s: Hotel
  q: Search
  edit?: Stay
  apply: (dates: Search) => void
}) {
  const [picked, select] = useState<number | undefined>()
  const [end, leave] = useState<number | undefined>()
  const [open, show] = useState(false)
  const a = picked ?? q.from
  const b = picked == null ? q.to : end
  function launch(to: boolean) {
    select(to ? q.from : undefined)
    leave(undefined)
    show(true)
  }
  function choose(d: number) {
    if (picked == null || d <= picked || end != null) {
      if (d <= lastNight) {
        select(d)
        leave(undefined)
      }
    } else leave(d)
  }
  return (
    <>
      <div className="inn-dates">
        {[q.from, q.to].map((day, i) => (
          <button key={i} onClick={() => launch(i === 1)} aria-haspopup="dialog">
            <span>
              {i ? '退房' : '入住'} <CalendarDays size={16} />
            </span>
            <strong>{shortDate(day)}</strong> 週{weekday(day)}
          </button>
        ))}
      </div>
      {open && (
        <Dialog title="2026 年 10 月" close={() => show(false)}>
          <p role="status">
            {picked == null
              ? '選擇入住日'
              : end == null
                ? shortDate(picked) + ' 入住，請選擇退房日'
                : shortDate(picked) + ' – ' + shortDate(end) + '　共 ' + (end - picked) + ' 晚'}
          </p>
          <div className="inn-month">
            {Array.from('日一二三四五六').map((d) => (
              <span key={d}>{d}</span>
            ))}
            {nights(1, 31).map((d) => {
              const available = [2, 3, 5].some(
                (floor) => options(s, { ...q, from: d, to: d + 1 }, floor, edit).length,
              )
              const start = picked == null || d <= picked || end != null
              const disabled = d < s.day || d > lastNight + 1 || (start && !available)
              return (
                <button
                  key={d}
                  className={d === a || d === b ? 'inn-bound' : b && d > a && d < b ? 'inn-span' : ''}
                  aria-label={d + ' 日' + (!available && start ? '，不可入住' : '')}
                  disabled={disabled}
                  onClick={() => choose(d)}
                >
                  {d}
                </button>
              )
            })}
          </div>
          <p className="inn-help">
            僅限 {shortDate(s.day)} 起有空房的日期入住，最晚 10/26 退房。房型依連續空房供應。
          </p>
          <button
            className="inn-cta"
            disabled={!picked || !end}
            onClick={() => {
              if (picked && end) {
                show(false)
                apply({ ...q, from: picked, to: end })
              }
            }}
          >
            確認日期
          </button>
        </Dialog>
      )}
    </>
  )
}
