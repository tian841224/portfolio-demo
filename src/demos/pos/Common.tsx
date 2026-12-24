import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { Link, useLocation } from 'react-router'
import { ArrowLeft, Clock3, History, Minus, PanelsTopLeft, Plus, RotateCcw, Search, Trash2, X } from 'lucide-react'
import { usePortalReturn } from '../../portal/usePortalReturn.ts'
import type { Product } from '../../features/pos.ts'
import type { Register } from './useRegister.ts'
import './pos.css'

export function DemoBar({ register: r, children, onReturn }: {
  register: Pick<Register, 'show'>; children?: ReactNode; onReturn?: () => void
}) {
  const { pathname } = useLocation()
  const booking = pathname.endsWith('/salon')
  const link = usePortalReturn(booking ? 'booking' : 'pos')
  useEffect(() => { document.documentElement.scrollTop = 0 }, [])
  return <div className="pos-demo">
    <Link {...link}><ArrowLeft size={14} />返回展示中心</Link>
    <span className="pos-demo-mid">
      {children ?? <span>{booking ? '預約系統展示版' : 'POS 系統展示版'}</span>}
      {onReturn && <button className="pos-demo-return" onClick={onReturn}><ArrowLeft size={14} />返回收銀</button>}
    </span>
    <button onClick={() => r.show({ name: 'reset' })}><RotateCcw size={13} />重設<span>展示</span></button>
  </div>
}

export function RegisterActions({ register, openAdmin, size = 24 }: {
  register: Register; openAdmin: () => void; size?: number
}) {
  return <>
    <button onClick={() => register.show({ name: 'history' })}><History size={size} />交易紀錄</button>
    <button className="pos-open-admin" onClick={openAdmin}><PanelsTopLeft size={size} />後台管理</button>
  </>
}

export function Clock() {
  const now = () => new Date().toLocaleTimeString('zh-TW', { hour: '2-digit', minute: '2-digit', hour12: false })
  const [time, setTime] = useState(now)
  useEffect(() => {
    const timer = window.setInterval(() => setTime(now()), 10000)
    return () => window.clearInterval(timer)
  }, [])
  return <time className="pos-clock"><Clock3 size={16} />{time}</time>
}

export function Photo({ item }: { item: Product }) {
  return <span aria-hidden="true" className="pos-photo" data-photo={item.image??item.photo} style={{ '--photo': item.photo } as React.CSSProperties} />
}

export function Stepper({ name, qty, min = 0, max, onChange }: {
  name: string, qty: number, min?: number, max: number, onChange: (qty: number) => void
}) {
  return <div className="pos-stepper">
    <button aria-label={(qty === 1 && !min ? '移除' : '減少') + name} disabled={qty <= min} onClick={() => onChange(qty - 1)}>
      {qty === 1 && !min ? <Trash2 size={14} /> : <Minus size={15} />}
    </button>
    <b>{qty}</b>
    <button aria-label={'增加' + name} disabled={qty >= max} onClick={() => onChange(qty + 1)}><Plus size={15} /></button>
  </div>
}

export function Modal({ title, close, children, sheet = false }: {
  title: string, close: () => void, children: ReactNode, sheet?: boolean
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useLayoutEffect(() => {
    const el = ref.current!
    el.showModal()
    return () => el.close()
  }, [])
  return <dialog className={sheet ? 'pos-dialog pos-sheet' : 'pos-dialog'} ref={ref} aria-label={title}
    onCancel={event => { event.preventDefault(); close() }} onClick={event => { if (event.target === ref.current) close() }}>
    <div className="pos-dialog-body">
      {!sheet && <div className="pos-dialog-title"><h2>{title}</h2>
        <button className="pos-icon" aria-label="關閉" onClick={close}><X size={20} /></button>
      </div>}
      {children}
    </div>
  </dialog>
}

export function NoResults({ clear }: { clear: () => void }) {
  return <div className="pos-empty"><Search size={30} />找不到符合的品項<button onClick={clear}>顯示全部</button></div>
}

export function SearchField({ value, set, placeholder = '搜尋品項', onEnter, prefix }: {
  value: string, set: (query: string) => void, placeholder?: string, onEnter?: () => void, prefix?: ReactNode
}) {
  return <label className="pos-search">
    {prefix || <Search size={19} />}
    <input type="search" aria-label={placeholder} placeholder={placeholder}
      value={value} onChange={e => set(e.target.value)}
      onKeyDown={e => {
        if (e.nativeEvent.isComposing) return
        if (e.key === 'Enter') onEnter?.()
        if (e.key === 'Escape') set('')
      }} />
    {value && <button aria-label="清除搜尋" onClick={() => set('')}><X size={17} /></button>}
  </label>
}
