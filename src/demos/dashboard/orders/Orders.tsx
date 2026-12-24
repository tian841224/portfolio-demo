import { useEffect, useState, useRef } from 'react'
import { useLocation, useSearchParams } from 'react-router'
import { ChevronDown, RotateCcw, Search, X } from 'lucide-react'
import {
  apply,
  balance,
  current,
  filters,
  initial,
  money,
  search,
  tags,
  type Action,
  type Cmd,
  type Order,
} from './fulfillment'
import Modals, { type Panel } from './Modals'
import Detail from './Detail'
import './orders.css'

export const key = 'pile.orders.v1'
function read() {
  try {
    return sessionStorage.getItem(key) ?? '[]'
  } catch {
    return null
  }
}
function load() {
  const revision = read()
  try {
    const actions: Action[] = JSON.parse(revision ?? '[]')
    return { actions, list: actions.reduce(apply, initial()), revision, error: '' }
  } catch {
    return {
      actions: [] as Action[],
      list: initial(),
      revision,
      error: '訂單紀錄損壞，已載入示範資料。',
    }
  }
}
function Logo() {
  return (
    <div className="pi-logo">
      <svg aria-hidden viewBox="0 0 40 40">
        <path d="M2 28 17 15l21 6-14 14Z" fill="#244ec3" />
        <path d="M2 21 17 8l21 6-14 14Z" fill="#f6be29" />
        <path d="M2 14 17 1l21 6-14 14Z" fill="#e63c20" />
      </svg>
      <b>PILE</b> 疊紙
    </div>
  )
}
function Row({ o, active, open }: { o: Order; active: boolean; open: () => void }) {
  const first = tags(o)[0]
  return (
    <button className="pi-row" onClick={open} aria-current={active ? 'page' : undefined}>
      <span>
        <strong>{o.buyer}</strong> <b>{o.id}</b>
      </span>
      <span>
        <em data-state={first}>{current(o)}</em>
        <small>
          {o.units.length} 件 · {money(balance(o).retained)}
        </small>
      </span>
    </button>
  )
}
export default function Orders() {
  const [data, set] = useState(load)
  const [alert, warn] = useState(data.error)
  const [panel, show] = useState<Panel>()
  const [params, navigate] = useSearchParams()
  const location = useLocation()
  const buyer = params.get('view') === 'track'
  const isList = !buyer && params.get('view') === 'list'
  const filter = filters.find((f) => params.get('filter') === f) ?? '全部'
  const q = params.get('q') ?? ''
  const rows = search(data.list, filter, q)
  const exact = data.list.find((order) => order.id === params.get('id'))
  const unknown = !!params.get('id') && !exact
  const o = exact ?? rows[0] ?? data.list[0]
  const input = useRef<HTMLInputElement>(null)
  useEffect(() => {
    if (input.current && document.activeElement !== input.current) input.current.value = q
  }, [q])
  const selected = rows.includes(o)
  function go(view: string, id?: string, next = filter, query = q, replace = false) {
    show(undefined)
    warn('')
    const route: Record<string, string> = { view }
    if (id) route.id = id
    if (next !== '全部') route.filter = next
    if (query) route.q = query
    else if (input.current) input.current.value = ''
    navigate(route, { state: location.state, replace })
    document.documentElement.scrollTop = 0
  }
  useEffect(() => {
    function close() {
      show(undefined)
      warn('')
    }
    window.addEventListener('popstate', close)
    return () => window.removeEventListener('popstate', close)
  }, [])
  function save(cmd: Cmd | 'reset') {
    show(undefined)
    document.documentElement.scrollTop = 0
    try {
      if (data.revision !== read()) {
        set(load())
        throw new Error('訂單已有異動，請再次核對。')
      }
      const action = cmd === 'reset' ? null : { id: o.id, revision: o.history.length, cmd }
      const list = action ? apply(data.list, action) : initial()
      const actions = action ? [...data.actions, action] : []
      let revision = data.revision,
        error = ''
      try {
        const raw = JSON.stringify(actions)
        sessionStorage.setItem(key, raw)
        revision = raw
      } catch {
        error = '本分頁無法暫存。重整後操作將遺失。'
      }
      set({ list, actions, revision, error })
      if (!action) go('order', list[0].id, '全部', '', true)
      else if (isList || params.get('id') !== o.id) go(buyer ? 'track' : 'order', o.id, filter, q, true)
      warn(error)
    } catch (e) {
      warn(e instanceof Error ? e.message : '請再次核對訂單。')
    }
  }
  return (
    <div className={'pi' + (buyer ? ' pi-buyer' : '') + (isList ? ' pi-list' : '')}>
      <header className="pi-bar">
        <div className="pi-bar-inner">
          <Logo />
          <h2>{buyer ? '包裹追蹤' : '訂單管理'}</h2>
          <small>示範商店</small>
          <button
            className="pi-reset"
            aria-label="重設示範"
            onClick={() => show({ title: '重設示範' })}
          >
            <RotateCcw size={16} />
            <span>重設示範</span>
          </button>
        </div>
      </header>
      {alert && (
        <div role="alert">
          {alert}
          <button aria-label="關閉提醒" onClick={() => warn('')}>
            <X size={17} />
          </button>
        </div>
      )}
      <main className="pi-work">
        {!buyer && (
          <nav aria-label="訂單列表">
            <div className="pi-filters">
              <div className="pi-between">
                <label>
                  <select
                    aria-label="訂單狀態"
                    value={filter}
                    onChange={(e) =>
                      go(
                        'list',
                        undefined,
                        filters.find((f) => f === e.target.value),
                        q,
                      )
                    }
                  >
                    {filters.map((f) => (
                      <option value={f} key={f}>
                        {f === '全部' ? '全部訂單' : f} ({search(data.list, f, '').length})
                      </option>
                    ))}
                  </select>
                  <ChevronDown size={18} />
                </label>
              </div>
              <div className="pi-search">
                <Search size={18} />
                <input
                  ref={input}
                  defaultValue={q}
                  placeholder="單號、姓名或商品"
                  aria-label="搜尋訂單"
                  onChange={(e) => go('list', undefined, filter, e.target.value, true)}
                />
                {q && (
                  <button
                    aria-label="清除搜尋"
                    onClick={() => {
                      go('list', undefined, filter, '', true)
                      input.current?.focus()
                    }}
                  >
                    <X size={17} />
                  </button>
                )}
              </div>
              <div className="pi-quick">
                {(['待出貨', '未取退回', '待退款'] as const).map((f) => (
                  <button
                    key={f}
                    aria-pressed={filter === f}
                    onClick={() => go('list', undefined, filter === f ? '全部' : f, q)}
                  >
                    {f}
                  </button>
                ))}
              </div>
            </div>
            <div className="pi-rows">
              {rows.map((r) => (
                <Row key={r.id} o={r} active={!unknown && o === r} open={() => go('order', r.id)} />
              ))}
              {!rows.length && (
                <div className="pi-no">
                  <p>沒有符合的訂單</p>
                  <button className="pi-sub" onClick={() => go('list', undefined, '全部', '')}>
                    查看全部
                  </button>
                </div>
              )}
            </div>
          </nav>
        )}
        <div className="pi-page">
          {!buyer && !isList && !selected && (
            <div className="pi-notice">
              此訂單已移出目前篩選結果。
              <button onClick={() => go('list', undefined, '全部', '')}>查看全部</button>
            </div>
          )}
          {unknown ? (
            <div className="pi-no">
              <p>找不到這筆訂單</p>
              <button className="pi-sub" onClick={() => go('list', undefined, '全部', '')}>
                回店家列表
              </button>
            </div>
          ) : !isList || selected ? (
            <Detail
              key={o.id}
              o={o}
              buyer={buyer}
              show={show}
              back={() => go('list', selected ? o.id : undefined)}
              switchRole={() => go(buyer ? 'order' : 'track', o.id)}
            />
          ) : (
            <p className="pi-no">請重新選擇訂單</p>
          )}
        </div>
      </main>
      {panel && <Modals order={o} panel={panel} close={() => show(undefined)} commit={save} />}
    </div>
  )
}
