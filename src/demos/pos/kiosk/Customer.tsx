import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronRight,
  Plus,
  ShoppingBag,
  TicketPercent,
  Trash2,
  MessageSquareText,
  Utensils,
  ClipboardCheck,
  AlertCircle,
} from 'lucide-react'
import { cost, description, line, money, totals, type Line, type Product } from '../../../features/pos'
import { Photo, Stepper } from '../Common'
import type { Register } from '../useRegister'
import { sides, drinks, groups, combos, mealOf } from './menu'
import type { Stock } from './orders'

type Base = { r: Register; stock: Stock }
type Edit = (item: Product, index?: number) => void
export type Draft = {
  photo: number
  index?: number
  variant: number
  qty: number
  extra: boolean
  back: 'order' | 'menu'
}
const service = ['內用', '外帶']
export function Service({ r }: { r: Register }) {
  return (
    <div className="bd-service" role="group" aria-label="用餐方式">
      {service.map((name, i) => (
        <button key={name} aria-pressed={r.order!.service === name} onClick={() => r.update({ service: name })}>
          {i ? <ShoppingBag size={20} /> : <Utensils size={19} />}
          {name}
        </button>
      ))}
    </div>
  )
}

const english = ['', 'MEALS', 'BURGERS', 'SIDES', 'DRINKS']
export function Browse({
  r,
  stock,
  group,
  select,
  edit,
  review,
}: Base & { group: number; select: (i: number) => void; edit: Edit; review: () => void }) {
  const order = r.order!
  const { total, count } = totals(order)
  const room = stock.room(order)
  const issue = stock.check(order)
  return (
    <>
      <nav className="bd-categories" aria-label="餐點分類">
        {groups.map((label, i) => (
          <button key={label} aria-pressed={i === group} onClick={() => select(i)}>
            {label}
          </button>
        ))}
      </nav>
      <main className="bd-catalogue" key={group} aria-label="菜單">
        <h1 className="bd-sr">日日堡自助點餐</h1>
        {(group ? [group] : [1, 2, 3, 4]).map((i) => (
          <section key={i} className={'bd-section bd-set-' + i}>
            <h2>
              {groups[i]}
              <small>{english[i]}</small>
            </h2>
            <div className="bd-grid">
              {r.products
                .filter((p) => p.category === groups[i])
                .map((item) => {
                  const availability = room.first(item)
                  const qty = order.lines.filter((l) => l.item.photo === item.photo).reduce((a, l) => a + l.qty, 0)
                  const adjusted = item.variants[availability.variant][1]
                  return (
                    <button
                      key={item.photo}
                      disabled={!!availability.issue}
                      onClick={() => edit(item)}
                      className="bd-product"
                    >
                      <Photo item={item} />
                      <span className="bd-caption">
                        <b>{item.name}</b>
                        <small>
                          {availability.issue || (i === 1 ? '主餐＋配餐＋飲品' : adjusted ? '含升級配餐' : '')}
                        </small>
                        <strong>
                          {money(item.price + adjusted)}
                          {i === 1 && <i> 起</i>}
                        </strong>
                      </span>
                      {!!qty && (
                        <span className="bd-qty" key={qty}>
                          <Check size={14} />
                          {qty}
                        </span>
                      )}
                      {!availability.issue && (
                        <span className="bd-add">
                          <Plus strokeWidth={3} size={22} />
                        </span>
                      )}
                    </button>
                  )
                })}
            </div>
          </section>
        ))}
      </main>
      <footer className="bd-tray">
        <div className="bd-tray-info">
          <ShoppingBag />
          <span>已選 {count} 件</span>
        </div>
        <div className="bd-tray-selection">
          {order.lines.map((entry, i) => (
            <button
              key={i}
              onClick={() => edit(entry.item, i)}
              aria-label={'修改' + entry.item.name + ' ' + description(entry) + ' × ' + entry.qty}
            >
              <Photo item={entry.item} />
              <b>{entry.qty}</b>
            </button>
          ))}
        </div>
        <div className="bd-price">
          {issue ? <small>{issue}</small> : <small>合計</small>}
          <b key={total}>NT{money(total)}</b>
        </div>
        <button className="bd-next" disabled={!count} onClick={review}>
          確認訂單
          <ArrowRight />
        </button>
      </footer>
    </>
  )
}

