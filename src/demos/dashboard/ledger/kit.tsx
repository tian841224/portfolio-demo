import { useEffect, useRef, type ReactNode } from 'react'
import { ArrowLeft, ChevronRight, Search, X } from 'lucide-react'
import type { Action, Client, Deal, Studio } from './model'
export type Sheet =
  | { type: 'new'; client?: string }
  | { type: 'client'; client?: Client }
  | { type: 'edit' | 'task' | 'lost' | 'reopen' | 'draft' | 'sign' | 'return' | 'reset' | 'send' }
  | { type: 'finish'; index: number }
export const sections = {
  deals: '商機',
  clients: '客戶',
  quotes: '報價單',
  orders: '訂單',
  forecast: '營收預測',
}
export type View = keyof typeof sections | 'review'
export type Target = { view: View; id?: string; rev?: number; board?: string }
export type Workspace = {
  data: Studio
  day: string
  params: URLSearchParams
  view: View
  deal?: Deal
  go: (url: Target) => void
  patch: (changes: Record<string, string>, replace?: boolean) => void
  show: (sheet?: Sheet) => void
  run: (action: Action, done?: (studio: Studio) => Target | undefined) => void
  query: string
  error: string
  sheet?: Sheet
}
export const findClient = (data: Studio, d: Deal) => data.clients.find((c) => c.id === d.client)!
export const matches = (q: string, ...parts: string[]) =>
  parts.join(' ').toLowerCase().includes(q.trim().toLowerCase())
export const dealTarget = (d: Deal): Target => ({ view: 'deals', id: d.id })
export const offerTarget = (d: Deal, rev = d.quotes.length): Target => ({
  view: 'quotes',
  id: d.id,
  rev,
})
export function Mark() {
  return (
    <span className="ld-mark">
      <svg viewBox="0 0 40 40" fill="currentColor" aria-hidden="true">
        <path d="M2 2h36v8H10v20h16v-6h-9v-8h21v22H2z" />
        <path d="M14 2v5m6-5v5m6-5v5m6-5v5" stroke="white" strokeWidth="1.5" />
      </svg>
      <b>
        格尺<span>LEDGER</span>
      </b>
    </span>
  )
}
const ink = ['#23675b', '#384c99', '#35424a', '#ad493b', '#25526a', '#7b572d', '#286e86', '#684071']
export function Symbol({ id }: { id: string }) {
  const n = (Number(id.slice(1)) - 31) % 8
  const steps = [0, 1, 2, 3, 4, 5, 6, 7]
  return (
    <svg
      className="ld-symbol"
      viewBox="0 0 44 44"
      fill="currentColor"
      color={ink[n]}
      aria-hidden="true"
    >
      {
        [
          <g>
            {[0, 1, 2].map((i) => (
              <path
                key={i}
                d="M4 35 22 11 40 35Z"
                fill="none"
                stroke="currentColor"
                strokeWidth="3.4"
                transform={'translate(0 ' + (i * 7 - 5) + ')'}
              />
            ))}
          </g>,
          <g>
            {steps.map((i) => (
              <ellipse
                key={i}
                cx="22"
                cy="13"
                rx="4.3"
                ry="11.5"
                transform={'rotate(' + i * 45 + ' 22 22)'}
              />
            ))}
          </g>,
          <path d="M7 5h30v8H20v6h17v20H7v-8h17v-5H7z" />,
          <g>
            {steps.map((i) => (
              <path
                key={i}
                d="M22 1c7 2 7 11 0 20C20 10 17 6 22 1"
                transform={'rotate(' + i * 45 + ' 22 22)'}
              />
            ))}
          </g>,
          <path d="M3 39V21L21 3v36ZM25 39V3l16 16v20Z" />,
          <g>
            {steps.slice(0, 6).map((i) => (
              <rect key={i} rx="1" x={4 + i * 6} y={8 + Math.sin(i) * 6} width="4" height="26" />
            ))}
          </g>,
          <path d="M3 4h17v18A17 17 0 0 1 3 5Zm21 0h17v1a17 17 0 0 1-17 17ZM3 24h17v17A17 17 0 0 1 3 24Zm21 0h17a17 17 0 0 1-17 17Z" />,
          <g>
            {[0, 1, 2].map((i) => (
              <rect key={i} transform="skewY(-19)" x={3 + i * 13} y="13" height="32" width="10" />
            ))}
          </g>,
        ][n]
      }
    </svg>
  )
}
export function Filter({ w, label }: { w: Workspace; label: string }) {
  return (
    <label className="ld-search">
      <Search size={16} />
      <input
        type="search"
        aria-label={label}
        placeholder={label}
        value={w.query}
        onChange={(e) => w.patch({ q: e.target.value, id: '', rev: '' }, true)}
      />
    </label>
  )
}
export function Return({ children, back }: { children: ReactNode; back: () => void }) {
  return (
    <button className="ld-return" onClick={back}>
      <ArrowLeft size={15} />
      {children}
    </button>
  )
}
export function Link({ children, onClick }: { children: ReactNode; onClick: () => void }) {
  return (
    <button type="button" className="ld-link" onClick={onClick}>
      {children}
      <ChevronRight size={15} />
    </button>
  )
}
export function Dialog({
  title,
  children,
  close,
}: {
  title: string
  children: ReactNode
  close: () => void
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const modal = ref.current!
    modal.showModal()
    return () => modal.close()
  }, [])
  return (
    <dialog
      ref={ref}
      className="ld-modal"
      aria-label={title}
      onCancel={(e) => {
        e.preventDefault()
        close()
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          const rect = e.currentTarget.getBoundingClientRect()
          if (
            e.clientX < rect.left ||
            e.clientX > rect.right ||
            e.clientY < rect.top ||
            e.clientY > rect.bottom
          )
            close()
        }
      }}
    >
      <header>
        <h2>{title}</h2>
        <button type="button" className="ld-icon" aria-label="關閉" onClick={close}>
          <X size={20} />
        </button>
      </header>
      {children}
    </dialog>
  )
}
export function Empty({ w }: { w: Workspace }) {
  return (
    <div className="ld-empty">
      <p>此條件下沒有資料。</p>
      <button className="ld-link" onClick={() => w.go({ view: w.view })}>
        清除篩選
      </button>
    </div>
  )
}
