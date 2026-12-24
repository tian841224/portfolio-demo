import { useTillState } from './TillSession.tsx'
import { useEffect, useState } from 'react'
import { connected, ingredients, members as sampleMembers, formula, incoming, catalog, hasKitchen, type Section } from './admin/business.ts'
import { useAccess } from './admin/access.ts'
import { available, replaceLine, ticket, type Line, type Product, type Receipt, type Ticket } from '../../features/pos.ts'

type Layer =
  | { name: 'options', item: Product, previous?: Line, variant?: number }
  | { name: 'receipt', receipt: Receipt }
  | { name: 'reset' | 'clear' | 'history' | 'held' | 'discount' | 'note' | 'payment' | 'guests' }

interface Setup {
  kind: 'cafe' | 'restaurant' | 'retail' | 'kiosk' | 'salon'
  brand: string
  start: string
  orders: Record<string, Ticket>
  sequence: number
}

export function useRegister(setup: Setup) {
  const access = useAccess(setup.kind)
  const [products,setProducts]=useTillState('products', ()=>catalog(setup.kind))
  const [hidden,hide]=useTillState<number[]>('hidden', [])
  const [section, go] = useState<Section>('overview')
  const [members, setMembers] = useTillState('members', sampleMembers)
  const [devices, setDevices] = useTillState('devices', connected)
  const [methods, setMethods] = useTillState('methods', { 現金: true, 信用卡: true, 行動支付: true })
  const [recipes, setRecipes] = useTillState('recipes', ()=>formula(setup.kind))
  const [online, setOnline] = useTillState('online', ()=>incoming(setup.kind))
  const [orders, setOrders] = useTillState('orders', setup.orders)
  const [active, select] = useTillState('active', setup.start)
  const [sequence, setSequence] = useTillState('sequence', setup.sequence)
  const [history, setHistory] = useTillState<Receipt[]>('history', [])
  const [layer, show] = useState<Layer | null>(null)
  const [basket, openBasket] = useState(false)
  const [message, setMessage] = useState('')
  const { kind, brand } = setup
  const order = orders[active] as Ticket | undefined
  const held = Object.entries(orders).filter(([id]) => id !== active)
  const reserved = [...Object.values(orders), ...history.map(r => r.ticket)]
  const left = (item: Product, variant: number, previous?: Line) => available(item, variant, reserved, previous)

  useEffect(() => {
    if (!message) return
    const timeout = window.setTimeout(() => setMessage(''), 2000)
    return () => window.clearTimeout(timeout)
  }, [message])

  function update(changes: Partial<Ticket>) {
    if (order) setOrders({ ...orders, [active]: { ...order, ...changes } })
  }

  function change(entry: Line, previous?: Line) {
    if (!order || entry.qty > left(entry.item, entry.variant, previous)) return
    update({ lines: replaceLine(order.lines, entry, previous) })
    if (!previous) setMessage('已加入 ' + entry.item.name + ' × ' + entry.qty)
  }

  function nextTicket() {
    setSequence(sequence + 1)
    const prefix = { cafe: 'A', restaurant: 'A', retail: 'S', salon: 'L', kiosk: 'K' }[kind]
    return prefix + String(sequence).padStart(3, '0')
  }

  function openService(service: string, first: Line, extra: Partial<Ticket> = {}) {
    const id = nextTicket()
    setOrders({ ...orders, [id]: { ...ticket(id, service, [first]), ...extra } })
    select(id)
    return id
  }

  function openTable(guests: number) {
    if (order) update({ guests })
    else setOrders({ ...orders, [active]: ticket(nextTicket(), active, [], guests) })
    show(null)
  }

  function seat(id: string, guests: number, member?: string) {
    if (orders[id]) return
    setOrders({ ...orders, [id]: { ...ticket(nextTicket(), id, [], guests), member } })
    select(id)
  }

  function leaveCurrent(hold = false) {
    const next = { ...orders }
    if (!hold) delete next[active]
    if (kind === 'salon') {
      select(Object.keys(next)[0] ?? '')
    } else if (kind !== 'restaurant') {
      const id = nextTicket()
      next[id] = ticket(id, kind === 'retail' ? '門市' : '內用')
      select(id)
    }
    setOrders(next)
    openBasket(false)
    if (hold) setMessage('已暫存 #' + order?.number)
  }

  function resume(id: string) {
    if (!order?.lines.length) {
      const next = { ...orders }
      delete next[active]
      setOrders(next)
    }
    select(id)
    show(null)
    setMessage(order?.lines.length ? '已對調目前訂單與暫存單' : '已取回 #' + id)
  }

  function record(sale: Omit<Receipt, 'time'>, at = new Date()) {
    const time = at.toLocaleString('zh-TW', { hour12: false })
    const usage = hasKitchen(kind) ? ingredients(sale.ticket, recipes) : undefined
    const receipt = { ...sale, time, timestamp: at.getTime(), usage, clerk: access.user }
    setHistory(list => [receipt, ...list])
    return receipt
  }

  function settle(method: Receipt['method'], paid: number, member?: string, invoice?: string, rate?:number) {
    if (!order?.lines.length) return
    const receipt = record({ ticket: {...order,rate}, paid, method, member, invoice })
    leaveCurrent()
    show({ name: 'receipt', receipt })
  }

  return { access, products, setProducts, hidden, hide, setOrders, section, go, members, setMembers, devices, setDevices, recipes, setRecipes, methods, setMethods,
    online, setOnline, seat, record, kind, brand, orders, active, select, order, held, history, layer, show, basket, openBasket,
    message, left, update, change, openTable, openService, leaveCurrent, resume, settle }
}

export type Register = ReturnType<typeof useRegister>
