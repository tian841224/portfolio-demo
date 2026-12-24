import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { MemoryRouter, useInRouterContext, useLocation, useNavigationType, useSearchParams } from 'react-router'
import {
  ArrowLeft,
  ArrowUpRight,
  Check,
  CircleCheck,
  LayoutGrid,
  List,
  MapPinned,
  RotateCcw,
  Search,
  X,
} from 'lucide-react'
import '@fontsource/noto-serif-tc/400.css'
import '@fontsource-variable/manrope'
import { books, branches, date, inUse, sections, titleId, year, type Action, type Branch } from './catalog'
import {
  action,
  advance,
  bookmark,
  defaults,
  editions,
  findVolumes,
  grouped,
  libraryKey,
  restore,
  siblings,
  snapshot,
  start,
  type Filters,
  type Volume,
} from './library'
import { Account, Circulation, Holdings, Row, Save, Status } from './Borrow'
import { Cover } from './Covers'
import { directions, Floor, Mark, Rack } from './Floor'
import './stacks.css'
import './catalogue.css'

const navigation = ['館藏書架', '館內地圖', '我的借閱']
const views = ['books', 'map', 'loans']
const index = (value: string | null, max: number, fallback: number) => {
  if (!value || !/^\d+$/.test(value) || Number(value) >= max) return fallback
  return Number(value)
}

export default function Stacks() {
  return useInRouterContext() ? (
    <Catalogue persist />
  ) : (
    <MemoryRouter>
      <Catalogue />
    </MemoryRouter>
  )
}

