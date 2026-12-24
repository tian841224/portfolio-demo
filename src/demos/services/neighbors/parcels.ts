import {
  cells,
  couriers,
  expiredReasons,
  grantHours,
  homes,
  localDay,
  mark,
  parcelCode,
  receipt,
  requireThat,
  services,
  stamp,
  valid,
  type Estate,
  type Parcel,
  type Share,
} from './model'

export type ParcelChange =
  | { type: 'receive'; unit: number; kind: number; courier: number; cell: string }
  | { type: 'move'; id: number; cell: string }
  | { type: 'grant'; id: number; unit: number; friend: number; hours: number }
  | { type: 'revoke'; id: number; unit: number; key: string }
  | { type: 'collect'; id: number; picker: number; code: string }
  | { type: 'return'; id: number; reason: number }
  | { type: 'remind'; id: number }

export const pending = (s: Estate, unit?: number) =>
  s.parcels.filter((p) => !p.closed && (unit === undefined || unit === p.unit))
export const deadline = (p: Parcel) => p.at + services[p.type].limit
export const urgent = (s: Estate, p: Parcel) => !p.closed && s.now >= deadline(p)
export const byPriority = (a: Parcel, b: Parcel) => deadline(a) - deadline(b) || a.id - b.id
export const owner = (p: Parcel) => homes[p.unit]
export const friendName = (p: Parcel, to: number) => owner(p).friends[to]
export const pickupName = (p: Parcel, i: number) => (i === -1 ? owner(p).name : friendName(p, i))
export const activeShare = (s: Estate, p: Parcel) =>
  p.shares.find((q) => !p.closed && q.revoked === undefined && q.until > s.now)
export const shareStatus = (s: Estate, p: Parcel, q: Share) =>
  q.revoked !== undefined ? '已撤回' : p.closed ? '已結束' : s.now >= q.until ? '已到期' : '有效'
export const stock = (s: Estate, cell: string) => s.parcels.find((p) => p.cell === cell && !p.closed)
export const emptyCells = (s: Estate, type: number) => cells(type).filter((k) => !stock(s, k))
export const mayRemind = (s: Estate, p: Parcel) =>
  !p.closed && (p.reminded === undefined || localDay(p.reminded) !== localDay(s.now))
export const parcelStatus = (s: Estate, p: Parcel) =>
  p.closed ? (p.closed.picker ? '已簽收' : '已退回') : urgent(s, p) ? '已逾時' : '待領取'
