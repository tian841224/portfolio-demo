import { bibNo, price, races, runners, shuttleTimes, widths, type Departure, type Entry, type Race } from './race'

export const orderKey = 'daybreak.2027.orders.v2'
export const busSeats = 2
export const quota: Record<string, number> = { A: 1, B: 2, C: 3 }
export const methods = { card: '模擬刷卡', transfer: '稍後轉帳' }
export type Method = keyof typeof methods

export type Phase = 'pending' | 'paid' | 'collected' | 'checked' | 'expired' | 'cancelled'
export const titles: Record<Phase, string> = {
  pending: '待繳費',
  paid: '已繳費',
  collected: '已領物',
  checked: '已報到',
  expired: '逾期失效',
  cancelled: '已取消',
}
export type Pick = { km: number; runner: number; size: Entry['size']; bus: boolean; returnAt?: Departure }
export type Change =
  | { action: 'reserve'; pick: Pick; method: Method }
  | { action: 'edit'; id: number; pick: Pick }
  | { action: 'pay' | 'expire' | 'cancel'; id: number }
  | { action: 'collect' | 'check'; id: number; bib: string }
export type Order = Entry & { id: number; phase: Phase; method: Method }
export type RecordLine = { order: Order; note: string; paid: number }
export type State = { orders: Order[]; history: RecordLine[]; changes: Change[] }
export const begin = (): State => ({ orders: [], history: [], changes: [] })

export const code = (id: number) => 'DB27-' + String(id).padStart(4, '0')
export const active = (o: Order) => o.phase !== 'expired' && o.phase !== 'cancelled'
export const eligible = (o: Order) => active(o) && o.phase !== 'pending'
export const editable = (o: Order) => o.phase === 'paid' || o.phase === 'pending'
export const current = (s: State) => s.orders.filter(active)
export const paid = (s: State, id: number) => s.history.filter((v) => v.order.id === id).reduce((n, p) => n + p.paid, 0)
export const seats = (s: State, race: Race, except?: number) =>
  quota[race.prefix] - current(s).filter((o) => o.id !== except && o.race.km === race.km).length
export const coach = (s: State, except?: number) => busSeats - current(s).filter((o) => o.id !== except && o.bus).length
export const openRunner = (s: State) => runners.findIndex((_, i) => !current(s).some((o) => o.runner === i))
export const pick = (entry: Entry): Pick => ({
  km: entry.race.km,
  runner: entry.runner,
  size: entry.size,
  bus: entry.bus,
  ...(entry.bus ? { returnAt: entry.returnAt ?? '09:10' } : {}),
})

function entry(p: Pick): Entry {
  const race = races.find((r) => r.km === p.km)
  if (
    !race ||
    !Object.hasOwn(widths, p.size) ||
    typeof p.size !== 'string' ||
    !Number.isInteger(p.runner) ||
    p.runner < 0 ||
    p.runner >= runners.length ||
    typeof p.bus !== 'boolean'
  )
    throw Error('請重新選擇跑者、組別與紀念衣尺寸。')
  if (p.bus && (!p.returnAt || !shuttleTimes.includes(p.returnAt) || race.closes > p.returnAt))
    throw Error('請選擇組別關門後的回程接駁。')
  return { race, runner: p.runner, bus: p.bus, size: p.size, ...(p.bus ? { returnAt: p.returnAt } : {}) }
}

export function availability(s: State, selected: Entry, existing?: Order) {
  if (existing && !editable(existing)) return '這筆報名已無法變更。'
  if (existing && selected.runner !== existing.runner) return '已送出的報名無法更換跑者。'
  if (current(s).some((o) => o.runner === selected.runner && o.id !== existing?.id))
    return '這位跑者已有報名，請改選其他跑者。'
  if (seats(s, selected.race, existing?.id) <= 0) return selected.race.name + '名額已滿，請改選其他組別。'
  if (selected.bus && coach(s, existing?.id) <= 0) return '接駁座位已滿，請改為自行前往。'
  return ''
}

