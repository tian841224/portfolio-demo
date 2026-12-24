import { useEffect, useRef, type ReactNode } from 'react'
import { ChevronDown, X } from 'lucide-react'
import { days, dayName, localDay, relative, roomImage, rooms, shortDate, stamp, type Estate, type Event } from './model'
import { type Change } from './state'

export const residents = ['home', 'parcels', 'spaces', 'repair'] as const
export const management = ['counter', 'calendar', 'service'] as const
export type Page = (typeof residents)[number] | (typeof management)[number]
export const captions: Record<Page, string> = {
  home: '住戶首頁',
  parcels: '我的包裹',
  spaces: '預約公設',
  repair: '我的報修',
  counter: '包裹收發',
  calendar: '公設管理',
  service: '維修派工',
}
export const sheets = [
  'reset',
  'clock',
  'about',
  'parcel',
  'receive',
  'move',
  'collect',
  'return',
  'remind',
  'delegate',
  'revoke',
  'door',
  'book',
  'change',
  'cancel',
  'booking',
  'block',
  'report',
  'job',
  'stop',
] as const
export type Sheet = (typeof sheets)[number]
export type Params = Record<string, number | string | undefined>
export type Controls = {
  s: Estate
  page: Page
  unit: number
  desk: boolean
  query: URLSearchParams
  id: number
  at: number
  room: number
  day: number
  selected: number
  go: (p: Page, patch?: Params) => void
  open: (sheet: Sheet, id?: number, patch?: Params) => void
  set: (patch: Params) => void
  close: () => void
  commit: (act: Change, note: string, next?: Params) => void
}
export const numberParam = (p: URLSearchParams, k: string, fallback = -1) =>
  /^\d+$/.test(p.get(k) ?? '') ? Number(p.get(k)) : fallback
export function Picture({ room }: { room: number }) {
  return <img src={roomImage(room)} alt={rooms[room].alt} width={760} height={505} loading="lazy" />
}
export function Trail({ items }: { items: Event[] }) {
  return (
    <section className="ct-trail">
      <h3>處理紀錄</h3>
      <ol>
        {items
          .slice()
          .reverse()
          .map((row, k) => (
            <li key={k}>
              <small>{stamp(row.at)}</small>
              <span>{row.text}</span>
            </li>
          ))}
      </ol>
    </section>
  )
}
type Choice = { id: number; label: string; disabled?: boolean }
export const choices = (labels: string[]) => labels.map((label, id) => ({ label, id }))
export function Select({
  label,
  value,
  options,
  onChange,
}: {
  label: string
  value: number
  options: Choice[]
  onChange: (id: number) => void
}) {
  return (
    <label className="ct-field">
      <span>{label}</span>
      <span>
        <select value={value} onChange={(e) => onChange(Number(e.target.value))}>
          {options.map((o) => (
            <option key={o.id} value={o.id} disabled={o.disabled}>
              {o.label}
            </option>
          ))}
        </select>
        <ChevronDown size={17} />
      </span>
    </label>
  )
}
export function Choices({
  label,
  options,
  value,
  onChange,
}: {
  label: string
  value: number
  options: Choice[]
  onChange: (id: number) => void
}) {
  return (
    <fieldset className="ct-options">
      <legend>{label}</legend>
      <div>
        {options.map((o) => (
          <button
            type="button"
            key={o.id}
            aria-pressed={value === o.id}
            onClick={() => onChange(o.id)}
            disabled={o.disabled}
          >
            {o.label}
          </button>
        ))}
      </div>
    </fieldset>
  )
}
export function Days({
  s,
  day,
  onChange,
  until,
}: {
  s: Estate
  day: number
  onChange: (d: number) => void
  until?: number
}) {
  return (
    <div className="ct-days" role="group" aria-label="選擇日期">
      {days.map((d) => (
        <button
          key={d}
          disabled={d < localDay(s.now) || (until !== undefined && d > until)}
          aria-pressed={day === d}
          onClick={() => onChange(d)}
        >
          <small>{relative(s.now, d)}</small>
          <b>{shortDate(d)}</b>
        </button>
      ))}
    </div>
  )
}
export const dayOptions = (s: Estate, minDay = localDay(s.now), maxDay = 6) =>
  days.filter((d) => d >= minDay && d <= maxDay).map((id) => ({ id, label: shortDate(id) + ' ' + dayName(id) }))
export function SheetLayout({
  title,
  caption,
  close,
  error,
  children,
}: {
  title: string
  caption?: string
  close: () => void
  error: string
  children: ReactNode
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const d = ref.current!
    if (d.showModal) d.showModal()
    else d.setAttribute('open', '')
    d.querySelector('h2')?.focus()
    return () => d.close?.()
  }, [])
  useEffect(() => {
    if (error) ref.current?.querySelector('[role=alert]')?.scrollIntoView?.({ block: 'nearest' })
  }, [error])
  return (
    <dialog
      className="ct-sheet"
      aria-labelledby="ct-title"
      ref={ref}
      onCancel={(e) => {
        e.preventDefault()
        close()
      }}
      onClick={(e) => {
        if (e.currentTarget === e.target) close()
      }}
    >
      <div>
        <header>
          <div>
            {caption && <small>{caption}</small>}
            <h2 tabIndex={-1} id="ct-title">
              {title}
            </h2>
          </div>
          <button onClick={close} aria-label="關閉">
            <X size={20} />
          </button>
        </header>
        {children}
        {error && (
          <p role="alert" className="ct-warning">
            {error}
          </p>
        )}
      </div>
    </dialog>
  )
}
