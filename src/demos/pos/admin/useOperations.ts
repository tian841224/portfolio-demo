import { useTillState } from '../TillSession.tsx'
import { bookings, clock, type Shift } from './business.ts'
import type { Seed } from './data.ts'
import type { Ticket } from '../../../features/pos.ts'
import type { Register } from '../useRegister.ts'

export type CloseRecord = { id: string, time: string, user: string, count: number, revenue: number, cash: number, card: number, mobile: number, float: number, counted: number, note: string, through: number, commissions: (number|string)[][] }
export function useOperations(seed: Seed, r: Register) {
  const [closings,closeShift] = useTillState<CloseRecord[]>('closings', [])
  const [collected,collect] = useTillState<string[]>('collected', [])
  const [called,call] = useTillState<string[]>('called', [])
  const [reservations, reserve] = useTillState('reservations', bookings)
  const [hidden, hide] = useTillState<number[]>('menuHidden', [])
  const [auto, automate] = useTillState('auto', false)
  const [focusOrder, focus] = useTillState('focusOrder', "")
  const [prepared, prep] = useTillState<Record<string, Ticket>>('prepared', {})
  const [prints, print] = useTillState<string[]>('prints', [])
  const [campaigns, post] = useTillState<string[]>('campaigns', [])
  const [voids, cancel] = useTillState<string[]>('voids', [])
  const [reconciled, reconcile] = useTillState<string[]>('reconciled', [])
  const [extra, setExtra] = useTillState('extra', 2)
  const [syncs, log] = useTillState<Record<string, string>>('syncs', {})
  const [dispatched, dispatch] = useTillState<Record<string, string>>('dispatched', {})
  const [access, assign] = useTillState<Record<string, string>>('access', {})
  const [shifts, punch] = useTillState<Shift[]>('shifts', () => seed.staff.slice(0,2).map(([name],i) => ({
    name, start: i === 0 ? '09:30' : '10:00', end: i === 0 ? '17:30' : '16:30',
  })))
  function sync(id: string, text: string) {
    log(prev => ({...prev, [id]: clock() + ' · ' + text}))
  }
  const pending = r.online.filter(o => o.stage === '待接單').length
  return { closings,closeShift,collected,collect,called,call,focusOrder,focus,reservations,reserve,hidden,hide,auto,automate,prepared,prep,prints,print,campaigns,post,voids,cancel,
    reconciled,reconcile,extra,setExtra,syncs,sync,dispatched,dispatch,access,assign,shifts,punch,pending }
}
