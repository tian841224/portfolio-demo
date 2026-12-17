import { useState } from 'react'
import { bookings, clock, type Shift } from './business.ts'
import type { Seed } from './data.ts'
import type { Ticket } from '../../../features/pos.ts'
import type { Register } from '../useRegister.ts'

export type CloseRecord = { id: string, time: string, user: string, count: number, revenue: number, cash: number, card: number, mobile: number, float: number, counted: number, note: string, through: number, commissions: (number|string)[][] }
export function useOperations(seed: Seed, r: Register) {
  const [closings,closeShift] = useState<CloseRecord[]>([])
  const [collected,collect] = useState<string[]>([])
  const [called,call] = useState<string[]>([])
  const [reservations, reserve] = useState(bookings)
  const [hidden, hide] = useState<number[]>([])
  const [auto, automate] = useState(false)
  const [focusOrder, focus] = useState("")
  const [prepared, prep] = useState<Record<string, Ticket>>({})
  const [prints, print] = useState<string[]>([])
  const [campaigns, post] = useState<string[]>([])
  const [voids, cancel] = useState<string[]>([])
  const [reconciled, reconcile] = useState<string[]>([])
  const [extra, setExtra] = useState(2)
  const [syncs, log] = useState<Record<string, string>>({})
  const [dispatched, dispatch] = useState<Record<string, string>>({})
  const [access, assign] = useState<Record<string, string>>({})
  const [shifts, punch] = useState<Shift[]>(() => seed.staff.slice(0,2).map(([name],i) => ({
    name, start: i === 0 ? '09:30' : '10:00', end: i === 0 ? '17:30' : '16:30',
  })))
  function sync(id: string, text: string) {
    log(prev => ({...prev, [id]: clock() + ' · ' + text}))
  }
  const pending = r.online.filter(o => o.stage === '待接單').length
  return { closings,closeShift,collected,collect,called,call,focusOrder,focus,reservations,reserve,hidden,hide,auto,automate,prepared,prep,prints,print,campaigns,post,voids,cancel,
    reconciled,reconcile,extra,setExtra,syncs,sync,dispatched,dispatch,access,assign,shifts,punch,pending }
}
