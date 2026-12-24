import { useEffect, useRef, useState } from 'react'
import { useLocation, useSearchParams } from 'react-router'
import {
  ArrowRight,
  ChevronDown,
  ChevronRight,
  MapPin,
  Plus,
  RotateCcw,
  ShoppingBag,
  Store,
  UsersRound,
} from 'lucide-react'
import { cups, drink, toppings, unit, type Line, type Recipe } from './tea'
import {
  clock,
  draftError,
  itemCode,
  locked,
  menu,
  photo,
  remove,
  reorder,
  series,
  serve,
  sold,
  start,
  stillOpen,
  stores,
  submit,
  summary,
  upsert,
  type Shop,
  type Ticket,
} from './orders'
import { Mix, Setup, Sheet } from './Choose'
import { Cart, Identity } from './Cart'
import { Dispatch } from './Dispatch'
import '@fontsource/noto-serif-tc/500.css'
import './sip.css'

const pages = ['menu', 'cart', 'review', 'history', 'desk'] as const
type Page = (typeof pages)[number]
type Popup =
  | { kind: 'setup'; group: boolean }
  | { kind: 'mix'; base: Recipe; id?: number }
  | { kind: 'ask'; title: string; note: string; label: string; confirm: () => void }

export const key = 'sip.tea.shop.2'
function load() {
  try {
    const data = JSON.parse(sessionStorage.getItem(key) ?? 'null') as Shop | null
    if (data?.draft && stores[data.draft.branch] && Array.isArray(data.orders) && Array.isArray(data.draft.lines))
      return data
  } catch {
    /* Storage may be unavailable. */
  }
  return start
}

function Badge() {
  return (
    <svg viewBox="0 0 50 50" width="43" height="43" aria-hidden="true">
      <circle cx="25" cy="25" r="24" fill="currentColor" />
      <g stroke="var(--sip-paper)" strokeWidth="2.5" strokeLinecap="round" fill="none">
        <path d="M12 27H38Q35 38 25 38T12 27ZM18 41H32M11 23H39M16 18H34M19 13H31" />
      </g>
    </svg>
  )
}