export const carrier = (p: Parcel) => couriers[p.courier].name
export function dueLabel(s: Estate, p: Parcel) {
  if (p.closed) return stamp(p.closed.at) + ' ' + (p.closed.picker ? p.closed.picker + ' 已領取' : '已退回')
  const delta = deadline(p) - s.now
  if (delta <= 0) return delta === 0 ? '已到提醒時間' : '已逾時 ' + -delta + ' 小時'
  if (p.type === 1 || delta < 24) return '還有 ' + delta + ' 小時'
  return stamp(deadline(p)) + ' 前領取'
}
export function handoffIssue(s: Estate, p: Parcel, who: number, code: string): string {
  if (p.closed) return '這件已' + (p.closed.picker ? '簽收' : '退回') + '，所有憑證都已失效。'
  const home = owner(p)
  if (who !== -1 && !valid(home.friends, who)) return '請先確認現場領件人。'
  if (typeof code !== 'string' || !/^\d{6}$/.test(code)) return '請輸入六位數領件碼。'
  if (code === receipt(p.id)) return who === -1 ? '' : '這是住戶本人的領件碼，代領請出示專用憑證。'
  const grant = p.shares.find((g) => g.key === code)
  if (!grant) return '領件碼與這件包裹不符，請重新核對。'
  if (grant.revoked !== undefined) return '住戶已撤回這份代領授權，舊憑證不能使用。'
  if (s.now >= grant.until) return '代領授權已到期，請住戶重新授權。'
  if (grant.to !== who) return '代領人與這份授權不符，請確認現場身分。'
  return ''
}
export function changePackage(s: Estate, act: ParcelChange) {
  const at = s.now
  if (act.type === 'receive') {
    const { unit, kind, courier, cell } = act
    requireThat(valid(homes, unit) && valid(services, kind) && valid(couriers, courier), '請核對戶別、類型與配送單位。')
    requireThat(couriers[courier].types.includes(kind), '配送單位不提供此類型的寄送。')
    requireThat(emptyCells(s, kind).includes(cell), '櫃格已使用或保管類型不符，請重選。')
    const id = s.parcels[0].id + 1
    s.parcels.unshift({
      id,
      unit,
      type: kind,
      courier,
      cell,
      at,
      shares: [],
      trail: [mark(at, '管理室代收，放在 ' + cell)],
    })
    return
  }
  const p = s.parcels.find((p) => p.id === act.id)
  requireThat(p, '沒有這件包裹。')
  requireThat(!p.closed, '這件包裹已結束保管。')
  if ('unit' in act) requireThat(p.unit === act.unit, '只有本戶可以管理代領授權。')
  switch (act.type) {
    case 'move': {
      requireThat(emptyCells(s, p.type).includes(act.cell), '請選擇相同保管類型的空格。')
      p.trail.push(mark(at, '管理室移櫃 · ' + p.cell + ' → ' + act.cell))
      p.cell = act.cell
      return
    }
    case 'grant': {
      requireThat(valid(owner(p).friends, act.friend) && grantHours.includes(act.hours), '請選擇代領人與有效期限。')
      requireThat(!activeShare(s, p), '此件已有授權。需先撤回才能換人。')
      const until = at + act.hours
      const key = String(398100 + ++s.serial)
      p.shares.unshift({ to: act.friend, key, until, at })
      p.trail.push(mark(at, '授權 ' + friendName(p, act.friend) + ' 代領，至 ' + stamp(until)))
      return
    }
    case 'revoke': {
      const q = activeShare(s, p)
      requireThat(q && act.key === q.key, '原授權已經失效。')
      q.revoked = at
      p.trail.push(mark(at, '撤回 ' + friendName(p, q.to) + ' 的代領授權'))
      return
    }
    case 'collect': {
      const why = handoffIssue(s, p, act.picker, act.code)
      requireThat(!why, why)
      const picker = pickupName(p, act.picker)
      p.closed = { at, picker }
      p.trail.push(mark(at, '管理室交付 · ' + picker + (act.picker === -1 ? ' 本人簽收' : ' 代領簽收')))
      return
    }
    case 'return': {
      requireThat(valid(expiredReasons, act.reason), '請選擇退回原因。')
      if (act.reason === 1) requireThat(urgent(s, p), '尚未逾期，請使用正確的退回原因。')
      p.closed = { at, reason: act.reason }
      p.trail.push(mark(at, '管理室退回 · ' + expiredReasons[act.reason]))
      return
    }
    case 'remind': {
      requireThat(mayRemind(s, p), '今天已提醒過，請等明天再操作。')
      p.reminded = at
      p.trail.push(mark(at, '管理室提醒住戶盡快取件'))
      return
    }
    default:
      throw Error('不支援此包裹操作。')
  }
}

export type PickFilter = 'pending' | 'urgent' | 'closed' | 'all'
export function searchParcels(s: Estate, term: string, mode: PickFilter, type: number) {
  const normalize = (v: string) => v.replace(/[ -]+/g, '').toLowerCase()
  const key = normalize(term)
  return s.parcels
    .filter((p) => {
      if (type !== -1 && type !== p.type) return false
      if ((mode === 'pending' && p.closed) || (mode === 'urgent' && !urgent(s, p)) || (mode === 'closed' && !p.closed))
        return false
      const h = owner(p)
      return [p.cell, parcelCode(p.id), h.key, h.name, h.label, carrier(p)].some((text) =>
        normalize(text).includes(key),
      )
    })
    .sort(
      (a, b) =>
        Number(!!a.closed) - Number(!!b.closed) ||
        (a.closed && b.closed ? b.closed.at - a.closed.at : byPriority(a, b)),
    )
}
