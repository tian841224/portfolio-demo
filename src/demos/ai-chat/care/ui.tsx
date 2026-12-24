import { useEffect, useRef, useState, type ReactNode } from 'react'
import { ArrowUp, Check, CircleAlert, Lock, RotateCcw } from 'lucide-react'
import {
  hazard,
  type Action,
  type Author,
  type State,
  type Person,
  type Ticket,
  type Thread,
  visible,
  stamp,
  status,
  waitText,
  period,
  tracking,
} from './service'
export type View = 'help' | 'manual' | 'warranty' | 'history' | 'ticket' | 'desk'
export type Props = {
  s: State
  view: View
  p: Person
  selected?: Ticket
  go: (view: View, id?: string, user?: string, replace?: boolean) => void
  run: (a: Action, then?: (s: State) => void) => void
  confirm: (title: string, body: ReactNode, verb: string, yes: () => void) => void
}

export function Mark() {
  return (
    <svg width="34" height="34" viewBox="0 0 40 40" fill="none" aria-hidden="true">
      <path
        d="M3 6v3q0 8 10 8v6q0 9 9 9t9-9v-6q6 0 6-8V6q-10 0-10 8v9q0 4-5 4t-5-4v-9Q17 6 3 6Z"
        fill="currentColor"
      />
      <path d="M22 4q8 8 0 13-8-5 0-13Z" fill="#dd8633" />
    </svg>
  )
}
export function Compose({
  id,
  label,
  placeholder,
  send,
  draft,
  privateNote = false,
}: {
  id: string
  label: string
  placeholder: string
  send: (value: string) => void
  draft?: { value: string; change: (value: string) => void }
  privateNote?: boolean
}) {
  const [local, edit] = useState('')
  const value = draft?.value ?? local
  const set = draft?.change ?? edit
  const ref = useRef<HTMLTextAreaElement>(null)
  function submit() {
    if (!value.trim()) return
    send(value.trim())
    set('')
  }
  return (
    <div className={'yr-composer ' + (privateNote ? 'yr-private' : '')}>
      <div>
        <label className="yr-compose-field" htmlFor={id}>
          <textarea
            aria-label={label}
            id={id}
            rows={2}
            ref={ref}
            maxLength={360}
            placeholder={placeholder}
            value={value}
            onChange={(e) => set(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
                e.preventDefault()
                submit()
              }
            }}
          />
        </label>
        <button onClick={submit} disabled={!value.trim()} className="yr-primary">
          {privateNote ? <Lock size={15} /> : <ArrowUp size={16} />}
          {label}
        </button>
      </div>
      <small>示範用，請勿輸入個資。{value.length > 300 && '　' + value.length + ' / 360'}</small>
    </div>
  )
}
const names: Record<Author, string> = {
  customer: '顧客',
  assistant: '手冊助理',
  staff: '客服 · 周安',
  internal: '客服 · 僅內部',
  notice: '服務通知',
}
export function Conversation({ thread, agent = false }: { thread: Thread | Ticket; agent?: boolean }) {
  const log = useRef<HTMLDivElement>(null)
  const posts = 'id' in thread ? visible(thread, agent) : thread.messages
  useEffect(() => {
    if (log.current) log.current.scrollTop = log.current.scrollHeight
  }, [posts.length])
  if (!posts.length) return null
  return (
    <div className="yr-log" ref={log} role="log" tabIndex={0} aria-label="對話紀錄">
      {posts.map((m, i) => {
        const own = agent ? m.author === 'staff' : m.author === 'customer'
        return (
          <div key={i} className={'yr-message ' + m.author + (own ? ' mine' : '')}>
            <small>
              {m.author === 'internal' && <Lock size={12} />}
              {own ? '我' : names[m.author]}　{stamp(m.time)}
            </small>
            <p>{m.text}</p>
          </div>
        )
      })}
    </div>
  )
}
export function Summary({ t, s, agent = false }: { t: Ticket; s: State; agent?: boolean }) {
  return (
    <div className="yr-summary">
      <strong>{status(t)}</strong>
      {t.risk && (
        <b className="yr-danger">
          <CircleAlert size={16} />
          緊急 · 請保持停用
        </b>
      )}
      {t.risk && t.stage !== 'closed' && <span className="yr-danger">{hazard}</span>}
      {t.due !== undefined && (
        <span>
          客服應於 {stamp(t.due)} 前回覆　
          <b className={s.time >= t.due ? 'yr-danger' : ''}>{waitText(t, s.time)}</b>
        </span>
      )}
      {t.plan && (
        <span>
          {t.plan}
          {t.slot ? '　' + tracking(t) + '　' + period(t.slot) : ''}
        </span>
      )}
      {agent && t.stage === 'closed' && <span>{t.stars ? t.stars + ' / 5 顆星' : '尚未評分'}</span>}
    </div>
  )
}
export function Empty() {
  return (
    <p className="yr-empty">
      <Check size={16} />
      此區沒有服務單
    </p>
  )
}
export function Reset({ action }: { action: () => void }) {
  return (
    <button className="yr-reset" title="重設展示資料" aria-label="重設展示資料" onClick={action}>
      <RotateCcw size={16} />
      <span>重設</span>
    </button>
  )
}
