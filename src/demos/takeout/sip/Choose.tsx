import { useEffect, useRef, useState, type ReactNode } from 'react'
import { ArrowRight, Check, Minus, Plus, X } from 'lucide-react'
import { Glass, Landscape } from './Glass'
import {
  cups,
  details,
  drink,
  ice,
  sizes,
  styles,
  subtotal,
  sugar,
  teas,
  toggleExtra,
  toppings,
  unit,
  type Recipe,
} from './tea'
import {
  capacity,
  clock,
  configure,
  deadlines,
  fixed,
  nextPickup,
  normalize,
  period,
  photo,
  slotError,
  sold,
  stores,
  type Shop,
} from './orders'

export function Sheet({
  title,
  close,
  children,
  large = false,
}: {
  title: string
  close: () => void
  children: ReactNode
  large?: boolean
}) {
  const modal = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dlg = modal.current!
    if (dlg.showModal) dlg.showModal()
    else dlg.setAttribute('open', '')
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      dlg.close?.()
      document.body.style.overflow = previous
    }
  }, [])
  return (
    <dialog
      className={'sip-sheet' + (large ? ' sip-wide' : '')}
      ref={modal}
      aria-label={title}
      onClick={(e) => {
        if (e.target === e.currentTarget) close()
      }}
      onCancel={(e) => {
        e.preventDefault()
        close()
      }}
    >
      <div className="sip-inside">
        <button className="sip-close" aria-label="關閉" onClick={close}>
          <X size={20} />
        </button>
        {children}
      </div>
    </dialog>
  )
}

function Choices({
  title,
  options,
  value,
  select,
  labels,
  restricted,
}: {
  title: string
  options: string[]
  value: number
  select: (i: number) => void
  labels?: string[]
  restricted?: (n: number) => string
}) {
  return (
    <fieldset className="sip-choices">
      <legend>{title}</legend>
      <div>
        {options.map((text, i) => {
          const block = restricted?.(i)
          return (
            <button key={text} aria-pressed={value === i} disabled={!!block} onClick={() => select(i)}>
              {text}
              {(block || labels?.[i]) && <small>{block || labels![i]}</small>}
            </button>
          )
        })}
      </div>
    </fieldset>
  )
}

export function Mix({
  shop,
  base,
  editId,
  close,
  finish,
}: {
  shop: Shop
  base: Recipe
  editId?: number
  close: () => void
  finish: (r: Recipe) => void
}) {
  const [r, set] = useState(base)
  const [illustrated, setIllustrated] = useState(false)
  const d = shop.draft
  const edited = d.lines.find((i) => i.id === editId)
  const owner = edited?.owner ?? d.owner
  const update = (patch: Partial<Recipe>) => set(normalize({ ...r, ...patch }))
  const cost = (n: number) => (n ? '＋' + n : '')
  const missing = (recipe: Recipe) => (sold(d.branch, recipe) ? '售完' : '')
  const cap = Math.max(...stores[d.branch].capacity)
  const count = cups(d.lines) + (r.quantity - (edited?.quantity ?? 0))
  const invalid = count > cap || !!missing(r)
  return (
    <Sheet title="調製飲品" large close={close}>
      <section className="sip-mix">
        <div className="sip-view" data-photo={!illustrated}>
          {illustrated ? (
            <>
              <Landscape />
              <Glass recipe={r} />
            </>
          ) : (
            <img className="sip-sample" src={photo(r)} alt={drink(r) + '參考飲品照'} />
          )}
          <div className="sip-switch" role="group" aria-label="飲品預覽">
            <button aria-pressed={!illustrated} onClick={() => setIllustrated(false)}>
              飲品照
            </button>
            <button aria-pressed={illustrated} onClick={() => setIllustrated(true)}>
              配方圖
            </button>
          </div>
          <div className="sip-slip">
            <b>{drink(r)}</b>
            <span>
              {details(r)
                .split('、')
                .map((item, i, list) => (
                  <em key={item}>
                    {item}
                    {i < list.length - 1 ? '、' : ''}
                  </em>
                ))}
            </span>
          </div>
        </div>
        <div className="sip-mixer">
          <header>
            <span>
              {owner === '我' ? '我的飲料' : owner + '的飲料'}　／　{stores[d.branch].name}
            </span>
            <h2>
              {drink(r)} <b>${unit(r)}</b>
            </h2>
            <p>
              {teas[r.tea].scent}
              {r.style === 1 && '含乳製品。'}
              {fixed(r) && '蜂蜜檸檬漿，甜度固定。'}
            </p>
          </header>
          <Choices
            title="基茶"
            options={teas.map((t) => t.name)}
            labels={teas.map((t) => '$' + t.cost)}
            value={r.tea}
            select={(tea) => update({ tea })}
            restricted={(tea) => missing({ ...r, tea })}
          />
          <Choices
            title="調味"
            options={styles.map((t) => t.name)}
            labels={styles.map((s) => cost(s.cost))}
            value={r.style}
            select={(style) => update({ style })}
            restricted={(style) => missing({ ...r, style })}
          />
          <Choices
            title="杯型"
            options={sizes.map((t) => t.name)}
            labels={sizes.map((t) => t.volume + ' ml ' + cost(t.cost))}
            value={r.size}
            select={(size) => update({ size })}
          />
          {fixed(r) ? (
            <div className="sip-fixed">甜度固定為半糖</div>
          ) : (
            <Choices title="甜度" options={sugar} value={r.sugar} select={(sugar) => update({ sugar })} />
          )}
          <Choices title="冰量" options={ice} value={r.ice} select={(ice) => update({ ice })} />
          <fieldset className="sip-choices">
            <legend>
              加料<small>最多兩種</small>
            </legend>
            <div>
              {toppings.map((e, i) => (
                <button
                  key={e.name}
                  aria-pressed={r.extras.includes(i)}
                  disabled={r.extras.length === 2 && !r.extras.includes(i)}
                  onClick={() => update({ extras: toggleExtra(r.extras, i) })}
                >
                  {e.name}
                  <small>{cost(e.cost)}</small>
                </button>
              ))}
            </div>
          </fieldset>
          <p className="sip-hint">無糖指不另加糖，配料本身可能含糖。</p>
          {invalid ? (
            <p className="sip-alert" role="alert">
              {missing(r) ? '此款今日售完。' : '這間門市單筆最多 ' + cap + ' 杯。'}
            </p>
          ) : (
            count > capacity(shop, d.branch, d.pickup) && (
              <p className="sip-alert">目前時段名額不足，結帳前請更換取餐時間。</p>
            )
          )}
          <footer className="sip-actions">
            <div className="sip-mobile-details" aria-live="polite">
              {drink(r)} · {details(r)}
            </div>
            <div className="sip-counter">
              <button
                aria-label="減少杯數"
                disabled={r.quantity <= 1}
                onClick={() => update({ quantity: r.quantity - 1 })}
              >
                <Minus size={17} />
              </button>
              <b>{r.quantity}</b>
              <button
                aria-label="增加杯數"
                disabled={r.quantity >= 9}
                onClick={() => update({ quantity: r.quantity + 1 })}
              >
                <Plus size={17} />
              </button>
            </div>
            <button className="sip-primary" disabled={invalid} onClick={() => finish(r)}>
              {edited ? '儲存修改' : d.group ? '加入團單' : '加入提袋'}　${subtotal(r)} <ArrowRight size={17} />
            </button>
          </footer>
        </div>
      </section>
    </Sheet>
  )
}