type SetDraft = (next: Draft) => void
export function Build({
  r,
  stock,
  draft,
  update,
  close,
}: Base & { draft: Draft; update: SetDraft; close: (save: boolean) => void }) {
  const order = r.order!
  const previous = draft.index === undefined ? undefined : order.lines[draft.index]
  const item = previous?.item ?? r.products[draft.photo]
  const entry = line(item, draft.qty, draft.variant, draft.extra)
  const pair = mealOf(entry)
  const offset = item.category === groups[2] ? 1 : 0
  const { limit } = stock.room(order, previous)
  const current = limit(entry)
  const extraLimit = limit({ ...entry, extra: true })
  const choose = (variant: number) => update({ ...draft, variant })
  function option(index: number, side: boolean) {
    if (!pair) return null
    const info = (side ? sides : drinks)[index]
    const choices = combos
      .map((v, k) => ({ value: v, variant: k + offset }))
      .filter(({ value: v }) => (side ? v.side : v.drink).id === info.id)
    const preferred = choices.find(({ value: v }) => (side ? v.drink === pair.drink : v.side === pair.side))!
    const enabled = (variant: number) => limit({ ...entry, variant }).max > 0
    const choice = enabled(preferred.variant) ? preferred : choices.find((c) => enabled(c.variant))
    const selected = (side ? pair.side : pair.drink).id === info.id
    const issue = choice ? '' : limit({ ...entry, variant: preferred.variant }).issue
    const delta = info.delta ? '+' + money(info.delta) : '不加價'
    return (
      <button key={info.id} aria-pressed={selected} disabled={!choice} onClick={() => choice && choose(choice.variant)}>
        <Photo item={r.products[info.id]} />
        <span>
          {!side && <span className="bd-sr">{pair.side.label}＋</span>}
          {info.label}
        </span>
        <b>{issue || delta}</b>
        {selected && <Check size={17} />}
      </button>
    )
  }
  const toggleVariant =
    item.category === groups[2] ? [0, 1] : item.category === groups[1] ? [] : item.variants.map((_, i) => i)
  return (
    <main className="bd-scroll bd-build">
      <div className="bd-wrap">
        <button className="bd-back" onClick={() => close(false)}>
          <ArrowLeft size={18} />
          返回{draft.back === 'order' ? '訂單' : '選餐'}
        </button>
        <div className="bd-split">
          <div className="bd-product-summary">
            <Photo item={item} />
            <h1>{item.name}</h1>
            <p>{description(entry)}</p>
            {pair && (
              <div className="bd-recipe">
                <span>
                  主餐<b>{money(item.price)}</b>
                </span>
                {offset === 1 && (
                  <span>
                    升級套餐<b>+{money(70)}</b>
                  </span>
                )}
                <span>
                  {r.products[pair.side.id].name}
                  <b>{pair.side.delta ? '+' + money(pair.side.delta) : '已含'}</b>
                </span>
                <span>
                  {r.products[pair.drink.id].name}
                  <b>{pair.drink.delta ? '+' + money(pair.drink.delta) : '已含'}</b>
                </span>
                {entry.extra && item.extra && (
                  <span>
                    {item.extra[0]}
                    <b>+{money(item.extra[1])}</b>
                  </span>
                )}
              </div>
            )}
          </div>
          <div className="bd-choices">
            {!!toggleVariant.length && (
              <section>
                <h2>{offset ? '要升級套餐嗎？' : item.category === groups[3] ? '選擇份量' : '選擇杯型'}</h2>
                <div className="bd-choice-row">
                  {toggleVariant.map((i) => {
                    const upgrade = offset === 1 && i === 1
                    const next = upgrade
                      ? item.variants.findIndex((_, n) => n > 0 && limit({ ...entry, variant: n }).max > 0)
                      : i
                    const valid = next >= 0 && limit({ ...entry, variant: next }).max > 0
                    const [name, delta] = item.variants[i]
                    return (
                      <button
                        key={i}
                        disabled={!valid}
                        onClick={() => choose(next)}
                        aria-pressed={upgrade ? !!pair : i === draft.variant}
                      >
                        {upgrade ? '升級套餐' : name}
                        <b>{!valid ? '暫無供應' : delta ? '+' + money(delta) : '原價'}</b>
                      </button>
                    )
                  })}
                </div>
              </section>
            )}
            {pair && (
              <>
                <section>
                  <h2>
                    選一份配餐 <small>中份</small>
                  </h2>
                  <div className="bd-pair">{sides.map((_, i) => option(i, true))}</div>
                </section>
                <section>
                  <h2>
                    搭一杯飲料 <small>中杯</small>
                  </h2>
                  <div className="bd-pair">{drinks.map((_, i) => option(i, false))}</div>
                </section>
              </>
            )}
            {item.extra && (
              <section>
                <h2>加購</h2>
                <button
                  className="bd-extra"
                  aria-pressed={draft.extra}
                  disabled={!draft.extra && !extraLimit.max}
                  onClick={() => update({ ...draft, extra: !draft.extra })}
                >
                  <span>{draft.extra && <Check size={17} />}</span>
                  {item.extra[0]}
                  <b>{!draft.extra && !extraLimit.max ? extraLimit.issue : '+' + money(item.extra[1])}</b>
                </button>
              </section>
            )}
          </div>
        </div>
      </div>
      <footer className="bd-actions">
        <div aria-live="polite">
          <b>{item.name}</b>
          <small>{current.issue || description(entry)}</small>
        </div>
        <Stepper
          name={item.name}
          min={1}
          max={current.max}
          qty={entry.qty}
          onChange={(qty) => update({ ...draft, qty })}
        />
        <button className="bd-next" onClick={() => close(true)} disabled={!!current.issue}>
          {previous ? '更新餐點' : '加入訂單'}{' '}
          <span className="bd-now" key={cost(entry)}>
            {money(cost(entry))}
          </span>
        </button>
      </footer>
    </main>
  )
}

