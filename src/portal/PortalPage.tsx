import { useEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigationType, useSearchParams } from 'react-router'
import { categories } from '../demos/registry.ts'
import { currentType, directory, filtersFor, keywordRoutes, matches } from './catalog.ts'
import { DirectoryHeader } from './DirectoryHeader.tsx'
import { DemoCard } from './DemoCard.tsx'
import { Icon } from './Icon.tsx'

type WebsiteType = (typeof directory)[number]

const narrow = '(max-width: 900px)'

function TypeIndex({ active }: { active: WebsiteType }) {
  const [mobile, setMobile] = useState(() => window.matchMedia?.(narrow).matches ?? false)
  const [open, setOpen] = useState(false)
  const nav = useRef<HTMLElement>(null)
  const drawer = useRef<HTMLDialogElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const media = window.matchMedia?.(narrow)
    function resize() {
      setOpen(false)
      setMobile(!!media?.matches)
    }
    media?.addEventListener('change', resize)
    resize()
    return () => media?.removeEventListener('change', resize)
  }, [])

  useEffect(() => {
    if (open) drawer.current?.showModal()
    const menu = nav.current
    const current = menu?.querySelector<HTMLElement>('a[aria-current]')
    if (!menu || !current) return
    if (open) current.focus({ preventScroll: true })
    const revealCurrent = () => {
      const top = current.offsetTop
      const bottom = top + current.offsetHeight
      if (top < menu.scrollTop) menu.scrollTop = top
      else if (bottom > menu.scrollTop + menu.clientHeight) menu.scrollTop = bottom - menu.clientHeight
    }
    revealCurrent()
    window.addEventListener('resize', revealCurrent)
    return () => window.removeEventListener('resize', revealCurrent)
  }, [active.id, open, mobile])

  function close() {
    drawer.current?.close()
  }

  const links = (
    <nav aria-label="網站類型" ref={nav}>
      {directory.map(type => (
        <Link key={type.id} to={'/?type=' + type.id} onClick={close}
          aria-current={type.id === active.id ? 'page' : undefined}>
          {type.label}
          <small aria-hidden="true">{type.entries.length || '規劃中'}</small>
        </Link>
      ))}
    </nav>
  )

  return (
    <aside className="type-index">
      {!mobile ? links : <>
        <button ref={trigger} className="type-trigger" aria-expanded={open} aria-controls="type-drawer"
          aria-haspopup="dialog" onClick={() => setOpen(true)}>
          <Icon name="menu" size={18} /> 網站類型
        </button>
        <dialog id="type-drawer" ref={drawer} aria-labelledby="type-drawer-title"
          onClick={event => { if (event.target === event.currentTarget) close() }}
          onClose={() => { setOpen(false); trigger.current?.focus({ preventScroll: true }) }}>
          <div className="type-sheet">
            <div>
              <strong id="type-drawer-title">網站類型</strong>
              <button aria-label="關閉網站類型" onClick={close}><Icon name="clear" size={21} /></button>
            </div>
            {links}
          </div>
        </dialog>
      </>}
    </aside>
  )
}

function ComingSoon({ type }: { type: WebsiteType }) {
  return (
    <section className="design-plan" aria-label={type.label + '開發規劃'}>
      <p>規劃中，尚未開放操作</p>
      <h2>預計體驗流程</h2>
      <ol>{type.flow.map(step => <li key={step}>{step}</li>)}</ol>
      <h2>版面方向</h2>
      {type.categories.map(key => <p key={key}>{categories[key][1]}</p>)}
    </section>
  )
}