export function Setup({
  shop,
  grouping,
  close,
  finish,
}: {
  shop: Shop
  grouping: boolean
  close: () => void
  finish: (state: Shop) => void
}) {
  const d = shop.draft
  const [branch, setBranch] = useState(d.branch)
  const [pickup, setPickup] = useState(() => nextPickup(shop, branch, cups(d.lines), d.pickup))
  const [name, setName] = useState(d.group?.name ?? '辦公室下午茶')
  const [end, setEnd] = useState(d.group?.deadline ?? d.pickup - 20)
  const slots = deadlines(shop, pickup)
  const deadline = slots.includes(end) ? end : slots.at(-1)
  const unavailable = d.lines.find((r) => sold(branch, r))
  const count = cups(d.lines)
  const group = grouping ? { name: name.trim(), deadline: deadline ?? 0, closed: false } : null
  const next = configure(shop, branch, pickup, group)
  const title = grouping ? (d.group ? '團單設定' : '開團一起點') : '門市與取餐時間'
  const chooseBranch = (i: number) => {
    setBranch(i)
    setPickup(nextPickup(shop, i, count, pickup))
  }
  return (
    <Sheet title={title} close={close}>
      <div className="sip-dialog">
        <h2>{title}</h2>
        <p className="sip-hint">今日自取　·　模擬時間 {clock(shop.now)}</p>
        {grouping && (
          <label className="sip-field">
            團名
            <input maxLength={18} value={name} onChange={(e) => setName(e.target.value)} />
          </label>
        )}
        <fieldset className="sip-stores">
          <legend>取餐門市</legend>
          {stores.map((s, i) => (
            <button
              key={s.name}
              onClick={() => chooseBranch(i)}
              aria-pressed={branch === i}
              disabled={!!d.group && i !== d.branch}
            >
              <b>{s.name}</b>
              <span>{s.address}</span>
              {branch === i && <Check size={17} />}
            </button>
          ))}
        </fieldset>
        {unavailable && (
          <p className="sip-alert" role="alert">
            {drink(unavailable)}在此店已售完，請先修改提袋或選其他門市。
          </p>
        )}
        {d.group && <p className="sip-hint">開團後固定取餐門市。</p>}
        <fieldset className="sip-slots">
          <legend>取餐時間</legend>
          <div>
            {period.map((t) => {
              const err =
                slotError(shop, branch, t, count) || (grouping && !deadlines(shop, t).length ? '來不及開團' : '')
              return (
                <button key={t} aria-pressed={t === pickup} disabled={!!err} onClick={() => setPickup(t)}>
                  {clock(t)}
                  <small>{err || '可接 ' + capacity(shop, branch, t) + ' 杯'}</small>
                </button>
              )
            })}
          </div>
        </fieldset>
        {grouping && (
          <fieldset className="sip-slots">
            <legend>團員填單截止</legend>
            {slots.length ? (
              <div>
                {slots.map((t) => (
                  <button key={t} aria-pressed={t === deadline} onClick={() => setEnd(t)}>
                    {clock(t)}
                  </button>
                ))}
              </div>
            ) : (
              <p className="sip-alert">請選擇較晚的取餐時間。</p>
            )}
          </fieldset>
        )}
        {grouping && d.group && <p className="sip-hint">儲存後將重新開放收單。</p>}
        <footer className="sip-actions">
          <button className="sip-plain" onClick={close}>
            返回
          </button>
          <button className="sip-primary" disabled={next === shop} onClick={() => finish(next)}>
            {grouping ? (d.group ? '儲存並開放收單' : '建立團單') : '確認自取'}
            <ArrowRight size={17} />
          </button>
        </footer>
      </div>
    </Sheet>
  )
}