function Catalogue({ persist = false }: { persist?: boolean }) {
  const [lib, update] = useState(() => {
    try {
      return persist ? restore(sessionStorage.getItem(libraryKey)) : start()
    } catch {
      return start()
    }
  })
  const [urlParams, route] = useSearchParams()
  const location = useLocation()
  // Keep touch controls and Chinese text entry responsive while the router commits URL changes.
  // Browser back and forward restore the complete filter set in one update.
  const type = useNavigationType()
  const [params, setParams] = useState(urlParams)
  useLayoutEffect(() => {
    if (type === 'POP') setParams(urlParams)
  }, [type, urlParams])
  const detail = params.get('view') === 'book'
  const view = Math.max(0, views.indexOf(params.get(detail ? 'from' : 'view') || ''))
  const branch = index(params.get('site'), 2, 0) as Branch
  const bay = index(params.get('bay'), sections.length, 0)
  const tab = index(params.get('tab'), 3, 0)
  const filters: Filters = {
    q: params.get('q') ?? '',
    branch: index(params.get('branch'), 2, -1),
    section: index(params.get('section'), sections.length, -1),
    edition: index(params.get('edition'), editions.length, -1),
    only: params.get('only') === '1',
  }
  const list = params.get('list') === '1'
  const volume = detail ? lib.items.find((v) => String(v.id) === params.get('id')) : undefined
  const matches = findVolumes(lib, filters)
  const results = grouped(matches)
  const count = lib.items.filter(inUse).length
  const searchBox = useRef<HTMLInputElement>(null)
  const main = useRef<HTMLElement>(null)
  const previous = useRef({ y: 0, id: -1 })
  const [receipt, tell] = useState({ title: '', address: '' })
  const address = location.pathname + '?' + params.toString()
  const notice = receipt.address === address ? receipt.title : ''
  const notify = (title: string) => tell({ title, address })

  function go(patch: Record<string, number | string | undefined>, replace = false) {
    const next = new URLSearchParams(params)
    for (const [key, val] of Object.entries(patch)) {
      if (val === undefined || val === '' || val === -1) next.delete(key)
      else next.set(key, String(val))
    }
    notify('')
    setParams(next)
    route(next, { state: location.state, replace })
  }
  function filter(patch: Partial<Filters>) {
    const f = { ...filters, ...patch }
    go({ ...f, only: f.only ? 1 : undefined }, true)
  }
  function navigate(page: number, extra: Record<string, string | number | undefined> = {}) {
    previous.current = { y: 0, id: -1 }
    go({ view: views[page], from: undefined, id: undefined, ...extra })
    document.documentElement.scrollTop = 0
  }
  function open(v: Volume) {
    if (!volume) previous.current = { y: window.scrollY, id: v.id }
    go({ view: 'book', from: views[view], id: v.id }, !!volume)
  }
  function back() {
    go({ view: views[view], from: undefined, id: undefined }, true)
  }
  function selectBay(target: number) {
    navigate(1, { bay: target, site: volume?.branch ?? branch })
  }
  function act(kind: Action, pickup?: Branch) {
    if (!volume) return
    const next = action(lib, volume.id, kind, pickup)
    if (next === lib) return
    update(next)
    notify(next.log[0].summary)
  }
  function pass(days: 1 | 7) {
    const next = advance(lib, days)
    update(next)
    const updates = next.log.filter((line) => line.day > lib.day)
    const text = updates.length
      ? updates.map((e) => '《' + books[titleId(e.id)].title + '》' + e.summary).join('。')
      : ''
    notify('已到 ' + date(next.day) + (text ? '。' + text : ''))
  }

  useEffect(() => {
    if (!persist) return
    try {
      sessionStorage.setItem(libraryKey, snapshot(lib))
    } catch {
      /* Browsers can disable storage. */
    }
  }, [lib, persist])

  useEffect(() => {
    if ((detail && !volume) || (!detail && params.has('view') && !views.includes(params.get('view')!))) {
      const safe = new URLSearchParams(params)
      safe.set('view', views[view])
      safe.delete('from')
      safe.delete('id')
      setParams(safe)
      route(safe, { state: location.state, replace: true })
    }
  }, [params, route, location.state, detail, view, volume])

  const title = volume ? titleId(volume.id) : null
  useLayoutEffect(() => {
    if (title !== null) {
      document.documentElement.scrollTop = 0
      main.current?.querySelector('h1')?.focus({ preventScroll: true })
    } else if (previous.current.id >= 0) {
      const { y, id } = previous.current
      document.documentElement.scrollTop = y
      main.current?.querySelector<HTMLElement>('[data-book="' + id + '"]')?.focus({ preventScroll: true })
    }
  }, [title])
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && volume && !(e.target instanceof HTMLSelectElement)) {
        e.preventDefault()
        back()
      }
      if (e.key === '/' && !e.metaKey && !e.ctrlKey && !(e.target instanceof HTMLInputElement) && searchBox.current) {
        e.preventDefault()
        searchBox.current.focus()
      }
    }
    document.addEventListener('keydown', key)
    return () => document.removeEventListener('keydown', key)
  })

  const currentBook = volume && books[titleId(volume.id)]
  const sameTitle = volume ? siblings(lib, volume.id) : []
  const copiesHere = lib.items.filter((v) => v.branch === branch && v.bay === bay).sort((a, b) => a.level - b.level)
  const banner = notice && (
    <div className="st-notice" role="status">
      <CircleCheck size={18} />
      {notice}
    </div>
  )
  return (
    <div className="stacks">
      <header className="st-header">
        <div className="st-wrap">
          <button
            className="st-logo"
            onClick={() =>
              navigate(0, {
                q: undefined,
                branch: undefined,
                edition: undefined,
                section: undefined,
                only: undefined,
                list: undefined,
              })
            }
            aria-label="川頁圖書館 STACKS LIBRARY 首頁"
          >
            <Mark />
            <span>
              川頁圖書館<small>STACKS　LIBRARY</small>
            </span>
          </button>
          <nav aria-label="讀者服務">
            {navigation.map((name, i) => (
              <button
                key={name}
                onClick={() =>
                  navigate(
                    i,
                    i === 2 ? { tab: undefined } : i === 1 && volume ? { site: volume.branch, bay: volume.bay } : {},
                  )
                }
                aria-current={i === view ? 'page' : undefined}
              >
                {name}
                {i === 2 && <small>{count}</small>}
              </button>
            ))}
          </nav>
        </div>
      </header>
      <main className="st-wrap" ref={main}>
        {volume && currentBook ? (
          <article className="st-detail">
            <div className="st-detail-nav">
              <button onClick={back} className="st-back">
                <ArrowLeft size={18} />
                回到{navigation[view]}
              </button>
              <Save
                active={lib.saved.includes(currentBook.id)}
                toggle={() => {
                  update(bookmark(lib, volume.id))
                  notify(lib.saved.includes(currentBook.id) ? '已移出收藏' : '已加入「我的借閱」收藏書單')
                }}
              />
            </div>
            <div className="st-title-block">
              <div className="st-portrait">
                <Cover book={currentBook} />
                {volume.edition === 1 && <span className="st-edition">大字版</span>}
              </div>
              <div className="st-info">
                <div className="st-imprint">
                  <span>{sections[volume.bay][1]}</span>
                  <span>{volume.imprint}</span>
                  <span>{volume.year} 年</span>
                  <span>{editions[volume.edition]}</span>
                </div>
                <h1 tabIndex={-1}>{volume.title}</h1>
                <h2>{volume.author} 著</h2>
                <p>{volume.description}</p>
                <div className="st-count">
                  <b>館藏 {sameTitle.length} 冊</b>
                  <span>{sameTitle.filter((v) => v.copy.status === 'shelf').length} 冊在架</span>
                </div>
                <Holdings book={volume} lib={lib} open={open} />
                <Circulation key={volume.id} book={volume} lib={lib} act={act} open={open} pass={() => pass(1)} />
                {banner}
              </div>
            </div>
            <div className="st-locate">
              <div>
                <h2>
                  <MapPinned size={22} />
                  館藏位置
                </h2>
                <div className="st-rack">
                  <Rack level={volume.level} />
                  <div>
                    <strong>
                      {branches[volume.branch]} {volume.branch + 1}F　{sections[volume.bay][0]} 架 · 第 {volume.level}{' '}
                      層
                    </strong>
                    <span>索書號　{volume.call}</span>
                  </div>
                </div>
                <p>
                  {directions(volume.bay, volume.branch)}，由上往下數第 {volume.level} 層。
                </p>
                {volume.copy.status !== 'shelf' && <p>本冊目前不在架上，圖示為平時的陳列位置。</p>}
                <button className="st-under" onClick={() => selectBay(volume.bay)}>
                  查看同架書籍
                  <ArrowUpRight size={16} />
                </button>
              </div>
              <Floor bay={volume.bay} branch={volume.branch} select={selectBay} />
            </div>
          </article>
        ) : view === 0 ? (
          <section className="st-browse">
            <div className="st-search">
              <h1>
                館藏書架
                <small aria-live="polite">
                  {results.length} 種 · {matches.length} 冊
                </small>
              </h1>
              <div className="st-field">
                <Search size={23} strokeWidth={1.75} />
                <input
                  ref={searchBox}
                  type="search"
                  aria-label="搜尋館藏"
                  placeholder="書名、作者、索書號或條碼"
                  value={filters.q}
                  onChange={(e) => filter({ q: e.target.value })}
                />
                {filters.q ? (
                  <button
                    type="button"
                    aria-label="清除搜尋"
                    onClick={() => {
                      filter({ q: '' })
                      searchBox.current?.focus()
                    }}
                  >
                    <X size={19} />
                  </button>
                ) : (
                  <kbd>/</kbd>
                )}
              </div>
            </div>
            <div className="st-tools">
              <div className="st-categories" role="group" aria-label="主題分類">
                {['全部', ...sections.map((s) => s[1])].map((name, i) => (
                  <button
                    key={name}
                    aria-pressed={filters.section === i - 1}
                    onClick={() => filter({ section: i - 1 })}
                  >
                    {name}
                  </button>
                ))}
              </div>
              <div className="st-switch">
                <select
                  aria-label="館藏分館"
                  value={filters.branch}
                  onChange={(e) => filter({ branch: +e.target.value })}
                >
                  <option value="-1">全部館別</option>
                  {branches.map((name, i) => (
                    <option key={i} value={i}>
                      {name}
                    </option>
                  ))}
                </select>
                <select
                  aria-label="版本篩選"
                  value={filters.edition}
                  onChange={(e) => filter({ edition: +e.target.value })}
                >
                  <option value="-1">全部版本</option>
                  {editions.map((name, i) => (
                    <option key={i} value={i}>
                      {name}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  role="switch"
                  aria-checked={filters.only}
                  onClick={() => filter({ only: !filters.only })}
                >
                  <i>
                    <Check size={12} />
                  </i>
                  只看在架
                </button>
                <span />
                <button
                  type="button"
                  aria-label="書封陳列"
                  title="書封陳列"
                  aria-pressed={!list}
                  onClick={() => go({ list: undefined }, true)}
                >
                  <LayoutGrid size={19} />
                </button>
                <button
                  type="button"
                  aria-label="資料列表"
                  title="資料列表"
                  aria-pressed={list}
                  onClick={() => go({ list: 1 }, true)}
                >
                  <List size={21} />
                </button>
              </div>
            </div>
            {!results.length ? (
              <div className="st-empty">
                <h2>找不到符合條件的書。</h2>
                <button className="st-under" onClick={() => filter(defaults)}>
                  清除搜尋和分類 <RotateCcw size={15} />
                </button>
              </div>
            ) : list ? (
              <div className="st-list">
                {results.map(({ item }) => (
                  <Row key={item.id} day={lib.day} book={item} open={open} />
                ))}
              </div>
            ) : (
              <div className="st-shelves">
                {results.map(({ item, count, available }) => (
                  <button className="st-book" data-book={item.id} key={item.id} onClick={() => open(item)}>
                    <span className="st-display">
                      <Cover book={books[titleId(item.id)]} />
                    </span>
                    <span className="st-caption">
                      <b>{item.title}</b>
                      <span>
                        {item.author}
                        <Status book={item} />
                      </span>
                      <small>
                        {item.edition === 1 ? '大字版 · ' : ''}
                        {count > 1 ? available + ' / ' + count + ' 冊在架' : branches[item.branch]}
                      </small>
                    </span>
                  </button>
                ))}
              </div>
            )}
          </section>
        ) : (
          <section className="st-service">
            <div className="st-search">
              <h1>{navigation[view]}</h1>
              {view === 1 ? (
                <div className="st-branches" role="group" aria-label="館內地圖分館">
                  {branches.map((name, i) => (
                    <button key={i} aria-pressed={branch === i} onClick={() => go({ site: i }, true)}>
                      {name} {i + 1}F
                    </button>
                  ))}
                </div>
              ) : (
                <small>模擬讀者服務</small>
              )}
            </div>
            {view === 1 ? (
              <div className="st-floor">
                <div>
                  <Floor bay={bay} branch={branch} select={(id) => go({ bay: id }, true)} />
                  <p>點選書架，查看找書路線和同架書籍。</p>
                </div>
                <div className="st-lists">
                  <h2>
                    {sections[bay][0]} 架　{sections[bay][1]}{' '}
                    <small>
                      {copiesHere.filter((b) => b.copy.status === 'shelf').length} / {copiesHere.length} 冊在架
                    </small>
                  </h2>
                  <p>{directions(bay, branch)}。</p>
                  {copiesHere.map((b) => (
                    <Row book={b} key={b.id} day={lib.day} open={open} />
                  ))}
                  {!copiesHere.length && <p>這座書架暫無藏書。</p>}
                </div>
              </div>
            ) : (
              <>
                {banner}
                <Account
                  lib={lib}
                  open={open}
                  tab={tab}
                  select={(index) => go({ tab: index }, true)}
                  pass={pass}
                  reset={() => {
                    update(start())
                    go({ tab: 0 }, true)
                  }}
                />
              </>
            )}
          </section>
        )}
      </main>
      <footer className="st-wrap">
        <span>川頁圖書館</span>
        <span>
          自助借閱模擬　·　{year(lib.day)} 年 {date(lib.day)}
        </span>
      </footer>
    </div>
  )
}
