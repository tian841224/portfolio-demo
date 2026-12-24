import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Check, ShieldCheck, X } from 'lucide-react'
import {
  authorize,
  caps,
  channels,
  money,
  options,
  type Channel,
  type Controls,
  type Entry,
} from './ledger.ts'

export function Sheet({
  title,
  close,
  children,
}: {
  title: string
  close: () => void
  children: ReactNode
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const el = dialog.current!
    if (el.showModal) el.showModal()
    else el.setAttribute('open', '')
    return () => el.close?.()
  }, [])
  useEffect(() => {
    dialog.current?.querySelector('h2')?.focus()
  }, [title])
  return (
    <dialog
      className="yn-dialog"
      ref={dialog}
      aria-label={title}
      onCancel={close}
      onClick={(e) => {
        if (e.target === dialog.current) close()
      }}
    >
      <section>
        <header>
          <h2 tabIndex={-1}>{title}</h2>
          <button aria-label="關閉" onClick={close}>
            <X size={20} />
          </button>
        </header>
        {children}
      </section>
    </dialog>
  )
}

export function Receipt({ row, hidden = false }: { row: Entry; hidden?: boolean }) {
  return (
    <dl className="yn-info">
      <div>
        <dt>交易日期</dt>
        <dd>{row.date}</dd>
      </div>
      <div>
        <dt>交易對象</dt>
        <dd>{row.name}</dd>
      </div>
      <div>
        <dt>交易摘要</dt>
        <dd>{row.note}</dd>
      </div>
      <div>
        <dt>交易金額</dt>
        <dd>{hidden ? '••••' : (row.amount > 0 ? '＋' : '－') + money(Math.abs(row.amount))}</dd>
      </div>
      <div>
        <dt>展示序號</dt>
        <dd>{row.ref}</dd>
      </div>
    </dl>
  )
}

export function Limits({
  card,
  save,
  close,
}: {
  card: Controls
  save: (c: Controls) => void
  close: () => void
}) {
  const [limits, setLimits] = useState(card)
  return (
    <Sheet title="調整用卡限額" close={close}>
      <p>山海金融卡　•••• 1786</p>
      {(['spend', 'cash'] as const).map((key) => {
        const max = key === 'spend' ? 100000 : 30000
        return (
          <label key={key} className="yn-slider">
            {caps[key]}
            <strong>{money(limits[key])}</strong>
            <input
              aria-label={caps[key]}
              value={limits[key]}
              type="range"
              min={1000}
              max={max}
              step={1000}
              onChange={(e) => setLimits({ ...limits, [key]: Number(e.target.value) })}
            />
            <small>
              <span>1,000</span>
              <span>{money(max)}</span>
            </small>
          </label>
        )
      })}
      <p>刷卡限額適用於實體、網路與海外刷卡。帳戶轉帳有獨立的單筆上限。</p>
      <button className="yn-cta" onClick={() => save(limits)}>
        <Check size={17} />
        儲存限額
      </button>
    </Sheet>
  )
}

export function Trial({
  card,
  funds,
  close,
  run,
}: {
  card: Controls
  funds: number
  close: () => void
  run: (key: Channel, amount: number) => void
}) {
  const [channel, setChannel] = useState<Channel>('web')
  const [text, setText] = useState('2000')
  const amount = Number(text)
  const valid = /^\d+$/.test(text) && amount > 0
  const problem = authorize(card, channel, amount, funds)
  return (
    <Sheet title="試算用卡授權" close={close}>
      <p>先依目前設定試算。送出模擬交易後，只有授權成功才會從展示帳戶扣款。</p>
      <fieldset>
        <legend>用卡情境</legend>
        {options.map((key) => (
          <label className="yn-contact" key={key}>
            <input
              type="radio"
              name="channel"
              checked={key === channel}
              onChange={() => setChannel(key)}
            />
            {key === 'abroad' ? '海外實體刷卡' : channels[key]}
          </label>
        ))}
      </fieldset>
      <label className="yn-value">
        試算金額
        <span>
          NT$
          <input
            inputMode="numeric"
            aria-label="試算金額"
            maxLength={9}
            autoComplete="off"
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
        </span>
      </label>
      <p role="status" className="yn-authorization" data-ok={valid && !problem}>
        <ShieldCheck size={18} />
        {!valid
          ? '請輸入大於零的整數金額'
          : problem
            ? '拒絕授權。' + problem
            : '符合設定，可通過授權。'}
      </p>
      <button className="yn-cta" disabled={!valid} onClick={() => run(channel, amount)}>
        送出模擬交易
      </button>
    </Sheet>
  )
}
