import { useState } from 'react'
import { ArrowLeft, ArrowRight, BellRing, Check, ChevronRight, Coffee, ReceiptText, Store } from 'lucide-react'
import { cups, members, outstanding, total } from './tea'
import {
  byOwner,
  clock,
  costBy,
  receipt,
  stillOpen,
  stores,
  summary,
  type Shop,
  type Ticket,
  type transition,
} from './orders'

export type TicketAction = Parameters<typeof transition>[1]
type OrderProps = {
  shop: Shop
  open: (o: Ticket | undefined, desk: boolean) => void
  menu: () => void
  order?: Ticket
  update: (id: string, op: TicketAction) => void
  cancel: (o: Ticket) => void
  again: (o: Ticket) => void
}
const statusText: Record<Ticket['stage'], string> = {
  待接單: '等待門市接單',
  製作中: '茶飲製作中',
  可取餐: '可以取餐了',
  已取餐: '已取餐',
  已取消: '訂單已取消',
}
function OrderList({
  shop,
  open,
  menu,
  desk,
  selected,
}: Pick<OrderProps, 'shop' | 'open' | 'menu'> & { desk: boolean; selected: string }) {
  const [all, setAll] = useState(false)
  const jobs = desk ? [...shop.orders].sort((a, b) => a.pickup - b.pickup || a.id.localeCompare(b.id)) : shop.orders
  const list = desk && !all ? jobs.filter(stillOpen) : jobs
  return (
    <section className="sip-index">
      <header>
        <h1>{desk ? '門市出杯' : '取餐紀錄'}</h1>
        {desk && (
          <button className="sip-plain" aria-pressed={all} onClick={() => setAll((v) => !v)}>
            {all ? '只看待處理' : '顯示全部'}
          </button>
        )}
      </header>
      {list.map((o) => (
        <button key={o.id} className="sip-record" onClick={() => open(o, desk)} aria-pressed={selected === o.id}>
          <span>
            <strong>{o.id}</strong>
            <small>
              {clock(o.pickup)} · {stores[o.branch].name}
            </small>
          </span>
          <span>
            <b>{o.stage}</b>
            <small>{summary(o.lines)}</small>
          </span>
          <ChevronRight size={17} />
        </button>
      ))}
      {!list.length && (
        <div className="sip-empty">
          <Coffee size={34} strokeWidth={1.4} />
          {desk ? '目前沒有待處理的訂單。' : '今天還沒有訂單。'}
          <button className="sip-plain" onClick={menu}>
            前往點餐 <ArrowRight size={16} />
          </button>
        </div>
      )}
    </section>
  )
}

function Payments({ o, update }: { o: Ticket; update: OrderProps['update'] }) {
  return (
    <section className="sip-pay">
      <h2>團員收款</h2>
      {members(o.lines)
        .filter((m) => m !== '我')
        .map((m) => {
          const marked = o.paid.includes(m)
          return (
            <button key={m} aria-pressed={marked} onClick={() => update(o.id, { action: '收款', owner: m })}>
              <span>
                {m}
                <small>{cups(byOwner(o.lines, m))} 杯</small>
              </span>
              <b>${costBy(o.lines, m)}</b>
              <span className="sip-mark">
                {marked && <Check size={14} />}
                {marked ? '已收款' : '待收款'}
              </span>
            </button>
          )
        })}
      <div className="sip-owing">
        同事未付 <strong>{outstanding(o.lines, o.paid) ? '$' + outstanding(o.lines, o.paid) : '已結清'}</strong>
      </div>
    </section>
  )
}