export function Review({ r, stock, edit, back, pay }: Base & { edit: Edit; back: () => void; pay: () => void }) {
  const order = r.order!
  const { subtotal, saving, total, count } = totals(order)
  const issue = stock.check(order)
  return (
    <main className="bd-scroll">
      <div className="bd-wrap">
        <button className="bd-back" onClick={back}>
          <ArrowLeft size={19} />
          繼續點餐
        </button>
        <div className="bd-review">
          <section>
            <h1>
              我的餐點 <small>{count} 件</small>
            </h1>
            {order.lines.map((entry, i) => {
              const cap = stock.room(order, entry).limit(entry)
              return (
                <div key={i} className="bd-line">
                  <button onClick={() => edit(entry.item, i)}>
                    <Photo item={entry.item} />
                    <span>
                      <b>{entry.item.name}</b>
                      <span>{description(entry)}</span>
                      <small>
                        {cap.issue || '修改內容'}
                        <ChevronRight size={15} />
                      </small>
                    </span>
                  </button>
                  <Stepper
                    name={entry.item.name}
                    qty={entry.qty}
                    max={cap.max}
                    onChange={(qty) => {
                      if (!qty && order.lines.length === 1) {
                        r.update({ lines: [], discount: 0, note: '' })
                        back()
                      } else r.change({ ...entry, qty }, entry)
                    }}
                  />
                  <strong>{money(cost(entry))}</strong>
                </div>
              )
            })}
            <button className="bd-remove" disabled={!r.access.can('cancel')} onClick={() => r.show({ name: 'clear' })}>
              <Trash2 size={16} />
              清空訂單
            </button>
          </section>
          <aside className="bd-paper">
            <h2>
              <ClipboardCheck size={23} />
              {order.service} · 訂單摘要
            </h2>
            <button onClick={() => r.show({ name: 'discount' })} disabled={!r.access.can('discount')}>
              <TicketPercent />
              {saving ? '更換優惠' : '套用優惠'}
              <ChevronRight size={17} />
            </button>
            <button onClick={() => r.show({ name: 'note' })}>
              <MessageSquareText />
              {order.note || '訂單備註'}
              <ChevronRight size={17} />
            </button>
            <div>
              餐點小計<b>{money(subtotal)}</b>
            </div>
            {!!saving && (
              <div>
                折扣 {order.discount}%<b>−{money(saving)}</b>
              </div>
            )}
            <div className="bd-sum">
              合計<b>NT{money(total)}</b>
            </div>
            {issue && (
              <p role="alert">
                <AlertCircle size={18} />
                {issue}，請修改餐點。
              </p>
            )}
            <button className="bd-next" disabled={!count || !!issue} onClick={pay}>
              前往付款
              <ArrowRight />
            </button>
          </aside>
        </div>
      </div>
    </main>
  )
}
