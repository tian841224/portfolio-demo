import { useEffect, useState } from 'react'
import { description, type Line, type Receipt, type Ticket } from '../../features/pos'
import { prepKey, stationOf } from './admin/business'
import type { useOperations } from './admin/useOperations'
import { useTillState } from './TillSession'
import type { Register } from './useRegister'

type Ops = ReturnType<typeof useOperations>
export type Portion = { title: string; detail: string; lane: string }
export type Split = (line: Line) => Portion[]
export type Unit = Portion & { id: string; section: string; index: number; done: boolean }
export type Bill = {
  ticket: Ticket
  receipt: Receipt
  units: Unit[]
  complete: number
  minutes: number
  ready: boolean
  called: boolean
  collected: boolean
}

export function cafePortions(entry: Line): Portion[] {
  const lane = stationOf(entry.item.category) === 2 ? '咖啡吧' : '烘焙台'
  return [{ lane, title: entry.item.name, detail: description(entry) }]
}

export function billOf(
  receipt: Receipt,
  ops: Pick<Ops, 'called' | 'prepared' | 'collected'>,
  individual: Record<string, boolean>,
  split: Split,
  now: number,
): Bill {
  const { ticket } = receipt
  const units: Unit[] = []
  ticket.lines.forEach((entry, line) => {
    const section = prepKey(ticket, stationOf(entry.item.category))
    const portions = split(entry)
    for (let n = 0; n < entry.qty; n++) {
      portions.forEach((portion, i) => {
        const id = [ticket.number, line, n, i].join('-')
        units.push({
          ...portion,
          id,
          index: units.length + 1,
          section,
          done: !!ops.prepared[section] || !!individual[id],
        })
      })
    }
  })
  const complete = units.filter((u) => u.done).length
  const ready = complete === units.length && units.length > 0
  const collected = ops.collected.includes(ticket.number)
  const called = !collected && ready && ops.called.includes(ticket.number)
  const since = receipt.timestamp
  const minutes = since !== undefined && Number.isFinite(since) ? Math.max(0, Math.floor((now - since) / 60000)) : 0
  return { ticket, receipt, units, complete, ready, collected, called, minutes }
}

export function useCounter(r: Register, ops: Ops, split: Split = cafePortions) {
  const [marks, mark] = useTillState<Record<string, boolean>>('counter.units', {})
  const [now, tick] = useState(Date.now)
  useEffect(() => {
    const timer = window.setInterval(() => tick(Date.now()), 15000)
    return () => window.clearInterval(timer)
  }, [])
  const allowed = r.access.can('kitchen')
  const rows = r.history.filter((sale) => !sale.source).map((receipt) => billOf(receipt, ops, marks, split, now))
  const active = rows
    .filter((row) => !row.collected)
    .sort((a, b) => (a.receipt.timestamp ?? 0) - (b.receipt.timestamp ?? 0))
  const archive = rows.filter((row) => row.collected)
  const called = [...new Set(ops.called)].flatMap((number) =>
    active.filter((row) => row.ticket.number === number && row.called),
  )
  const waiting = active.filter((row) => !row.called)

  function toggle(row: Bill, target: Unit) {
    if (!allowed || row.collected) return
    const section = row.units.filter((u) => u.section === target.section)
    const prepared = { ...ops.prepared }
    const next = { ...marks }
    section.forEach((u) => {
      next[u.id] = u.id === target.id ? !u.done : u.done
    })
    if (section.every((u) => next[u.id])) {
      prepared[target.section] = row.ticket
      section.forEach((u) => delete next[u.id])
    } else delete prepared[target.section]
    if (row.called) ops.call(ops.called.filter((number) => number !== row.ticket.number))
    ops.prep(prepared)
    mark(next)
  }
  function call(row: Bill) {
    if (!allowed || !row.ready || row.collected) return
    ops.call([row.ticket.number, ...ops.called.filter((id) => id !== row.ticket.number)])
  }
  function collect(row: Bill) {
    if (!allowed || !row.called) return
    ops.collect([row.ticket.number, ...ops.collected])
  }
  function recall(row: Bill) {
    if (!allowed || !row.collected) return
    ops.collect(ops.collected.filter((id) => id !== row.ticket.number))
    ops.call(ops.called.filter((id) => id !== row.ticket.number))
  }
  return { rows, active, archive, called, waiting, toggle, call, collect, recall, allowed }
}
export type Counter = ReturnType<typeof useCounter>
