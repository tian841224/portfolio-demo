import { useState, useEffect, useRef } from 'react'
import { Minus, Plus, X } from 'lucide-react'
import cover from './p-0.webp'
import notebook from './p-1.webp'
import pen from './p-2.webp'
import tape from './p-3.webp'
import {
  available,
  catalog,
  countsOf,
  freightIfFinal,
  group,
  held,
  inHand,
  money,
  net,
  pending,
  picked,
  reasons,
  stores,
  type Cmd,
  type Order,
  type Parcel,
} from './fulfillment'
export const photos = [cover, notebook, pen, tape]
type Bulk = '分批出貨' | '預購到貨' | '取消未寄商品'
export type Panel =
  | { title: Bulk | '重設示範' }
  | { title: '申請退換貨' | '改門市重寄'; parcel: Parcel }
  | { title: string; body: string; confirm: string; cmd: Cmd }
export type Show = (panel: Panel) => void
type Props = { order: Order; panel: Panel; close: () => void; commit: (cmd: Cmd | 'reset') => void }
export function items(o: Order, ids: number[]) {
  return group(o, ids)
    .map((item) => item.name + ' × ' + item.count)
    .join('、')
}
function Count({
  label,
  count,
  max,
  min = 0,
  set,
}: {
  label: string
  count: number
  max: number
  min?: number
  set: (n: number) => void
}) {
  return (
    <div className="pi-qty">
      <button
        type="button"
        aria-label={'減少' + label}
        onClick={() => set(count - 1)}
        disabled={count <= min}
      >
        <Minus size={15} />
      </button>
      <output aria-label={label + '件數'}>{count}</output>
      <button
        type="button"
        aria-label={'增加' + label}
        onClick={() => set(count + 1)}
        disabled={count >= max}
      >
        <Plus size={15} />
      </button>
    </div>
  )
}
function BulkForm({ order: o, mode, commit }: { order: Order; mode: Bulk; commit: Props['commit'] }) {
  const cancel = mode === '取消未寄商品',
    receive = mode === '預購到貨'
  const ids = cancel ? pending(o) : receive ? held(o) : available(o)
  const [counts, set] = useState(() => countsOf(o, cancel ? [] : ids))
  const chosen = counts.some(Boolean) ? picked(o, ids, counts) : []
  const freight = chosen.length ? freightIfFinal(o, chosen) : 0
  const command: Cmd = cancel
    ? { type: 'cancel', counts }
    : receive
      ? { type: 'receive', qty: chosen.length }
      : { type: 'ship', counts }
  return (
    <>
      <p>
        {cancel
          ? '僅限未寄商品。核准退款後，需在訂單完成刷退。'
          : receive
            ? '模擬 11/18 年誌到倉，確認後即可出貨。'
            : '依本次包裹調整件數，未寄的品項將保留在原訂單。'}
      </p>
      <div className="pi-picks">
        {group(o, ids).map((i) => (
          <div key={i.sku} className="pi-choice">
            <img src={photos[i.index]} alt="" />
            <div>
              <strong>{i.name}</strong>
              <small>
                {i.count} 件{cancel ? '未寄' : receive ? '預購' : '可出貨'}
              </small>
            </div>
            <Count
              label={i.name}
              count={counts[i.index]}
              max={i.count}
              set={(n) => set(counts.map((c, index) => (i.index === index ? n : c)))}
            />
          </div>
        ))}
      </div>
      {cancel ? (
        <p>
          按實付核退 <b>{money(net(o, chosen) + freight)}</b>
          {freight ? '（含原運費 ' + money(freight) + '）' : '，全單退完才退原運費。'}
        </p>
      ) : (
        !receive && (
          <p>
            {o.dest} · {o.buyer}
            <br />
            分批寄送不加收運費。
          </p>
        )
      )}
      <button
        className={'pi-action' + (cancel ? ' pi-danger' : '')}
        disabled={!chosen.length}
        onClick={() => commit(command)}
      >
        {cancel ? '取消並核准退款' : receive ? '確認到貨' : '確認出貨'} · {chosen.length} 件
      </button>
    </>
  )
}
function ReturnForm({ o, p, commit }: { o: Order; p: Parcel; commit: Props['commit'] }) {
  const options = group(o, inHand(o, p))
  const [sku, select] = useState(options[0].index)
  const [qty, set] = useState(1)
  const [kind, choose] = useState<'退貨' | '換貨'>('退貨')
  const [reason, explain] = useState(reasons[0])
  const line = options.find((i) => i.index === sku)!
  const ids = line.ids.slice(0, qty)
  return (
    <>
      <small>已收件・{p.id}</small>
      <label>
        申請品項
        <select
          value={sku}
          onChange={(e) => {
            select(Number(e.target.value))
            set(1)
          }}
        >
          {options.map((i) => (
            <option key={i.sku} value={i.index}>
              {i.name} · 可退 {i.count} 件
            </option>
          ))}
        </select>
      </label>
      <div className="pi-choice">
        <img src={photos[sku]} alt="" />
        <div>
          {catalog[sku].variant}
          <small>按實付金額辦理</small>
        </div>
        <Count label={line.name} count={qty} max={line.count} min={1} set={set} />
      </div>
      <div className="pi-kind">
        {(['退貨', '換貨'] as const).map((k) => (
          <button key={k} aria-pressed={kind === k} onClick={() => choose(k)}>
            {k === '退貨' ? '退回款項' : '換同款新品'}
          </button>
        ))}
      </div>
      <label>
        申請原因
        <select value={reason} onChange={(e) => explain(e.target.value)}>
          {reasons.map((r) => (
            <option key={r}>{r}</option>
          ))}
        </select>
      </label>
      <p>
        {kind === '退貨'
          ? '折後商品款 ' + money(net(o, ids)) + '，店家驗收後退回原卡。全單退完再退原運費。'
          : '店家驗收後免運換新，保留原實付金額。'}
      </p>
      <button
        className="pi-action"
        onClick={() => commit({ type: 'claim', parcel: p.id, sku, qty, kind, reason })}
      >
        送出{kind}申請
      </button>
    </>
  )
}
function Resend({ o, p, commit }: { o: Order; p: Parcel; commit: Props['commit'] }) {
  const [dest, set] = useState(p.dest)
  return (
    <>
      <small>
        原包裹 {p.id} · {p.ids.length} 件
      </small>
      <p>{items(o, p.ids)}</p>
      <label>
        重寄門市
        <select value={dest} onChange={(e) => set(e.target.value)}>
          {stores.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
      </label>
      <p>建立新物流單，不重複扣款。保留原包裹的未取紀錄。</p>
      <button className="pi-action" onClick={() => commit({ type: 'resend', parcel: p.id, dest })}>
        確認重寄
      </button>
    </>
  )
}
export default function Modals({ order: o, panel, close, commit }: Props) {
  const el = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const d = el.current!
    if (d.showModal) d.showModal()
    else d.open = true
    return () => d.close?.()
  }, [])
  return (
    <dialog
      className="pi-modal"
      ref={el}
      aria-label={panel.title}
      onCancel={close}
      onClick={(e) => {
        if (e.target === el.current) close()
      }}
    >
      <div>
        <div className="pi-between">
          <h2>{panel.title}</h2>
          <button aria-label="關閉" onClick={close}>
            <X size={22} />
          </button>
        </div>
        {'cmd' in panel ? (
          <>
            <p>{panel.body}</p>
            <button
              className={'pi-action' + (panel.cmd.type === 'void' ? ' pi-danger' : '')}
              onClick={() => commit(panel.cmd)}
            >
              {panel.confirm}
            </button>
          </>
        ) : panel.title === '重設示範' ? (
          <>
            <p>將清除本分頁所有疊紙訂單的操作，店家與顧客將同步回到原始資料。</p>
            <button className="pi-action pi-danger" onClick={() => commit('reset')}>
              確認重設
            </button>
          </>
        ) : 'parcel' in panel ? (
          panel.title === '申請退換貨' ? (
            <ReturnForm o={o} p={panel.parcel} commit={commit} />
          ) : (
            <Resend o={o} p={panel.parcel} commit={commit} />
          )
        ) : (
          <BulkForm order={o} mode={panel.title} commit={commit} />
        )}
      </div>
    </dialog>
  )
}
