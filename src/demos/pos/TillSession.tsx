import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { useLocation } from 'react-router'

import type { Kind } from './admin/data'
import type { Product } from '../../features/pos'

type Data = Record<string, unknown>
const record = (v: unknown): v is Data => !!v && typeof v === 'object' && !Array.isArray(v)
function product(v: unknown): v is Product {
  return (
    record(v) &&
    typeof v.name === 'string' &&
    Number.isFinite(v.photo) &&
    Number.isFinite(v.price) &&
    typeof v.category === 'string' &&
    Array.isArray(v.variants) &&
    v.variants.length > 0 &&
    v.variants.every((o) => Array.isArray(o) && typeof o[0] === 'string' && Number.isFinite(o[1]))
  )
}
function ticket(v: unknown) {
  return (
    record(v) &&
    typeof v.number === 'string' &&
    typeof v.service === 'string' &&
    typeof v.note === 'string' &&
    Number.isFinite(v.discount) &&
    Array.isArray(v.lines) &&
    v.lines.every(
      (l) =>
        record(l) &&
        product(l.item) &&
        typeof l.variant === 'number' &&
        !!l.item.variants[l.variant] &&
        typeof l.qty === 'number' &&
        Number.isInteger(l.qty) &&
        l.qty > 0 &&
        typeof l.extra === 'boolean',
    )
  )
}

// Check linked records as one unit. A partially restored register could charge the wrong receipt.
function snapshot(v: unknown, kind: Kind): v is Data {
  if (!record(v) || v.version !== 1 || v.kind !== kind) return false
  const { history, orders, active, products, user, staff, matrix } = v
  if (!record(orders) || !Object.values(orders).every(ticket) || typeof active !== 'string') return false
  if (kind !== 'restaurant' && kind !== 'salon' && !Object.hasOwn(orders, active)) return false
  if (!Array.isArray(products) || !products.length || !products.every(product)) return false
  if (
    !Array.isArray(history) ||
    !history.every(
      (s) =>
        record(s) &&
        ticket(s.ticket) &&
        Number.isFinite(s.paid) &&
        Number.isFinite(s.timestamp) &&
        typeof s.time === 'string' &&
        typeof s.method === 'string',
    )
  )
    return false
  if (
    !Array.isArray(staff) ||
    !staff.some((pair) => Array.isArray(pair) && pair[0] === user) ||
    !record(matrix) ||
    !staff.every((pair) => Array.isArray(pair) && Array.isArray(matrix[pair[1]]))
  )
    return false
  if (!Number.isInteger(v.sequence) || !record(v.prepared) || !Object.values(v.prepared).every(ticket)) return false
  return (
    ['hidden', 'collected', 'called', 'members', 'online', 'closings'].every((key) => Array.isArray(v[key])) &&
    ['methods', 'recipes', 'devices'].every((key) => record(v[key]))
  )
}

type Validate = (data: Data) => boolean

// Only cashiers that opt in share a snapshot. Other POS demos continue to use local component state.
function till(key: string | undefined, kind: Kind, validate?: Validate) {
  let data: Data = { version: 1, kind }
  try {
    if (key) {
      const saved = JSON.parse(sessionStorage.getItem(key) ?? 'null')
      if (snapshot(saved, kind) && (!validate || validate(saved))) data = saved
    }
  } catch {
    // This demo remains usable in browsers that block session storage.
  }
  let queued = false
  function save(name: string, value: unknown) {
    if (!key) {
      data[name] = value
      return
    }
    data[name] = value
    if (queued) return
    queued = true
    queueMicrotask(() => {
      queued = false
      if (key) {
        try {
          sessionStorage.setItem(key, JSON.stringify(data))
        } catch {
          /* In-memory mode. */
        }
      }
    })
  }
  function clear() {
    if (key) {
      try {
        sessionStorage.removeItem(key)
      } catch {
        /* In-memory mode. */
      }
      key = undefined
    }
  }
  return { data, save, clear }
}

const Till = createContext<ReturnType<typeof till> | null>(null)

export function TillSession({
  kind,
  children,
  validate,
}: {
  kind: Kind
  validate?: Validate
  children: (reset: () => void) => ReactNode
}) {
  const { pathname } = useLocation()
  const key = pathname === '/demos/pos/' + kind ? 'pos.' + kind + '.session.1' : undefined
  const [{ memory, epoch }, replace] = useState(() => ({ memory: till(key, kind, validate), epoch: 0 }))
  function reset() {
    memory.clear()
    replace({ memory: till(key, kind, validate), epoch: epoch + 1 })
  }
  return (
    <Till.Provider key={epoch} value={memory}>
      {children(reset)}
    </Till.Provider>
  )
}

export function useTillState<T>(name: string, initial: T | (() => T)) {
  const memory = useContext(Till)
  const state = useState<T>(() => {
    if (memory && Object.hasOwn(memory.data, name)) return memory.data[name] as T
    return typeof initial === 'function' ? (initial as () => T)() : initial
  })
  const [value] = state
  useEffect(() => {
    memory?.save(name, value)
  }, [name, value, memory])
  return state
}
