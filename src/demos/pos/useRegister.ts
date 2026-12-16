import { useEffect, useState } from 'react'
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
  const [orders, setOrders] = useState(setup.orders)
  const [active, select] = useState(setup.start)
  const [sequence, setSequence] = useState(setup.sequence)
  const [history, setHistory] = useState<Receipt[]>([])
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

  function openService(service: string, first: Line) {
    const id = nextTicket()
    setOrders({ ...orders, [id]: ticket(id, service, [first]) })
    select(id)
    return id
  }

  function openTable(guests: number) {
    if (order) update({ guests })
    else setOrders({ ...orders, [active]: ticket(nextTicket(), active, [], guests) })
    show(null)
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

  function settle(method: Receipt['method'], paid: number) {
    if (!order?.lines.length) return
    const time = new Date().toLocaleString('zh-TW', { hour12: false })
    const receipt = { ticket: order, paid, method, time }
    setHistory([receipt, ...history])
    leaveCurrent()
    show({ name: 'receipt', receipt })
  }

  return { kind, brand, orders, active, select, order, held, history, layer, show, basket, openBasket,
    message, left, update, change, openTable, openService, leaveCurrent, resume, settle }
}

export type Register = ReturnType<typeof useRegister>
