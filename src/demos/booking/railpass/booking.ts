import {
  cost,
  count,
  departed,
  initialSearch,
  money,
  preferences,
  reserve,
  timetable,
  unavailable,
  validSearch,
  type Search,
  type Ticket,
  type Train,
} from './timetable'

export type Pick = { code: string; preference: string; seats: string[] }
export type Draft = { query: Search; legs: Pick[]; change?: { id: number; revision: number } }
export type Event = {
  ticket: Ticket
  revision: number
  kind: '訂票' | '改票' | '退票'
  amount: number
  at: number
  payment: string
}
export type Ledger = { draft: Draft; history: Event[] }
export const storageKey = 'railpass.journeys.v2'
export const newDraft = (query = initialSearch()): Draft => ({ query, legs: [] })
export const newBook = (): Ledger => ({ draft: newDraft(), history: [] })
export const current = (events: Event[], id: number) => events.find((e) => e.ticket.id === id)
export function journeys(history: Event[]) {
  const all = new Map<number, Event>()
  for (const e of history) if (!all.has(e.ticket.id)) all.set(e.ticket.id, e)
  return [...all.values()]
}
export function editing(history: Event[], draft: Draft) {
  const change = draft.change
  if (!change) return
  const e = current(history, change.id)
  if (e && e.revision === change.revision && e.kind !== '退票') return e
}
export function runs({ draft, history }: Ledger, out?: Train) {
  const exclude = editing(history, draft)
  const active = journeys(history)
    .filter((e) => e.kind !== '退票' && e !== exclude)
    .map((e) => e.ticket)
  return timetable(draft.query, active, out)
}
export function automatic(train: Train, query: Search, preference = preferences[0]): Pick {
  return { code: train.code, preference, seats: reserve([train], count(query), preference)[0].seats }
}

export function resolve(book: Ledger, now: number) {
  const { query, legs } = book.draft
  if (!validSearch(query, now)) return []
  const selected: Train[] = []
  for (const pick of legs) {
    if (selected.length >= (query.round ? 2 : 1)) break
    const run = runs(book, selected[0]).find((train) => train.code === pick.code)
    if (!run || unavailable(run, count(query), now, selected[0])) break
    selected.push(run)
  }
  return selected
}
export function allocated(book: Ledger, now: number) {
  const { legs, query } = book.draft
  const trains = resolve(book, now)
  if (trains.length !== (query.round ? 2 : 1) || legs.length !== trains.length) return
  for (const [i, train] of trains.entries()) {
    const seats = legs[i].seats
    if (
      !Array.isArray(seats) ||
      seats.length !== count(query) ||
      new Set(seats).size !== seats.length ||
      !seats.every((id) => train.seats.includes(id))
    )
      return
  }
  return trains.map((t, i) => ({ ...t, seats: [...legs[i].seats] }))
}
export const settlement = (amount: number) =>
  amount < 0 ? '退回 ' + money(-amount) : amount > 0 ? '補收 ' + money(amount) : '無差額'

export function issue(book: Ledger, now: number, payment = '示範信用卡'): Ledger {
  const { draft, history } = book
  const legs = allocated(book, now)
  if (!legs) throw new Error('車次或座位已不可訂，請重新查詢。')
  const original = editing(history, draft)
  if (draft.change && (!original || departed(original.ticket.legs[0], now)))
    throw new Error('原車票已失效或已發車，無法變更。')
  if (
    original &&
    original.ticket.search.adults === draft.query.adults &&
    original.ticket.legs.length === legs.length &&
    legs.every((l, i) => {
      const old = original.ticket.legs[i]
      return (
        old.code === l.code &&
        old.day === l.day &&
        old.from === l.from &&
        old.to === l.to &&
        old.seats.join() === l.seats.join()
      )
    })
  )
    throw new Error('新行程及席位與原票相同，請改選班次或座位。')
  const ticket: Ticket = {
    id: original?.ticket.id ?? 3187 + history.filter((e) => e.kind === '訂票').length,
    search: { ...draft.query },
    legs,
    preference: draft.legs.map((l) => l.preference).join('/'),
  }
  const entry: Event = {
    ticket,
    payment,
    at: now,
    revision: (original?.revision ?? 0) + 1,
    kind: original ? '改票' : '訂票',
    amount: cost(legs) - cost(original?.ticket.legs ?? []),
  }
  return { history: [entry, ...history], draft: newDraft(draft.query) }
}

export function cancel(book: Ledger, id: number, revision: number, now: number): Ledger {
  const e = current(book.history, id)
  if (!e || e.kind === '退票' || e.revision !== revision || departed(e.ticket.legs[0], now))
    throw new Error('這筆車票已變更、已退票或已發車。')
  const credit: Event = {
    ...e,
    at: now,
    revision: revision + 1,
    kind: '退票',
    payment: '原路退回',
    amount: -cost(e.ticket.legs),
  }
  return { history: [credit, ...book.history], draft: book.draft.change?.id === id ? newDraft() : book.draft }
}

function validPick(p: Pick) {
  return (
    p &&
    typeof p.code === 'string' &&
    typeof p.preference === 'string' &&
    Array.isArray(p.seats) &&
    p.seats.length <= 4 &&
    p.seats.every((id) => typeof id === 'string')
  )
}
export function loadBook(): Ledger {
  try {
    const raw: Ledger = JSON.parse(sessionStorage.getItem(storageKey) ?? 'null')
    if (!raw || !Array.isArray(raw.history)) return newBook()
    // Rebuild issued orders from their original request, ignoring any cached
    // fare or seat counts that may have been stored by a previous version.
    let book = newBook()
    for (const e of [...raw.history].reverse()) {
      const { ticket: t, revision, at } = e
      if (typeof e.payment !== 'string' || !Number.isSafeInteger(at) || !Number.isInteger(revision))
        return newBook()
      if (e.kind === '退票') book = cancel(book, t.id, revision - 1, at)
      else {
        const preferences = t.preference.split('/')
        const legs = t.legs.map((l, i) => ({ code: l.code, seats: l.seats, preference: preferences[i] }))
        if (!legs.every(validPick)) return newBook()
        const change = e.kind === '改票' ? { id: t.id, revision: revision - 1 } : undefined
        book = issue({ ...book, draft: { query: t.search, legs, change } }, at, e.payment)
      }
      if (book.history[0].ticket.id !== t.id || book.history[0].revision !== revision) return newBook()
    }
    const { draft } = raw
    const now = Date.now()
    if (
      !draft ||
      !validSearch(draft.query, now) ||
      !Array.isArray(draft.legs) ||
      !draft.legs.every(validPick) ||
      (draft.change && !editing(book.history, draft))
    )
      return { ...book, draft: newDraft() }
    const restored = { ...book, draft }
    const trains = resolve(restored, now)
    return {
      ...book,
      draft: {
        ...draft,
        legs: draft.legs.slice(0, trains.length).map((p, i) => ({
          ...p,
          seats: [...new Set(p.seats.filter((seat) => trains[i].seats.includes(seat)))].slice(
            0,
            count(draft.query),
          ),
        })),
      },
    }
  } catch {
    return newBook()
  }
}
