import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigationType, useSearchParams } from 'react-router'
import { categories } from '../demos/registry.ts'
import { currentType, directory, filtersFor, matches } from './catalog.ts'
import { DirectoryHeader } from './DirectoryHeader.tsx'
import { Showcase } from './Showcase.tsx'
import { DemoCard } from './DemoCard.tsx'
import { Icon } from './Icon.tsx'

type WebsiteType = (typeof directory)[number]

function TypeIndex({ active }: { active: WebsiteType }) {
  const [open, setOpen] = useState(false)
  const [more, setMore] = useState(false)
  const upcoming = directory.filter(type => !type.entries.length)
  const primary = directory.slice(0, 6)
  useEffect(() => {
    const nav=document.getElementById('type-links')
    const link=nav?.querySelector<HTMLElement>('a[aria-current]')
    if (nav&&link&&nav.scrollWidth>nav.clientWidth) {
      nav.scrollLeft += link.getBoundingClientRect().left + link.offsetWidth/2 - nav.clientWidth/2
    }
  },[active.id])

  function entry(type: WebsiteType) {
    const current = type.id === active.id
    return (
      <Link key={type.id} to={'/?type=' + type.id} onClick={() => setOpen(false)}
        aria-current={current ? 'page' : undefined}>
        {type.label}
        {current ? <Icon name="right" size={23} /> : type.entries.length ? <small aria-hidden="true">{type.entries.length}</small> : <Icon name="plus" size={15} />}
      </Link>
    )
  }

  return (
    <aside className="type-index">
      <p>網站類型</p>
      <button className="type-trigger" aria-expanded={open} aria-controls="type-links" onClick={() => setOpen(!open)}>
        網站類型 <Icon name="down" size={17} />
      </button>
      <nav aria-label="網站類型" id="type-links" className={open ? 'type-open' : ''}>
        {directory.filter(type => type.entries.length).map(entry)}
        {!!upcoming.length && <p>規劃中</p>}
        {upcoming.filter(type => more || primary.includes(type) || type.id === active.id).map(entry)}
        {upcoming.some(type => !primary.includes(type)) && (
          <button className="more-types" aria-expanded={more} onClick={() => setMore(!more)}>
            {more ? '收起類型' : '更多類型'} <Icon name="down" size={16} />
          </button>
        )}
      </nav>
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
  const { state, pathname } = useLocation()
  // 首頁編輯搜尋或篩選時保留精選區高度，避免游標隨著第一個字跳位。
  const featured = pathname === '/' && (!params.size || state?.keepShowcase)
  const type = currentType(params)
  const tabKey = ['shop', 'pos', 'booking', 'dashboard', 'course'].includes(type.id) ? 'industry' : 'category'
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
    setParams(next, { replace: true, state: featured ? {keepShowcase: true} : null })
  }

  function search(value: string) {
    setInput(value)
    change('q', value)
  }

  return (
    <div className="directory">
      <DirectoryHeader />
      {featured && <Showcase focusDemo={state?.focusDemo} />}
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
                <button className="reset-directory" onClick={() => setParams(featured ? {} : { type: type.id })}>
                  <Icon name="clear" size={16} />清除所有條件
                </button>
              )}
              <section key={type.id} id="results" tabIndex={-1} aria-label="展示作品" className="portfolio-grid">
                {results.map(demo => <DemoCard key={demo.id} demo={demo} />)}
                {!results.length && (
                  <div className="directory-empty">
                    <h2>沒有符合條件的網站</h2>
                    <p>試試其他關鍵字，或清除篩選條件。</p>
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