export function verify(s: State, value: string, id: number, step: 'collect' | 'check') {
  const bib = value.trim().toUpperCase()
  if (!bib) return '請輸入號碼布編號。'
  const found = s.orders.find((o) => eligible(o) && bibNo(o) === bib)
  if (!found) {
    if (s.history.some((line) => eligible(line.order) && bibNo(line.order) === bib))
      return '這個號碼已失效，請出示最新的號碼布。'
    return '查無有效號碼布，請核對編號或繳費狀態。'
  }
  if (found.id !== id) return '這是另一位跑者的號碼布，請核對跑者。'
  if (found.phase === 'checked') return '這個號碼已完成報到。'
  if (step === 'collect' && found.phase === 'collected') return '這位跑者已領取物資。'
  if (step === 'check' && found.phase !== 'collected') return '請先領取物資再報到。'
  return ''
}

function generation(s: State, selection: Entry, old?: Order) {
  if (old?.race.prefix === selection.race.prefix) return old.generation ?? 0
  return s.history.reduce((n, line) => {
    const o = line.order
    return o.race.prefix === selection.race.prefix && o.runner === selection.runner
      ? Math.max(n, 1 + (o.generation ?? 0))
      : n
  }, 0)
}

export function transact(s: State, change: Change): State {
  const store = (order: Order, note: string, amount: number): State => ({
    orders: [order, ...s.orders.filter((o) => o.id !== order.id)],
    history: [{ order, note, paid: amount }, ...s.history],
    changes: [...s.changes, change],
  })
  if (change.action === 'reserve') {
    const choice = entry(change.pick)
    const reason = availability(s, choice)
    if (reason) throw Error(reason)
    if (change.method !== 'card' && change.method !== 'transfer') throw Error('請選擇繳費方式。')
    const card = change.method === 'card'
    const order: Order = {
      ...choice,
      generation: generation(s, choice),
      id: s.orders.length + 1,
      method: change.method,
      phase: card ? 'paid' : 'pending',
    }
    return store(order, card ? '完成報名及模擬刷卡' : '保留名額，等待轉帳', card ? price(order) : 0)
  }
  const before = s.orders.find((o) => o.id === change.id)
  if (!before) throw Error('查無這筆報名。')
  switch (change.action) {
    case 'edit': {
      const next = entry(change.pick)
      const reason = availability(s, next, before)
      if (reason) throw Error(reason)
      if (
        before.race === next.race &&
        before.size === next.size &&
        before.bus === next.bus &&
        before.returnAt === next.returnAt
      )
        throw Error('目前沒有變更，請調整組別、尺寸或接駁。')
      const after: Order = {
        ...next,
        id: before.id,
        phase: before.phase,
        method: before.method,
        generation: generation(s, next, before),
      }
      const diff = before.phase === 'paid' ? price(after) - price(before) : 0
      const notes = [
        before.race === next.race ? '' : before.race.km + 'K 改 ' + next.race.km + 'K',
        before.size === next.size ? '' : '紀念衣 ' + before.size + ' 改 ' + next.size,
        before.bus !== next.bus || before.returnAt !== next.returnAt
          ? next.bus
            ? '改搭接駁，' + next.returnAt + ' 回程'
            : '取消接駁'
          : '',
      ].filter(Boolean)
      return store(after, notes.join('、'), diff)
    }
    case 'expire':
    case 'pay': {
      if (before.phase !== 'pending') throw Error('這筆報名已完成繳費或失效。')
      return change.action === 'pay'
        ? store({ ...before, phase: 'paid' }, '模擬轉帳入帳', price(before))
        : store({ ...before, phase: 'expired' }, '繳費逾期，已釋出名額', 0)
    }
    case 'cancel': {
      if (!editable(before)) throw Error('這筆報名已無法取消。')
      const refund = paid(s, before.id)
      return store(
        { ...before, phase: 'cancelled' },
        refund ? '取消報名，全額退費' : '取消保留名額',
        refund ? -refund : 0,
      )
    }
    case 'collect':
    case 'check': {
      const reason = verify(s, change.bib, before.id, change.action)
      if (reason) throw Error(reason)
      return change.action === 'collect'
        ? store({ ...before, phase: 'collected' }, '領取紀念衣、號碼布和晶片', 0)
        : store({ ...before, phase: 'checked' }, '完成起跑區報到', 0)
    }
    default:
      throw Error('無效的報名操作。')
  }
}

export function restore(raw: string | null): State {
  try {
    const changes: Change[] = JSON.parse(raw ?? 'null')
    if (!Array.isArray(changes)) return begin()
    return changes.reduce(transact, begin())
  } catch {
    return begin()
  }
}