export default function Sip() {
  const top = useRef<HTMLElement>(null)
  const [shop, set] = useState(load)
  const [params, setParams] = useSearchParams()
  const location = useLocation()
  const leaving = useRef<string | undefined>(undefined)
  const requested = pages.find((p) => p === params.get('view')) ?? 'menu'
  const [popup, setPopup] = useState<Popup>()
  const [family, setFamily] = useState(0)
  const [notice, note] = useState('')
  const d = shop.draft
  const g = d.group
  const host = d.owner === '我'
  const closed = locked(shop)
  const reviewable = host && !draftError(shop) && (!g || closed)
  const page = requested === 'review' && !reviewable ? 'cart' : requested
  const id = page === 'history' || page === 'desk' ? params.get('id') : null
  const cart = page === 'cart' || page === 'review'
  const visible =
    family === 0
      ? [0, 5, 8, 3, 6, 1, 9, 4, 2, 7, 10, 11].map((i) => menu[i])
      : menu.filter((r) => r.style === [-1, 1, 2, 0][family])
  const waiting = shop.orders.filter(stillOpen)
  const order = shop.orders.find((o) => o.id === id)
  const subtotal = summary(d.lines)
  const config = () => setPopup({ kind: 'setup', group: !!g })
  const begin = () => setPopup({ kind: 'setup', group: true })
  const edit = (line: Line) => setPopup({ kind: 'mix', base: line, id: line.id })
  const mix = (base: Recipe) => setPopup({ kind: 'mix', base })
  const close = () => setPopup(undefined)
  function go(to: Page, id?: string, replace = false) {
    const next: Record<string, string> = id ? { view: to, id } : { view: to }
    if (to !== params.get('view') || (id ?? null) !== params.get('id')) {
      leaving.current = location.key
      setParams(next, { state: location.state, replace })
    }
    close()
    note('')
    top.current?.scrollIntoView?.({ block: 'start' })
    top.current?.focus({ preventScroll: true })
  }
  function ask(title: string, note: string, label: string, confirm: () => void) {
    setPopup({ kind: 'ask', title, note, label, confirm })
  }
  function open(o: Ticket | undefined, desk: boolean) {
    go(desk ? 'desk' : 'history', o?.id)
  }
  function saveOrder() {
    const next = submit(shop)
    if (next === shop) return
    set(next)
    go('history', next.orders[0].id, true)
  }
  function again(o: Ticket) {
    const next = reorder(shop, o)
    const replace = () => {
      if (next === shop) note('本店今日已無合適的時段，請重新選擇門市。')
      else {
        set(next)
        go('cart')
      }
    }
    if (d.lines.length || d.group)
      ask('替換提袋內容？', '會以 ' + o.id + ' 的飲料和成員重新建立提袋，目前的選擇將清除。', '確認替換', replace)
    else replace()
  }
  useEffect(() => {
    if (leaving.current === location.key) return
    leaving.current = undefined
    setPopup(undefined)
    const badView = params.has('view') && params.get('view') !== page
    if (badView || (params.has('id') && !order)) {
      setParams({ view: page }, { state: location.state, replace: true })
    }
  }, [location.key, location.state, params, page, order, setParams])
  useEffect(() => {
    try {
      sessionStorage.setItem(key, JSON.stringify(shop))
    } catch {
      /* Continue in memory. */
    }
  }, [shop])
  useEffect(() => {
    if (!notice) return
    const t = setTimeout(() => note(''), 4000)
    return () => clearTimeout(t)
  }, [notice])
  return (
    <main className="sip-app" ref={top} tabIndex={-1}>
      <header className="sip-head">
        <button className="sip-logo" onClick={() => go('menu')}>
          <Badge />
          三時茶務
        </button>
        <nav aria-label="茶務服務">
          <button aria-current={page === 'menu' ? 'page' : undefined} onClick={() => go('menu')}>
            點飲料
          </button>
          <button aria-current={cart && g ? 'page' : undefined} onClick={() => (g ? go('cart') : begin())}>
            <UsersRound size={16} />
            {g ? '我的團單' : '開團一起點'}
          </button>
          <button aria-current={page === 'history' ? 'page' : undefined} onClick={() => open(undefined, false)}>
            取餐紀錄{waiting.length > 0 && <b>{waiting.length}</b>}
          </button>
          <button aria-current={page === 'desk' ? 'page' : undefined} onClick={() => open(undefined, true)}>
            <Store size={16} />
            門市出杯
          </button>
        </nav>
        <button
          className="sip-reset"
          aria-label="重設展示版"
          onClick={() =>
            ask('重設展示版？', '會清空這個分頁的所有飲料、團單與取餐紀錄。', '確認重設', () => {
              set(start)
              setFamily(0)
              go('menu', undefined, true)
            })
          }
        >
          <RotateCcw size={15} />
          重設
        </button>
        <button className="sip-bag" aria-pressed={cart} onClick={() => go('cart')}>
          <ShoppingBag size={17} />
          {g ? '團單' : '提袋'} <b>{cups(d.lines)}</b>
        </button>
      </header>
      {page === 'menu' ? (
        <>
          <div className="sip-location">
            <button onClick={config} disabled={!host}>
              <MapPin size={17} />
              <b>{stores[d.branch].name}</b>
              <span>今天 {clock(d.pickup)} 自取</span>
              {host && <ChevronDown size={15} />}
            </button>
            {g ? (
              <div className="sip-joint">
                <button className="sip-plain" onClick={() => go('cart')}>
                  {g.name} · {closed ? '已截止' : clock(g.deadline) + ' 截止'} <ChevronRight size={15} />
                </button>
                <Identity shop={shop} set={set} />
              </div>
            ) : (
              <span className="sip-for">臺灣茶　／　門市自取</span>
            )}
          </div>
          <div className="sip-menu">
            <aside className="sip-poster">
              <div className="sip-feature">
                <img src={import.meta.env.BASE_URL + 'sip/afternoon.webp'} alt="茶舖午後日光映在黑糖珍珠紅玉鮮奶茶上" />
                <div>
                  <span>三時招牌</span>
                  <h1>紅玉鮮奶茶</h1>
                  <p>紅玉十八號　・　黑糖珍珠</p>
                  <button onClick={() => (closed ? go('cart') : mix(menu[0]))}>
                    {closed ? '查看團單' : '調一杯　$65'}
                    <ArrowRight size={16} />
                  </button>
                </div>
              </div>
              <button className="sip-invitation" onClick={() => (g ? go('cart') : begin())}>
                <UsersRound size={22} strokeWidth={1.5} />
                <div>
                  <strong>{g ? g.name : '辦公室揪團'}</strong>
                  <span>{g ? (closed ? '已截止 · ' : '收單中 · ') + subtotal : '一起點，按人分帳，一次取餐。'}</span>
                </div>
                <ArrowRight size={18} />
              </button>
            </aside>
            <section className="sip-list">
              <header>
                <h2>茶單</h2>
                <div role="group" aria-label="茶飲系列">
                  {series.map((label, i) => (
                    <button key={label} aria-pressed={family === i} onClick={() => setFamily(i)}>
                      {label}
                    </button>
                  ))}
                </div>
              </header>
              {closed && (
                <button className="sip-closed" onClick={() => go('cart')}>
                  團單已截止，查看團單與結帳 <ArrowRight size={16} />
                </button>
              )}
              <div className="sip-products">
                {visible.map((r, i) => {
                  const ended = sold(d.branch, r)
                  return (
                    <button key={itemCode(r)} disabled={ended || closed} onClick={() => mix(r)}>
                      <div>
                        <img loading={i < 4 ? 'eager' : 'lazy'} src={photo(r)} alt="" />
                        {ended ? (
                          <span>今日售完</span>
                        ) : (
                          <i>
                            <Plus size={17} />
                          </i>
                        )}
                      </div>
                      <strong>{drink(r)}</strong>
                      <span>
                        {r.extras.length
                          ? r.extras.map((e) => toppings[e].name).join('、')
                          : r.style === 2
                            ? r.tea === 3
                              ? '蜂蜜 · 甜度固定'
                              : '鮮榨檸檬'
                            : r.style === 1
                              ? '臺灣鮮乳'
                              : '原葉現泡'}
                        <b>${unit(r)}</b>
                      </span>
                    </button>
                  )
                })}
              </div>
              <p className="sip-hint">中杯 500 ml 參考配方與價格。可依口味調整甜度、冰量與配料。</p>
            </section>
          </div>
          {d.lines.length > 0 && (
            <button className="sip-floating" onClick={() => go('cart')}>
              {g ? '查看團單' : '查看提袋'} <span>{subtotal}</span>
              <ArrowRight size={16} />
            </button>
          )}
        </>
      ) : cart ? (
        <Cart
          shop={shop}
          set={set}
          review={page === 'review'}
          go={go}
          edit={edit}
          configure={config}
          begin={begin}
          drop={(line) =>
            ask('刪除這杯飲料？', line.owner + '的' + drink(line) + ' × ' + line.quantity, '確認刪除', () =>
              set(remove(shop, line.id)),
            )
          }
          end={() =>
            ask('取消這次開團？', '只保留你自己選的飲料，同事的填單將清除。', '確認取消開團', () => {
              set({ ...shop, draft: { ...d, group: null, lines: d.lines.filter((i) => i.owner === '我') } })
            })
          }
          submit={saveOrder}
        />
      ) : (
        <Dispatch
          desk={page === 'desk'}
          props={{
            shop,
            open,
            menu: () => go('menu'),
            order,
            again,
            update: (id, op) => set(serve(shop, id, op)),
            cancel: (o) =>
              ask(
                '取消訂單 ' + o.id + '？',
                o.paid.length
                  ? '已記錄收款，請另行退還同事。取消後收款記號會清除。'
                  : '取消後門市不會製作，取餐紀錄仍會保留。',
                '確認取消訂單',
                () => {
                  set(serve(shop, o.id, { action: '取消' }))
                },
              ),
          }}
        />
      )}
      {popup?.kind === 'mix' && (
        <Mix
          shop={shop}
          base={popup.base}
          editId={popup.id}
          close={close}
          finish={(r) => {
            const next = upsert(shop, r, popup.id)
            if (next === shop) return
            set(next)
            close()
            if (popup.id !== undefined) go('cart')
            else note(drink(r) + ' × ' + r.quantity + ' 已加入' + (g ? '團單' : '提袋'))
          }}
        />
      )}
      {popup?.kind === 'setup' && (
        <Setup
          shop={shop}
          grouping={popup.group}
          close={close}
          finish={(next) => {
            set(next)
            close()
            if (popup.group) go('cart')
          }}
        />
      )}
      {popup?.kind === 'ask' && (
        <Sheet title={popup.title} close={close}>
          <div className="sip-dialog">
            <h2>{popup.title}</h2>
            <p className="sip-hint">{popup.note}</p>
            <footer className="sip-actions">
              <button className="sip-plain" onClick={close}>
                返回
              </button>
              <button
                className="sip-primary"
                onClick={() => {
                  close()
                  popup.confirm()
                }}
              >
                {popup.label}
              </button>
            </footer>
          </div>
        </Sheet>
      )}
      {notice && (
        <div role="status" className="sip-toast">
          {notice}
        </div>
      )}
    </main>
  )
}
