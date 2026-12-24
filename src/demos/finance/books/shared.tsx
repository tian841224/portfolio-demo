import { useState, type ReactNode } from 'react'
import { ArrowLeft, RotateCcw } from 'lucide-react'
import {
  balance,
  client,
  currency,
  date,
  short,
  voidReasons,
  type Bill,
  type Books,
  type Command,
} from './accounts'

export type Page = 'bank' | 'claims' | 'follow' | 'journal'
export type Props = {
  s: Books
  refId: string
  tab: string
  go: (view: Page, id?: string, tab?: string) => void
  confirm: (title: string, body: ReactNode, c: Command) => void
}
export const clientName = (party: string) => client(party)?.name ?? '尚未辨識'
export const term = (b: Bill) =>
  b.due < 0 ? '逾期 ' + Math.abs(b.due) + ' 天' : b.due === 0 ? '今日到期' : short(b.due) + ' 到期'
export const closed = (s: Books, b: Bill) => balance(s, b).due === 0
export function Back({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button className="kb-back" onClick={onClick}>
      <ArrowLeft size={16} />
      {label}
    </button>
  )
}
export function Status({ s, b }: { s: Books; b: Bill }) {
  return (
    <span className={closed(s, b) ? 'kb-good' : b.due < 0 ? 'kb-late' : ''}>
      {closed(s, b) ? '已結清' : term(b)}
    </span>
  )
}
export function Summary({ lines }: { lines: [string, string | number][] }) {
  return (
    <dl className="kb-summary">
      {lines.map(([text, v]) => (
        <div key={text}>
          <dt>{text}</dt>
          <dd>{typeof v === 'number' ? currency(v) : v}</dd>
        </div>
      ))}
    </dl>
  )
}
export function Withdraw({
  id,
  kind,
  amount,
  confirm,
}: {
  id: string
  kind: '沖抵' | '折讓'
  amount: number
  confirm: Props['confirm']
}) {
  const [reason, set] = useState('')
  const [visible, show] = useState(false)
  const list = kind === '沖抵' ? voidReasons.slice(0, 3) : voidReasons.slice(2)
  const prompt =
    kind === '沖抵' ? '整筆分配會退回原匯款，各請款單恢復未收額。' : '原請款單會加回這筆未收額。'
  if (!visible)
    return (
      <button className="kb-link" onClick={() => show(true)}>
        <RotateCcw size={14} />
        撤回{kind} {id}
      </button>
    )
  return (
    <div className="kb-void">
      <p>{prompt}</p>
      <label>
        更正原因
        <select value={reason} onChange={(e) => set(e.target.value)}>
          <option value="">選擇原因</option>
          {list.map((r) => (
            <option key={r}>{r}</option>
          ))}
        </select>
      </label>
      <div className="kb-actions">
        <button className="kb-link" onClick={() => show(false)}>
          保留原紀錄
        </button>
        <button
          className="kb-solid"
          disabled={!reason}
          onClick={() =>
            confirm(
              '撤回' + kind + ' ' + id,
              <>
                <p>{prompt}</p>
                <Summary
                  lines={[
                    [kind + '金額', amount],
                    ['更正原因', reason],
                  ]}
                />
              </>,
              { op: 'void', id, reason },
            )
          }
        >
          核對撤回
        </button>
      </div>
    </div>
  )
}
export function PrintHeader({ title }: { title: string }) {
  return (
    <div className="kb-paper-top">
      <b>嶼間室內設計</b>
      <strong>{title}</strong>
      <span>示範文件　{date(0)}</span>
    </div>
  )
}
export function exportCsv(s: Books) {
  const rows = [
    ['請款單', '客戶', '請款日期', '到期日', '服務', '含稅請款', '折讓', '已收', '未收'],
    ...s.bills.map((b) => {
      const row = balance(s, b)
      return [
        b.id,
        clientName(b.party),
        date(b.issued),
        date(b.due),
        b.service,
        row.full,
        row.credit,
        row.collected,
        row.due,
      ]
    }),
  ]
  const blob = new Blob(['\ufeff' + rows.map((row) => row.join(',')).join('\r\n') + '\r\n'], {
    type: 'text/csv;charset=utf-8',
  })
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = '核帳所-20261125-請款明細.csv'
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 8000)
}
