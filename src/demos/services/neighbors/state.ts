import { initial, requireThat, type Estate } from './model'
import { changePackage, type ParcelChange } from './parcels'
import { changeFacility, type FacilityChange } from './rooms'

export type Change = ParcelChange | FacilityChange
const packageTypes = ['receive', 'grant', 'revoke', 'move', 'collect', 'return', 'remind']
function replay(s: Estate, a: Change) {
  requireThat(a && typeof a === 'object', '請確認操作。')
  if (packageTypes.includes(a.type)) changePackage(s, a as ParcelChange)
  else changeFacility(s, a as FacilityChange)
}

// Apply each transition on a fresh snapshot, so partial handoffs cannot leak after a failed step.
export function apply(s: Estate, a: Change) {
  const copy = structuredClone(s)
  replay(copy, a)
  return copy
}
export function load(raw: string | null): { s: Estate; actions: Change[] } {
  try {
    const { version, actions } = JSON.parse(raw ?? '{}')
    requireThat(version === 1 && Array.isArray(actions), '紀錄版本不符。')
    const s = initial()
    actions.forEach((a: Change) => replay(s, a))
    return { s, actions }
  } catch {
    return { s: initial(), actions: [] }
  }
}
