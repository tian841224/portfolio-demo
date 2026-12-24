import { useEffect, useId, useRef, useState } from 'react'
import {
  LayoutGrid,
  Rows3,
  Plus,
  Store,
  CookingPot,
  History,
  PanelsTopLeft,
  PauseCircle,
  Coffee,
  Menu as MenuIcon,
  Monitor,
  Check,
} from 'lucide-react'
import { line, money, ticket } from '../../../features/pos'
import { Basket } from '../Basket'
import { Clock, DemoBar, NoResults, Photo, SearchField } from '../Common'
import { Dialogs } from '../Dialogs'
import { useRegister, type Register } from '../useRegister'
import { StoreOffice } from '../admin/BackOffice'
import { useOperations } from '../admin/useOperations'
import { seeds } from '../admin/data'
import { useCounter } from '../counter'
import { TillSession, useTillState } from '../TillSession'
import { useTillPath } from '../useTillPath'
import { Bar, Clear, Display, Ledger, type Removed } from './counter'
import { items } from './menu'
import './cafe.css'

const opening = {
  A028: ticket('A028', '內用', [line(items[0], 1, 0, true), line(items[3], 2), line(items[2], 1, 1)]),
  A027: ticket('A027', '外帶', [line(items[1]), line(items[8])]),
}
const views = ['till', 'bar', 'display', 'history', 'admin'] as const
const lanes = ['全部', '咖啡吧', '烘焙台', '待取餐', '已取餐'] as const
const tracks = ['all', 'coffee', 'bakery', 'called', 'archive']
const sections = ['全部', '咖啡', '非咖啡', '烘焙', '甜點']

function Mark() {
  return (
    <span className="hb-brand" aria-label="日隅 hibi">
      <svg viewBox="0 0 40 40" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.25">
        <path d="M1 29h38M5 35h30M10 23a10 10 0 0 1 20 0" />
        {Array.from({ length: 9 }, (_, i) => (
          <path key={i} d="M20 3v6" transform={'rotate(' + (i - 4) * 22.5 + ' 20 23)'} />
        ))}
      </svg>
      hibi
    </span>
  )
}

function Menu({ r }: { r: Register }) {
  const prefix = useId()
  const [group, filter] = useTillState('counter.group', '全部')
  const [list, layout] = useTillState('counter.list', false)
  const [query, search] = useState('')
  const visible = r.products.filter(
    (p) => !r.hidden.includes(p.photo) && (group === '全部' || p.category === group) && p.name.includes(query.trim()),
  )
  function all() {
    filter('全部')
    search('')
  }
  return (
    <main className="pos-work">
      <section className="hb-menu" aria-label="點餐台">
        <div className="hb-menu-tools">
          <div className="hb-location">
            <Store size={17} />
            <h1>日隅咖啡</h1>
            <span>大安店</span>
          </div>
          <SearchField value={query} set={search} placeholder="搜尋餐點" />
          <div className="hb-arrange">
            <button aria-label="照片選單" aria-pressed={!list} onClick={() => layout(false)}>
              <LayoutGrid size={19} />
            </button>
            <button aria-label="清單選單" aria-pressed={list} onClick={() => layout(true)}>
              <Rows3 size={20} />
            </button>
          </div>
        </div>
        <div className="hb-groups" role="group" aria-label="餐點分類">
          {sections.map((name) => (
            <button key={name} onClick={() => filter(name)} aria-pressed={name === group}>
              {name}
            </button>
          ))}
        </div>
        {visible.length ? (
          <div className="hb-items" data-list={list} key={group + query + list}>
            {visible.map((item) => {
              const qty = r.order!.lines.reduce((sum, l) => sum + (l.item.photo === item.photo ? l.qty : 0), 0)
              const variant = item.variants[0][0]
              const recipe = list ? item.variants.map((o) => o[0]).join(' / ') : ''
              const label = [item.name, recipe, money(item.price)].filter(Boolean).join(' ')
              const quick = '快速加入' + item.name + ' ' + variant + ' ' + money(item.price)
              return (
                <div key={item.photo} className="hb-product" data-active={qty > 0}>
                  <button
                    className="hb-custom"
                    aria-label={label}
                    aria-describedby={qty ? prefix + item.photo : undefined}
                    onClick={() => r.show({ name: 'options', item })}
                  >
                    <Photo item={item} />
                    <span className="hb-caption">
                      <b>{item.name}</b>
                      {list && <small>{recipe}</small>}
                      <strong>{money(item.price)}</strong>
                    </span>
                  </button>
                  {!!qty && (
                    <b className="hb-count" key={qty} id={prefix + item.photo}>
                      <Check size={13} />
                      <span>已選</span>
                      {qty}
                      <span>件</span>
                    </b>
                  )}
                  <button className="hb-quick" title={quick} aria-label={quick} onClick={() => r.change(line(item))}>
                    <Plus size={19} />
                  </button>
                </div>
              )
            })}
          </div>
        ) : (
          <NoResults clear={all} />
        )}
      </section>
      <Basket r={r} />
    </main>
  )
}