export function PortalPage() {
  const [params, setParams] = useSearchParams()
  const { state } = useLocation()
  const type = currentType(params)
  const tabKey = type.categories.length > 1 ? 'category' : 'industry'
  const category = params.get(tabKey)
  const filterOptions = filtersFor(type.entries)
  const industries = type.id === 'pos'
    ? ['餐飲', '零售', '咖啡廳', '自助結帳']
    : [...new Set(type.entries.flatMap(demo => demo.industry))]
  const tabs = tabKey === 'industry'
    ? industries.map(name => [name, name])
    : type.available.map(key => [key, categories[key][0]])
  const query = params.get('q') ?? ''
  // 保留同步輸入值，避免路由 transition 覆蓋較新的輸入。
  const [input, setInput] = useState(query)
  const navigation = useNavigationType()
  useEffect(() => {
    if (navigation !== 'REPLACE') setInput(query)
  }, [navigation, query])
  const count = filterOptions.filter(({ key }) => key !== tabKey && params.has(key)).length
  const [expanded, setExpanded] = useState(count > 0)
  const results = type.entries.filter(demo => matches(demo, params))
  const alternatives = results.length ? [] : keywordRoutes(query)
  const upcoming = !type.entries.length

  useEffect(() => {
    const entry = state?.focusDemo && document.getElementById('work-' + state.focusDemo)
    if (entry) {
      entry.focus({ preventScroll: true })
      entry.scrollIntoView?.({ block: 'center' })
    } else {
      document.documentElement.scrollTop = 0
    }
  }, [type.id])

  function change(key: string, value: string) {
    const next = new URLSearchParams(params)
    if (key === 'category') next.set('type', type.id)
    if (value) next.set(key, value)
    else next.delete(key)
    setParams(next, { replace: true })
  }

  function search(value: string) {
    setInput(value)
    change('q', value)
  }

  return (
    <div className="directory">
      <DirectoryHeader />
      <main className="directory-main">
        <TypeIndex active={type} />
        <div className="directory-body">
          <div className="directory-tools">
            <h1>{type.label}</h1>
            {!upcoming && (
              <div className="directory-actions">
                <form role="search" onSubmit={event => {
                  event.preventDefault()
                  document.getElementById('results')?.focus()
                }}>
                  <Icon name="search" size={19} />
                  <input type="search" value={input} onChange={event => search(event.target.value)}
                    aria-label="搜尋網站" placeholder="搜尋品牌、產業或風格" />
                  {input && <button type="button" aria-label="清除搜尋" onClick={() => search('')}><Icon name="clear" size={16} /></button>}
                </form>
                <button className="filter-toggle" aria-expanded={expanded} aria-controls="filters" onClick={() => setExpanded(!expanded)}>
                  <Icon name="filters" size={18} />進階篩選{count > 0 && ' (' + count + ')'}
                </button>
              </div>
            )}
          </div>
          {upcoming ? <ComingSoon type={type} /> : (
            <>
              <div id="filters" className="filters" hidden={!expanded}>
                {/* 手機隱藏細分類型的分頁，改由這裡選擇；桌機仍用下方分頁 */}
                <label className="tab-filter">細分類型
                  <select value={category ?? ''} onChange={event => change(tabKey, event.target.value)}>
                    <option value="">不限</option>
                    {tabs.map(([key, label]) => <option key={key} value={key}>{label}</option>)}
                  </select>
                </label>
                {filterOptions.filter(({ key }) => key !== tabKey).map(({ key, label, values }) => (
                  <label key={key}>{label}
                    <select value={params.get(key) ?? ''} onChange={event => change(key, event.target.value)}>
                      <option value="">不限</option>
                      {values.map(value => <option key={value}>{value}</option>)}
                    </select>
                  </label>
                ))}
              </div>
              <div className="directory-tabs">
                <div role="group" aria-label="細分類型">
                  <button aria-pressed={!category} onClick={() => change(tabKey, '')}>全部</button>
                  {tabs.map(([key, label]) => (
                    <button key={key} aria-pressed={category === key} onClick={() => change(tabKey, key)}>
                      {label}
                    </button>
                  ))}
                </div>
                <span role="status">共 {results.length} 件作品</span>
              </div>
              {(query || category || count > 0) && (
                <button className="reset-directory" onClick={() => setParams({ type: type.id })}>
                  <Icon name="clear" size={16} />清除所有條件
                </button>
              )}
              <section key={type.id} id="results" tabIndex={-1} aria-label="展示作品" className="portfolio-grid" data-type={type.id}>
                {results.map(demo => <DemoCard key={demo.id} demo={demo} />)}
                {!results.length && (
                  <div className="directory-empty">
                    <h2>{alternatives.length ? '本次篩選沒有結果' : '沒有符合條件的網站'}</h2>
                    {alternatives.length ? (
                      <>
                        <p>以下類型有符合關鍵字的作品。</p>
                        <div className="directory-suggestions">
                          {alternatives.map(item => (
                            <Link key={item.id} to={item.to}>
                              {item.id === type.id && '清除篩選，查看'}{item.label}（{item.count}）
                            </Link>
                          ))}
                        </div>
                      </>
                    ) : <p>試試其他關鍵字，或清除篩選條件。</p>}
                  </div>
                )}
              </section>
            </>
          )}
        </div>
      </main>
    </div>
  )
}