export function Dispatch({ desk, props }: { desk: boolean; props: OrderProps }) {
  const { shop, order: o, open, menu, update, again, cancel } = props
  const ready = o?.stage === '可取餐',
    queued = o?.stage === '待接單',
    making = o?.stage === '製作中'
  const voided = o?.stage === '已取消'
  const labels = o ? receipt(o) : []
  const progress = o?.made.length ?? 0
  return (
    <div className={'sip-dispatch' + (desk ? ' sip-work' : '')} data-selected={!!o}>
      <OrderList desk={desk} selected={o?.id ?? ''} shop={shop} open={open} menu={menu} />
      {o ? (
        <article className="sip-receipt">
          <button className="sip-back" onClick={() => open(undefined, desk)}>
            <ArrowLeft size={16} />
            返回{desk ? '工作台' : '取餐紀錄'}
          </button>
          <header>
            <div>
              <span>
                {stores[o.branch].name}　·　{clock(o.pickup)} 自取
              </span>
              <h2>{statusText[o.stage]}</h2>
            </div>
            <div className="sip-order-no">
              取餐號碼<strong>{o.id}</strong>
            </div>
          </header>
          {!voided && (
            <ol className="sip-progress" aria-label="訂單進度">
              {['待接單', '製作中', '可取餐', '已取餐'].map((stage, i, all) => (
                <li
                  key={stage}
                  data-complete={i <= all.indexOf(o.stage)}
                  aria-current={o.stage === stage ? 'step' : undefined}
                >
                  {stage}
                </li>
              ))}
            </ol>
          )}
          <div className="sip-sum">
            <span>
              {o.group?.name ?? '個人訂單'}　·　{summary(o.lines)}
            </span>
            <span>{clock(o.sent)} 送出</span>
          </div>
          {desk && queued && (
            <button className="sip-primary" onClick={() => update(o.id, { action: '接單' })}>
              接單製作 <ArrowRight size={17} />
            </button>
          )}
          {desk && making && <p className="sip-hint">每完成一杯就勾選杯貼，點錯可再按一次。</p>}
          {desk && ready && (
            <div className="sip-ready">
              <BellRing size={18} />
              已叫號，等候顧客取餐。
            </div>
          )}
          {!desk && stillOpen(o) && !ready && (
            <button className="sip-secondary" onClick={() => open(o, true)}>
              <Store size={17} />
              切換門市製作 <ArrowRight size={16} />
            </button>
          )}
          {ready && (
            <button className="sip-primary" onClick={() => update(o.id, { action: '取餐' })}>
              確認已取餐 <Check size={17} />
            </button>
          )}
          <section className="sip-labels">
            <h3>
              取餐杯貼 <span>{voided ? '已作廢' : progress + ' / ' + labels.length + ' 杯完成'}</span>
            </h3>
            {labels.map((c, i) => {
              const done = o.made.includes(c.key)
              const body = (
                <>
                  <span className="sip-count">{String(i + 1).padStart(2, '0')}</span>
                  <span>
                    <b>{c.drink}</b>
                    <small>{c.recipe}</small>
                  </span>
                  <strong>{c.owner}</strong>
                  {done ? <Check size={17} aria-label="已完成" /> : desk && making ? <i /> : null}
                </>
              )
              return desk && making ? (
                <button key={c.key} aria-pressed={done} onClick={() => update(o.id, { action: '出杯', key: c.key })}>
                  {body}
                </button>
              ) : (
                <div key={c.key}>{body}</div>
              )
            })}
          </section>
          {desk ? (
            <footer className="sip-actions">
              <button className="sip-plain" onClick={() => open(o, false)}>
                查看取餐單
              </button>
              {making && (
                <button
                  className="sip-primary"
                  disabled={progress !== labels.length}
                  onClick={() => update(o.id, { action: '叫號' })}
                >
                  叫號 {o.id}
                  <BellRing size={17} />
                </button>
              )}
            </footer>
          ) : (
            <>
              {o.group && !voided && o.lines.some((l) => l.owner !== '我') && <Payments o={o} update={update} />}
              <div className="sip-total">
                <span>{voided ? '作廢金額' : '取餐時付款'}</span>
                <b>NT${total(o.lines)}</b>
              </div>
              {queued && (
                <button className="sip-danger" onClick={() => cancel(o)}>
                  取消訂單
                </button>
              )}
              {!stillOpen(o) && (
                <button className="sip-primary" onClick={() => again(o)}>
                  再點一次 <ArrowRight size={16} />
                </button>
              )}
            </>
          )}
          <p className="sip-hint">展示訂單僅供模擬，沒有實際扣款或通知門市。</p>
        </article>
      ) : (
        <div className="sip-pick">
          <ReceiptText size={40} strokeWidth={1.2} />
          {desk ? '選擇一張取餐單開始製作' : '選擇訂單查看杯貼與金額'}
        </div>
      )}
    </div>
  )
}
