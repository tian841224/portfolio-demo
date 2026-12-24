import { useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, Check, ChevronRight, History, Undo2 } from 'lucide-react'
import { cost, description, money, totals, type Receipt } from '../../../features/pos'
import { Modal, NoResults, Photo, SearchField, Stepper } from '../Common'
import { catalog, memo, remaining, settlement, sku, type Result } from './inventory'
import { ProductSelect } from './Counter'
import type { Desk } from './RetailPage'
const signed = (n: number) => (n < 0 ? '−' : '') + money(Math.abs(n))
function ReceiptView({ sale, desk }: { sale: Receipt; desk: Desk }) {
  const { r, stock, after, ops } = desk
  const [kind, choose] = useState<Result>('退貨')
  const [qty, count] = useState<Record<string, number>>({})
  const [next, pick] = useState('')
  const [confirm, review] = useState(false)
  const [reason, write] = useState('')
  const locked = useRef(false)
  const ticket = sale.ticket
  const ref = memo(ticket)
  const { lines, back } = remaining(sale, r.history)
  const closed = !lines.some((l) => l.max)
  const items = lines.filter((l) => l.max > 0)
  const isSwap = kind === '換貨',
    voided = kind === '銷售作廢'
  const returned = items.find((s) => qty[s.code] > 0)
  const same = (s: (typeof catalog)[number]) => s.item.name === returned?.item.name
  const options = catalog
    .filter((v) => !qty[v.code] && stock.left(v.item, v.variant) > 0)
    .sort((a, b) => Number(same(b)) - Number(same(a)))
  const code = options.find((v) => v.code === next)?.code || options[0]?.code
  const exchange = isSwap && code && sku(code)
  let draft: ReturnType<typeof settlement> | undefined,
    error = ''
  const can = r.access.can('cancel')
  if (!closed && can) {
    try {
      draft = settlement(sale, r.history, stock, kind, reason, qty, code)
    } catch (e) {
      error = (e as Error).message
    }
  }
  function submit() {
    if (!draft || locked.current || !can) return
    locked.current = true
    r.record({
      ticket: draft.result,
      method: sale.method,
      paid: draft.total,
      member: sale.member,
      source: '門市售後',
      invoice: sale.invoice && !voided ? (draft.total > 0 ? '補差額發票' : '退貨折讓') : undefined,
    })
    if (voided && sale.invoice && !ops.voids.includes(ticket.number))
      ops.cancel([...ops.voids, ticket.number])
    review(false)
    after(draft.result.number)
  }
  return (
    <section className="ot-detail">
      <button className="ot-link ot-back" onClick={() => after()}>
        <ArrowLeft size={15} />
        所有交易
      </button>
      <div className="ot-subhead">
        <h1>
          #{ticket.number}　{ref?.type ?? '門市銷售'}
        </h1>
        <b>{signed(totals(ticket).total)}</b>
      </div>
      <p className="ot-desc">
        {sale.time}　{sale.method}　{sale.clerk}
      </p>
      {ref && (
        <button className="ot-link" onClick={() => after(ref.original)}>
          原交易 #{ref.original}
          <ChevronRight size={15} />
        </button>
      )}
      {ticket.lines.map((l, i) => (
        <div className="ot-paid-row" key={i}>
          <Photo item={l.item} />
          <div>
            {l.item.name}
            <small>
              {description(l)}　× {l.qty}
            </small>
          </div>
          <b>{signed(cost(l))}</b>
        </div>
      ))}
      {ticket.discount > 0 && (
        <p>
          整單折扣 {ticket.discount}%　−{money(totals(ticket).saving)}
        </p>
      )}
      {ticket.note && (
        <p className="ot-desc">
          {ref ? '原因' : '備註'}　{ref?.reason || ticket.note}
        </p>
      )}
      {sale.member && (
        <p>
          {sale.member}　會員點數 {ref?.pointChange ?? Math.floor(totals(ticket).total / 100)} 點
        </p>
      )}
      {sale.invoice && (
        <p>
          {sale.invoice}　{ops.voids.includes(ticket.number) ? '已作廢' : 'DEMO-' + ticket.number}
        </p>
      )}
      {!ref && (
        <button className="ot-link" onClick={() => r.show({ name: 'receipt', receipt: sale })}>
          查看收據
          <ChevronRight size={15} />
        </button>
      )}
      {ref && (
        <div className="ot-proof" role="status">
          <Check size={17} />
          {ref.type}完成　
          {sale.paid < 0
            ? '已退回 ' + money(-sale.paid)
            : sale.paid > 0
              ? '已補收 ' + money(sale.paid)
              : '無差額'}
        </div>
      )}
      {back.map((b) => (
        <button key={b.ticket.number} className="ot-related" onClick={() => after(b.ticket.number)}>
          <Undo2 size={16} />
          {b.ticket.service} #{b.ticket.number} <b>{signed(totals(b.ticket).total)}</b>
          <ChevronRight size={15} />
        </button>
      ))}
      {closed ? (
        !ref && <p className="ot-desc">本單已無可退商品。</p>
      ) : !can ? (
        <p className="ot-desc">處理退換貨需要取消單據權限，請聯絡主管。</p>
      ) : (
        <>
          <h2>售後處理</h2>
          <div className="ot-modes">
            {(['退貨', '換貨', '銷售作廢'] as const).map((k) => (
              <button
                key={k}
                aria-pressed={kind === k}
                disabled={k === '銷售作廢' && (!!back.length || !!ref)}
                onClick={() => {
                  choose(k)
                  write('')
                  count({})
                  pick('')
                }}
              >
                {k}
              </button>
            ))}
          </div>
          {voided ? (
            <p className="ot-desc">整張交易沖回，商品全數回庫，原發票同步作廢。</p>
          ) : (
            <>
              <p className="ot-desc">
                {isSwap ? '先指定一件退回，再選替代商品。' : '選擇這次退回的件數。'}
              </p>
              {items.map((row) => (
                <div className="ot-qty" key={row.code}>
                  <div>
                    <b>{row.item.name}</b>
                    <small>
                      {description(row)}　可退 {row.max}
                    </small>
                  </div>
                  <Stepper
                    name={'退回' + row.item.name + row.item.color + row.item.variants[row.variant][0]}
                    qty={qty[row.code] || 0}
                    max={isSwap ? 1 : row.max}
                    onChange={(n) => {
                      pick('')
                      count({ ...(isSwap ? {} : qty), [row.code]: n })
                    }}
                  />
                </div>
              ))}
            </>
          )}
          {isSwap && (
            <>
              <p className="ot-desc">同款換色或尺寸沿用實付金額與點數，異款按現售價補退差額。</p>
              <ProductSelect
                label="換入商品"
                selected={code || ''}
                change={pick}
                options={options}
                same={same}
              />
            </>
          )}
          <label className="ot-field">
            處理原因
            <select value={reason} onChange={(e) => write(e.target.value)}>
              <option value="">請選擇原因</option>
              {(voided
                ? ['掃描錯誤', '重複結帳', '付款方式錯誤']
                : ['尺寸不合', '顏色不合', '商品改選', '重複購買']
              ).map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </label>
          <p className="ot-desc">
            {draft
              ? draft.total > 0
                ? '應補收 ' + money(draft.total)
                : draft.total < 0
                  ? '應退回 ' + money(-draft.total)
                  : '無差額'
              : error}
          </p>
          <button className="pos-primary" disabled={!draft} onClick={() => review(true)}>
            核對{kind}
            <ArrowRight size={17} />
          </button>
        </>
      )}
      {confirm && draft && (
        <Modal title={'核對' + kind} close={() => review(false)}>
          <div className="ot-review">
            <p>
              原交易 #{ticket.number}　{reason}
            </p>
            {draft.result.lines
              .filter((l) => l.item.price < 0)
              .map((l, i) => (
                <div key={i}>
                  退回 {l.item.name} · {description(l)}
                  <b>× {l.qty}</b>
                </div>
              ))}
            <div>
              原單折後退款<b>{money(draft.value)}</b>
            </div>
            {draft.sameStyle && <p>同款換貨，沿用原單實付金額。</p>}
            {exchange && (
              <div>
                換入 {exchange.item.name} · {exchange.item.color} / {exchange.size}
                <b>{money(draft.extra)}</b>
              </div>
            )}
            <div>
              {sale.method}
              {draft.total > 0 ? '補收' : draft.total < 0 ? '退款' : '無差額'}
              <strong>{money(Math.abs(draft.total))}</strong>
            </div>
            {sale.member && <p>會員點數異動 {draft.pointChange} 點</p>}
            <p className="ot-desc">確認後將登錄庫存與收支異動，此處只模擬金流。</p>
            <button className="pos-primary" onClick={submit}>
              確認{kind}
            </button>
          </div>
        </Modal>
      )}
    </section>
  )
}
export function AfterSales({ desk }: { desk: Desk }) {
  const { r, params, after } = desk
  const [query, search] = useState('')
  const number = params.get('sale')
  const chosen = r.history.find((s) => s.ticket.number === number)
  const rows = r.history.filter((s) =>
    (
      s.ticket.number +
      ' ' +
      s.ticket.note +
      ' ' +
      s.ticket.lines.map((l) => l.item.name).join(' ')
    ).includes(query.trim().toUpperCase().replace(/^#/, '')),
  )
  return (
    <main className="ot-after" data-detail={!!chosen}>
      <section className="ot-log">
        <h1>
          <History size={22} />
          交易紀錄與退換貨
        </h1>
        <SearchField value={query} set={search} placeholder="交易單號或品名" />
        {!r.history.length ? (
          <div className="pos-empty">
            <p>尚無交易。銷售結帳後即可查收據、辦理退換貨。</p>
            <button onClick={desk.sell}>
              回到銷售單
              <ArrowRight size={16} />
            </button>
          </div>
        ) : !rows.length ? (
          <NoResults clear={() => search('')} />
        ) : (
          rows.map((row) => {
            const ticket = row.ticket,
              info = remaining(row, r.history)
            return (
              <button
                className="ot-log-row"
                key={ticket.number}
                aria-pressed={chosen === row}
                onClick={() => after(ticket.number)}
              >
                <span>
                  <b>
                    #{ticket.number}　{ticket.service}
                  </b>
                  <small>
                    {row.method} ·{' '}
                    {memo(ticket)
                      ? ticket.note
                      : info.back.length
                        ? info.lines.some((l) => l.max)
                          ? '部分退換'
                          : '已結清退換'
                        : row.time}
                  </small>
                </span>
                <strong>{signed(totals(ticket).total)}</strong>
                <ChevronRight size={15} />
              </button>
            )
          })
        )}
      </section>
      {chosen ? (
        <ReceiptView key={chosen.ticket.number} sale={chosen} desk={desk} />
      ) : (
        <div className="ot-hint">
          <History size={36} />
          選擇原交易查閱收據或退換商品
        </div>
      )}
    </main>
  )
}
