import { useState } from 'react'
import { Undo2, ClipboardList } from 'lucide-react'
import { totals, money, description, type Receipt } from '../../../features/pos'
import { Modal } from '../Common'
import type { Register } from '../useRegister'
import type { useOperations } from '../admin/useOperations'
import type { Bill } from '../counter'

type Ops = ReturnType<typeof useOperations>
export type Refund = { id: string; at: number; user: string; reason: string }

export function credits(r: Register, ops: Ops, history: Receipt[], refunds: Refund[], save: (v: Refund[]) => void) {
  const archived = refunds.flatMap((refund) => {
    const receipt = history.find((s) => s.ticket.number === refund.id)
    return receipt ? [{ refund, receipt }] : []
  })
  const allowed = r.access.can('cancel') && r.access.can('kitchen')
  const current = r.history.slice(0, r.history.length - (ops.closings[0]?.through ?? 0))
  function blocked(row: Bill) {
    const id = row.ticket.number
    if (!allowed) return '此身分沒有退單權限'
    if (row.collected || row.called || row.complete) return '已開始製作，無法整單退款'
    if (ops.reconciled.includes(id)) return '這筆已完成對帳'
    if (!current.includes(row.receipt)) return '這筆已經結班'
    return ''
  }
  function cancel(row: Bill, reason: string) {
    if (blocked(row) || !reason) return false
    const id = row.ticket.number
    save([{ id, at: Date.now(), user: r.access.user, reason }, ...refunds])
    if (row.receipt.invoice && !ops.voids.includes(id)) ops.cancel([...ops.voids, id])
    return true
  }
  return { archived, allowed, blocked, cancel }
}
export type Credits = ReturnType<typeof credits>

export function RefundAction({ credit, row, notify }: { credit: Credits; row: Bill; notify: (v: string) => void }) {
  const [show, ask] = useState(false)
  const [reason, select] = useState('')
  if (row.collected || !credit.allowed) return null
  const issue = credit.blocked(row)
  const { ticket: t, receipt } = row
  const total = money(totals(t).total)
  return (
    <div className="bd-revoke">
      <button disabled={!!issue} onClick={() => ask(true)}>
        <Undo2 size={16} />
        整單退款
      </button>
      <small>{issue || '限本班、尚未製作且未對帳的餐點。'}</small>
      {show && (
        <Modal close={() => ask(false)} title={'退單 ' + t.number}>
          <p className="pos-explain">
            退回{receipt.method}付款 {total}，取消出餐，同時還原庫存和會員點數。
            {receipt.invoice ? '這筆模擬發票也會作廢。' : ''}
          </p>
          <label>
            退單原因
            <select value={reason} onChange={(e) => select(e.target.value)} className="pos-input">
              <option value="">請選擇原因</option>
              {['重複付款', '顧客取消', '餐點停售', '訂單有誤'].map((v) => (
                <option key={v}>{v}</option>
              ))}
            </select>
          </label>
          <button
            className="pos-primary"
            disabled={!reason || !!issue}
            onClick={() => {
              if (credit.cancel(row, reason)) {
                ask(false)
                notify(t.number + ' 已退款 ' + total + '。')
              }
            }}
          >
            確認退款 {total}
          </button>
        </Modal>
      )}
    </div>
  )
}

export function RefundList({ credit }: { credit: Credits }) {
  const [selected, open] = useState('')
  const chosen = credit.archived.find((a) => a.refund.id === selected)
  const clock = (at: number) => new Date(at).toTimeString().slice(0, 5)
  if (!credit.allowed) return null
  if (!credit.archived.length)
    return (
      <div className="bd-blank">
        <ClipboardList size={36} />
        <h2>目前沒有退單</h2>
      </div>
    )
  return (
    <section className="bd-refunds" aria-label="退單紀錄">
      {credit.archived.map(({ refund: f, receipt: r }) => (
        <button key={f.id} onClick={() => open(f.id)}>
          <strong>{f.id}</strong>
          <span>
            {clock(f.at)} · {f.user}
          </span>
          <span>{f.reason}</span>
          <b>
            {r.method} {money(totals(r.ticket).total)}
          </b>
        </button>
      ))}
      {chosen && (
        <Modal title={'已退款 ' + selected} close={() => open('')}>
          <p className="pos-explain">
            {clock(chosen.refund.at)} · {chosen.refund.user} · {chosen.refund.reason}
          </p>
          <div className="pos-slip">
            {chosen.receipt.ticket.lines.map((l, i) => (
              <div key={i}>
                <span>
                  {l.item.name} × {l.qty}
                  <small>{description(l)}</small>
                </span>
              </div>
            ))}
            <hr />
            <div>
              已退回{chosen.receipt.method}
              <strong>{money(totals(chosen.receipt.ticket).total)}</strong>
            </div>
            {chosen.receipt.invoice && <p>模擬發票已作廢</p>}
          </div>
          <button className="pos-primary" onClick={() => open('')}>
            完成
          </button>
        </Modal>
      )}
    </section>
  )
}
