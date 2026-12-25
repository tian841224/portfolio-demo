import { useRef, useState } from 'react'
import { Boxes, History, PanelsTopLeft, PauseCircle, ShoppingBag, UserRound } from 'lucide-react'
import { replaceLine, totals } from '../../../features/pos'
import { Basket } from '../Basket'
import { Clock, DemoBar } from '../Common'
import { Dialogs } from '../Dialogs'
import { StoreOffice } from '../admin/BackOffice'
import { seeds } from '../admin/data'
import { useOperations } from '../admin/useOperations'
import { TillSession, useTillState } from '../TillSession'
import { useRegister, type Register } from '../useRegister'
import { useTillPath } from '../useTillPath'
import { inventory, catalog, initial, validate, type Movement, type Transfer } from './inventory'
import { Counter, Stock } from './Counter'
import { AfterSales } from './AfterSales'
import './retail.css'

const views = ['sales', 'stock', 'history', 'admin'] as const
function useDesk() {
  const base = useRegister({
    kind: 'retail',
    brand: 'OUTLINE',
    start: 'S108',
    orders: initial,
    sequence: 109,
  })
  const ops = useOperations(seeds.retail, base)
  const [rows, transfer] = useTillState<Transfer[]>('outTransfers', [])
  const [moves, manual] = useTillState<Movement[]>('outMoves', [])
  const stock = inventory(base.orders, base.history, rows, moves)
  const [notice, say] = useState('')
  const locked = useRef('')
  const change: Register['change'] = (entry, previous) => {
    if (
      !base.order ||
      !Number.isInteger(entry.qty) ||
      entry.qty < 0 ||
      entry.qty > stock.left(entry.item, entry.variant, previous)
    )
      return
    base.update({ lines: replaceLine(base.order.lines, entry, previous) })
    if (!previous)
      say(
        '已加入 ' +
          entry.item.name +
          ' ' +
          entry.item.color +
          ' ' +
          entry.item.variants[entry.variant][0],
      )
  }
  const settle: Register['settle'] = (method, paid, member, invoice) => {
    const sale = base.order
    if (!sale?.lines.length || sale.number === locked.current || paid < totals(sale).total) return
    locked.current = sale.number
    base.settle(method, paid, member, invoice)
  }
  const r: Register = { ...base, change, left: stock.left, settle }
  const route = useTillPath(r, views)
  const sell = () => route.open('sales')
  const find = (code: string) => route.open('stock', { sku: code })
  const after = (sale?: string) => route.open('history', sale ? { sale } : {})
  return { ...route, r, notice, rows, transfer, ops, stock, sell, find, after, manual }
}
export type Desk = ReturnType<typeof useDesk>
function Retail({ reset }: { reset: () => void }) {
  const desk = useDesk()
  const { r, view, admin, stock, sell, find, after } = desk
  const pending = desk.rows.filter((row) => row.state === '調貨中').length
  return (
    <div className="pos pos-retail">
      <DemoBar register={r} onReturn={view === 'admin' ? sell : undefined} />
      <StoreOffice
        kind="retail"
        ops={desk.ops}
        r={desk.office}
        visible={view === 'admin'}
        close={sell}
        supply={{
          items: catalog.map((s) => s.stock),
          moves: stock.moves,
          reserved: (id: string) => stock.index[id]?.held || 0,
          save: desk.manual,
        }}
      />
      {view !== 'admin' && (
        <>
          <header className="ot-mast">
            <div>
              <svg viewBox="0 0 48 42" fill="none" aria-hidden="true">
                <path d="M19 5H43L29 37H5Z" stroke="currentColor" strokeWidth="5" />
                <path d="M31 5L17 37" stroke="currentColor" strokeWidth="5" />
              </svg>
              <strong>OUTLINE</strong>
              <span>台北店</span>
            </div>
            <nav aria-label="門市功能">
              <button aria-pressed={view === 'sales'} onClick={sell}>
                <ShoppingBag />
                銷售
              </button>
              <button aria-pressed={view === 'stock'} onClick={() => find('470013')}>
                <Boxes />
                <span>
                  <span className="ot-stock-extra">查庫存與</span>調貨
                </span>
                {pending > 0 && <b>{pending}</b>}
              </button>
              <button onClick={() => r.show({ name: 'held' })}>
                <PauseCircle />
                暫存單{r.held.length > 0 && <b>{r.held.length}</b>}
              </button>
              <button aria-pressed={view === 'history'} onClick={() => after()}>
                <History />
                交易紀錄
              </button>
              <button className="pos-open-admin" onClick={() => admin('overview')}>
                <PanelsTopLeft />
                後台管理
              </button>
            </nav>
            <span>
              <UserRound size={16} />
              {r.access.user}
            </span>
            <Clock />
          </header>
          {view === 'sales' ? (
            <main className="pos-work">
              <Counter desk={desk} />
              <Basket r={r} />
              <span className="ot-live" role="status">
                {desk.notice}
              </span>
            </main>
          ) : view === 'stock' ? (
            <Stock desk={desk} />
          ) : (
            <AfterSales desk={desk} />
          )}
        </>
      )}
      <Dialogs
        r={{
          ...r,
          resume: (id) => {
            r.resume(id)
            sell()
          },
        }}
        reset={() => {
          desk.open('sales', {}, true)
          reset()
        }}
      />
    </div>
  )
}
export default function RetailPage() {
  return (
    <TillSession kind="retail" validate={validate}>
      {(reset) => <Retail reset={reset} />}
    </TillSession>
  )
}
