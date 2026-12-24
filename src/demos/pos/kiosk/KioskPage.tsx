import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, ChevronDown, ClipboardList, Monitor, Store } from 'lucide-react'
import { line, ticket, type Product } from '../../../features/pos'
import { DemoBar, RegisterActions } from '../Common'
import { Dialogs } from '../Dialogs'
import { StoreOffice, type Ctx } from '../admin/BackOffice'
import { seeds } from '../admin/data'
import { useOperations } from '../admin/useOperations'
import { TillSession, useTillState } from '../TillSession'
import { useRegister, type Register } from '../useRegister'
import { useCounter, type Counter } from '../counter'
import { useTillPath } from '../useTillPath'
import { items } from './menu'
import { inventory, stationTasks } from './orders'
import { credits, type Refund, type Credits } from './Refund'
import { Checkout } from './Checkout'
import { Browse, Build, Review, Service, type Draft } from './Customer'
import { Station, Board, stationModes } from './Station'
import './kiosk.css'

const initial = { K037: ticket('K037', '內用', [line(items[0]), line(items[4])]) }
const views = ['menu', 'meal', 'order', 'payment', 'ticket', 'station', 'board', 'admin'] as const
const usePages = (r: Register) => useTillPath(r, views)
type Pages = ReturnType<typeof usePages>
const categories = ['all', 'meals', 'burgers', 'sides', 'drinks']

function Brand() {
  return (
    <div className="bd-brand">
      <svg viewBox="0 0 55 52" aria-hidden="true">
        <path
          fill="currentColor"
          d="M2 22C2 10 13 2 27 2s26 8 26 20zm0 7q6-7 13-2t13 0 13 0 12 0v6q-5 5-12 0-7-4-13 0t-13 0-13 1zM2 38h51Q51 50 42 50H13Q4 50 2 38"
        />
        <path d="M15 15l2-2m11-4 3 1m7 4 2 2" stroke="#fff8e9" strokeWidth="3" strokeLinecap="round" />
      </svg>
      <strong>BUN DAY</strong>
      <span>日日堡</span>
    </div>
  )
}

function Top({ r, pages, c }: { r: Register; pages: Pages; c: Counter }) {
  const { view, open } = pages
  const [show, set] = useState(false)
  const menu = useRef<HTMLDivElement>(null)
  useEffect(() => {
    set(false)
  }, [view, r.layer])
  useEffect(() => {
    if (!show) return
    function blur(e: PointerEvent) {
      if (!menu.current?.contains(e.target as Node)) set(false)
    }
    function close(e: KeyboardEvent) {
      if (e.key === 'Escape') set(false)
    }
    window.addEventListener('pointerdown', blur)
    window.addEventListener('keydown', close)
    return () => {
      window.removeEventListener('pointerdown', blur)
      window.removeEventListener('keydown', close)
    }
  }, [show])
  const station = view === 'station'
  const service = view === 'menu' || view === 'order'
  return (
    <header className="bd-header" data-service={service}>
      <Brand />
      {service && <Service r={r} />}
      <nav aria-label="機台功能">
        {station ? (
          <button onClick={() => open('menu')}>
            <ArrowLeft size={17} />
            點餐首頁
          </button>
        ) : (
          <button onClick={() => open('board')}>
            <Monitor size={18} />
            取餐看板
          </button>
        )}
        <div className="bd-staff" ref={menu} data-show={show}>
          <button aria-expanded={show} onClick={() => set(!show)}>
            <Store size={18} />
            店員操作
            <ChevronDown size={15} />
          </button>
          <div>
            {c.allowed && !station && (
              <button onClick={() => open('station')}>
                <ClipboardList size={18} />
                出餐站
              </button>
            )}
            <RegisterActions register={r} openAdmin={() => pages.admin()} size={18} />
          </div>
        </div>
      </nav>
    </header>
  )
}