function Cafe({ reset }: { reset: () => void }) {
  const r = useRegister({ kind: 'cafe', brand: '日隅 hibi', start: 'A028', orders: opening, sequence: 29 })
  const path = useTillPath(r, views)
  const ops = useOperations(seeds.cafe, r)
  const c = useCounter(r, ops)
  const [removed, keep] = useTillState<Removed[]>('counter.removed', [])
  const { view, open, admin } = path
  const line = tracks.indexOf(path.params.get('lane') ?? '')
  const lane = lanes[line] ?? '全部'
  const [expanded, show] = useState(false)
  const extra = useRef<HTMLDivElement>(null)
  const cashier = () => open('till')
  const bar = () => open('bar')
  const board = () => open('display')
  const restricted = (view === 'bar' || view === 'display') && !c.allowed
  useEffect(() => {
    if (restricted || (view === 'bar' && path.params.has('lane') && line < 0))
      open(restricted ? 'till' : 'bar', {}, true)
  }, [view, restricted, line])
  useEffect(() => {
    show(false)
  }, [view, r.layer])
  useEffect(() => {
    if (!expanded) return
    function close(e: PointerEvent) {
      if (!extra.current?.contains(e.target as Node)) show(false)
    }
    function escape(e: KeyboardEvent) {
      if (e.key === 'Escape') show(false)
    }
    window.addEventListener('pointerdown', close)
    window.addEventListener('keydown', escape)
    return () => {
      window.removeEventListener('pointerdown', close)
      window.removeEventListener('keydown', escape)
    }
  }, [expanded])

  const clear = () => {
    open('till', {}, true)
    reset()
  }
  return (
    <div className="pos pos-cafe">
      <DemoBar register={r} onReturn={view === 'admin' ? cashier : undefined}>
        <span>日隅咖啡 · 大安店</span>
      </DemoBar>
      {view !== 'admin' && view !== 'display' && (
        <header className="hb-head">
          <Mark />
          <nav aria-label="櫃台功能">
            <button aria-current={view === 'till' ? 'page' : undefined} onClick={cashier}>
              <Coffee size={18} />
              點餐台
            </button>
            {view === 'till' && (
              <button onClick={() => r.show({ name: 'held' })}>
                <PauseCircle size={18} />
                暫存單{!!r.held.length && <b>{r.held.length}</b>}
              </button>
            )}
            {c.allowed && (
              <button aria-current={view === 'bar' ? 'page' : undefined} onClick={bar}>
                <CookingPot size={18} />
                製作台{!!c.active.length && <b>{c.active.length}</b>}
              </button>
            )}
            <div className="hb-more" ref={extra} data-open={expanded}>
              <button
                className="hb-toggle"
                aria-expanded={expanded}
                aria-label="更多功能"
                onClick={() => show(!expanded)}
              >
                <MenuIcon size={19} />
              </button>
              <div>
                {c.allowed && view !== 'bar' && (
                  <button onClick={board}>
                    <Monitor size={17} />
                    取餐看板
                  </button>
                )}
                <button aria-current={view === 'history' ? 'page' : undefined} onClick={() => open('history')}>
                  <History size={18} />
                  交易紀錄
                </button>
                <button onClick={() => admin()}>
                  <PanelsTopLeft size={18} />
                  後台管理
                </button>
              </div>
            </div>
          </nav>
          <span className="hb-operator">
            <Clock />
            <b>{r.access.user}</b>
          </span>
        </header>
      )}
      {view === 'admin' && <StoreOffice r={path.office} ops={ops} kind="cafe" close={cashier} />}
      {view === 'till' && <Menu r={r} />}
      {view === 'bar' && c.allowed && (
        <Bar
          r={r}
          c={c}
          lane={lane}
          screen={board}
          select={(lane) => open('bar', { lane: tracks[lanes.findIndex((name) => name === lane)] })}
        />
      )}
      {view === 'display' && c.allowed && <Display c={c} back={bar} />}
      {view === 'history' && <Ledger r={r} c={c} removed={removed} settle={() => admin('settlement')} />}
      {r.layer?.name === 'clear' ? (
        <Clear r={r} remove={(loss) => keep([loss, ...removed])} />
      ) : (
        <Dialogs r={r} reset={clear} />
      )}
    </div>
  )
}

function validCafe(data: Record<string, unknown>) {
  const removed = data['counter.removed']
  const units = data['counter.units']
  return (
    Array.isArray(removed) &&
    removed.every(
      (r) =>
        typeof r?.time === 'string' &&
        typeof r?.reason === 'string' &&
        typeof r?.ticket?.number === 'string' &&
        Array.isArray(r.ticket.lines),
    ) &&
    !!units &&
    typeof units === 'object' &&
    Object.values(units).every((v) => typeof v === 'boolean')
  )
}

export default function CafePage() {
  return (
    <TillSession kind="cafe" validate={validCafe}>
      {(reset) => <Cafe reset={reset} />}
    </TillSession>
  )
}
