import { useEffect, useRef, useState } from 'react'
import { ArrowRight } from 'lucide-react'
import { held, shiftRows } from './factory'
import { dayOf, type ForgeProps } from './model'
import { calendar, machines, time } from './plan'
import { Prompt } from './Prompt'

export function Handover({ state, order, apply }: ForgeProps) {
  const [open, setOpen] = useState(false)
  const details = useRef<HTMLDivElement>(null)
  const [more, setMore] = useState(false)
  useEffect(() => {
    const area = details.current
    if (!open || !area) return
    const measure = () => setMore(area.scrollTop + area.clientHeight + 4 < area.scrollHeight)
    measure()
    area.addEventListener('scroll', measure)
    window.addEventListener('resize', measure)
    return () => {
      area.removeEventListener('scroll', measure)
      window.removeEventListener('resize', measure)
    }
  }, [open])
  const day = dayOf(state)
  const rows = open ? shiftRows(state) : []
  const unfinished = rows.filter((r) => r.remaining)
  const checks = rows.filter((r) => ['待首件', '待終檢', '隔離中'].includes(r.status))
  const stops = state.maintenance.filter((m) => !m.cancelled)

  return (
    <>
      <button className="f-primary" type="button" onClick={() => setOpen(true)}>
        交班續作 <ArrowRight size={16} />
      </button>
      {open && (
        <Prompt title={calendar(day).slice(5) + ' 全廠交班'} close={() => setOpen(false)}>
          <div className="f-transfer-body" ref={details} tabIndex={0} role="region" aria-label="交班明細">
          <p>
            結束本日早班，於 {calendar(day + 1).slice(5)} 08:00 接班。已報工與領料保留，
            未報工的件數將在次日重新計時。
          </p>
          <div className="f-changeover">
            <strong>未完工 {unfinished.length} 張　待驗或隔離 {checks.length} 張</strong>
            {machines.map((machine, index) => {
              const items = unfinished.filter((r) => r.order.machine === index && r.status !== '待排程')
              const active = items.find((r) => held(state, r.order))
              const fault = state.faults[index]
              return (
                <div key={machine}>
                  <b>{machine}</b>
                  <span>
                    {fault && <strong className="f-warn">停機待修 · {fault}</strong>}
                    {active && <span>{active.order.id} {active.status} · {active.worker}</span>}
                    {items.length
                      ? items.map((r) => <i key={r.order.id}>{r.order.id} 餘 {r.remaining} 件</i>)
                      : '無待加工件'}
                  </span>
                </div>
              )
            })}
          </div>
          {!!checks.length && <p>待品管　{checks.map((r) => r.order.id + ' ' + r.status).join('、')}</p>}
          {unfinished.some((r) => r.status === '待排程') && (
            <p>待排程　{unfinished.filter((r) => r.status === '待排程').map((r) => r.order.id).join('、')}</p>
          )}
          <p>
            {stops.length > 0 && '本日保養至 ' + time(Math.max(...stops.map((m) => m.stop))) + '，次日不重排。'}
            加工中工單轉為暫停。原機台先保留在製品，故障機台未開工的單轉待排程。
          </p>
          </div>
          <footer className="f-transfer-actions">
            {more && <small aria-hidden>往下看 ↓</small>}
            <button type="button" className="f-btn" onClick={() => setOpen(false)}>留在本班</button>
            <button
              type="button"
              className="f-primary"
              onClick={() => {
                if (apply({ type: 'handover', id: order.id })) setOpen(false)
              }}
            >確認交班</button>
          </footer>
        </Prompt>
      )}
    </>
  )
}