type CounterProps = { r: Register; pages: Pages; c: Counter; credit: Credits; paid: () => void }
function CounterView({ r, pages, c, credit, paid }: CounterProps) {
  const { view, open, params } = pages
  const [moves] = useTillState<Ctx['moves']>('moves', [])
  const [draft, write] = useTillState<Draft | null>('bun.draft', null)
  const stock = inventory(r, moves)
  const group = Math.max(0, categories.indexOf(params.get('category') ?? ''))
  const category = group ? { category: categories[group] } : ({} as Record<string, string>)
  const id = r.active
  const order = r.order!
  const mode =
    stationModes.find((m) => m === params.get('mode') && (m !== 'refund' || credit.allowed)) ?? stationModes[0]
  const badId = params.has('id') && params.get('id') !== id
  const invalidDraft =
    !draft ||
    !r.products[draft.photo]?.variants[draft.variant] ||
    (draft.index !== undefined && order.lines[draft.index]?.item.photo !== draft.photo)
  const invalid =
    (view === 'meal' && (badId || invalidDraft)) ||
    ((view === 'payment' || view === 'order') && (badId || !order.lines.length)) ||
    (view === 'station' && !c.allowed)
  useEffect(() => {
    if (invalid) open('menu', {}, true)
    else if (view === 'payment' && stock.check(order)) open('order', { id }, true)
    else if (view === 'station' && params.has('mode') && mode !== params.get('mode')) open('station', {}, true)
  }, [view, id, invalid, mode, params])
  function edit(item: Product, index?: number) {
    const previous = index === undefined ? undefined : order.lines[index]
    const variant = previous?.variant ?? stock.room(order).first(item).variant
    write({
      photo: item.photo,
      index,
      variant,
      qty: previous?.qty ?? 1,
      extra: previous?.extra ?? false,
      back: view === 'order' ? 'order' : 'menu',
    })
    open('meal', { id, ...category })
  }
  function close(save: boolean) {
    if (!draft) return
    if (save) {
      const { photo, index, variant, extra, qty } = draft
      const previous = index === undefined ? undefined : order.lines[index]
      const entry = line(previous?.item ?? r.products[photo], qty, variant, extra)
      if (stock.room(order, previous).limit(entry).issue) return
      r.change(entry, previous)
    }
    open(draft.back, draft.back === 'order' ? { id } : category, true)
  }
  if (invalid) return null
  if (view === 'station')
    return (
      <Station
        r={r}
        c={c}
        credit={credit}
        mode={mode}
        stock={stock}
        selected={params.get('number')}
        pick={(mode, number) => open('station', number ? { mode, number } : { mode })}
        board={() => open('board')}
      />
    )
  if (view === 'meal' && draft) return <Build r={r} stock={stock} draft={draft} update={write} close={close} />
  if (view === 'order')
    return <Review r={r} stock={stock} edit={edit} back={() => open('menu')} pay={() => open('payment', { id })} />
  if (view === 'payment')
    return (
      <Checkout
        r={r}
        stock={stock}
        back={() => open('order', { id }, true)}
        done={() => {
          write(null)
          paid()
        }}
      />
    )
  return (
    <Browse
      r={r}
      stock={stock}
      group={group}
      select={(index) => open('menu', { category: categories[index] })}
      edit={edit}
      review={() => open('order', { id })}
    />
  )
}

type Pending = { id: string; until: number }
function Kiosk({ reset }: { reset: () => void }) {
  const raw = useRegister({ kind: 'kiosk', brand: '日日堡 BUN DAY', start: 'K037', orders: initial, sequence: 38 })
  const [refunds, save] = useTillState<Refund[]>('bun.refunds', [])
  const r = { ...raw, history: raw.history.filter((s) => !refunds.some((f) => f.id === s.ticket.number)) }
  const pages = usePages(r)
  const { view, open, params } = pages
  const ops = useOperations(seeds.kiosk, r)
  const credit = credits(r, ops, raw.history, refunds, save)
  const c = useCounter(r, ops, stationTasks)
  const [pending, keep] = useTillState<Pending | null>('bun.pending', null)
  const menu = () => open('menu')
  const finish = () => {
    keep(null)
    r.show(null)
    open('menu', {}, true)
  }
  const showing = view === 'ticket' || (view === 'payment' && !!pending && pending.id === params.get('id'))
  const receipt =
    pending && pending.id === params.get('id') && pending.until > Date.now()
      ? r.history.find((s) => s.ticket.number === pending.id)
      : null
  useEffect(() => {
    if (!showing) {
      if (pending) keep(null)
      return
    }
    if (!pending || !receipt) {
      finish()
      return
    }
    const timer = window.setTimeout(finish, Math.max(0, pending.until - Date.now()))
    return () => window.clearTimeout(timer)
  }, [showing, view, pending, receipt])
  const resetAll = () => {
    open('menu', {}, true)
    reset()
  }
  function paid() {
    keep({ id: r.active, until: Date.now() + 60000 })
    open('ticket', { id: r.active }, true)
  }
  const finished: Register =
    showing && receipt && r.layer?.name !== 'reset'
      ? {
          ...r,
          layer: { name: 'receipt', receipt },
          show: finish,
        }
      : r
  return (
    <div className="pos pos-kiosk">
      <DemoBar register={r} onReturn={view === 'admin' ? menu : undefined}>
        <span>日日堡 · 台北店</span>
      </DemoBar>
      {view === 'admin' ? (
        <StoreOffice kind="kiosk" r={pages.office} ops={ops} close={menu} />
      ) : view === 'board' ? (
        <Board c={c} back={menu} station={() => open('station')} />
      ) : showing ? (
        <main className="bd-finish">
          <Brand />
          <p>請記下取餐號碼，收據將在一分鐘後關閉。</p>
        </main>
      ) : (
        <>
          <Top r={r} c={c} pages={pages} />
          <CounterView r={r} credit={credit} c={c} pages={pages} paid={paid} />
        </>
      )}
      <Dialogs r={finished} reset={resetAll} />
    </div>
  )
}

function valid(data: Record<string, unknown>) {
  const draft = data['bun.draft']
  const pending = data['bun.pending']
  const moves = data.moves
  return (
    Array.isArray(data['bun.refunds']) &&
    data['bun.refunds'].every((f) => typeof f?.id === 'string' && Number.isFinite(f.at)) &&
    !!data['counter.units'] &&
    typeof data['counter.units'] === 'object' &&
    (pending == null ||
      (typeof pending === 'object' && 'id' in pending && 'until' in pending && Number.isFinite(pending.until))) &&
    (draft == null ||
      (typeof draft === 'object' &&
        'photo' in draft &&
        Number.isInteger(draft.photo) &&
        'qty' in draft &&
        Number.isInteger(draft.qty))) &&
    (!moves || (Array.isArray(moves) && moves.every((m) => m?.item?.id && Number.isFinite(m.qty))))
  )
}

export default function KioskPage() {
  return (
    <TillSession kind="kiosk" validate={valid}>
      {(reset) => <Kiosk reset={reset} />}
    </TillSession>
  )
}
