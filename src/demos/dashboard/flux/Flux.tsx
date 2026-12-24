import { useEffect, useRef, useState } from 'react'
import { MemoryRouter, useInRouterContext, useLocation, useSearchParams } from 'react-router'
import { Planner, Tariffs } from './Planner'
import { Sessions, historyFilter, historyQuery } from './Sessions'
import { begin, fresh, key, readSnapshot } from './records'
import {
  ArrowRightLeft,
  ChevronRight,
  Power,
  RotateCcw,
  HousePlug,
  NotepadText,
  PlugZap,
  SlidersHorizontal,
} from 'lucide-react'
import {
  capacity,
  chargeStart,
  choices,
  day,
  needs,
  statement,
  horizon,
  initial,
  type Device,
  type Reading,
  type Settings,
} from './energy'
import { Clock, House, Timeline, icons, kw, names, phaseAt } from './House'
import { Comparison, Control, balance, delta, period, reference } from './Controls'
import '@fontsource-variable/manrope'
import './flux.css'
import './pages.css'

const appliances = ['ev', 'pump', 'home'] as const
type Appliance = (typeof appliances)[number]
const supply = ['solar', 'battery', 'grid'] as const
const percent = (energy: number, total: number) => Math.round((energy * 100) / total) + '%'
const money = (v: number) => Math.abs(v).toFixed(2)

function Devices({
  settings,
  now,
  current,
  select,
  change,
}: {
  settings: Settings
  now: Reading
  current: Device
  select: (id: Device) => void
  change: (settings: Settings) => void
}) {
  const start = chargeStart(settings)
  const previous = useRef<Record<Appliance, number>>({ ev: settings.start === undefined ? 0 : 3, pump: 0, home: 0 })
  function toggle(id: Appliance) {
    const on = settings[id] !== 2
    if (on) previous.current[id] = settings[id]
    select(id)
    change({ ...settings, [id]: on ? 2 : previous.current[id] })
  }
  const state = {
    ev: start === null ? (needs(settings).wanted ? '暫停充電' : '已達目標') : period(start, settings),
    pump: choices.pump[settings.pump],
    home: choices.home[settings.home],
    battery:
      percent(now.stored, capacity) + ' · ' + (now.battery === 0 ? '待機' : now.battery > 0 ? '充電中' : '供電中'),
    grid: now.grid === 0 ? '沒有買賣' : now.grid > 0 ? '買電中' : '賣電中',
    solar: settings.solar === 1 ? '關閉' : now.solar ? '發電中' : '沒有日照',
  }
  return (
    <div className="fl-device-list">
      <section aria-label="用電設備">
        <h2>
          用電設備<small>用電占比</small>
        </h2>
        {appliances.map((id) => {
          const Icon = icons[id],
            enabled = settings[id] !== 2
          const ratio = percent(now[id], now.load)
          return (
            <div className="fl-device" key={id} data-current={current === id}>
              <button aria-pressed={current === id} className="fl-section" onClick={() => select(id)}>
                <Icon size={21} />
                <span>
                  {names[id]}
                  <small>{state[id]}</small>
                </span>
                <span className="fl-share">
                  <b>{kw(now[id])} kW</b>
                  <small>{ratio}</small>
                  <i>
                    <span style={{ width: ratio }} />
                  </i>
                </span>
              </button>
              <button
                role="switch"
                className="fl-on-off"
                aria-label={
                  id === 'ev' ? '啟用電動車充電排程' : id === 'home' ? '啟用室內家電，關閉時待機' : '啟用冷氣'
                }
                aria-checked={enabled}
                onClick={() => toggle(id)}
              >
                <span>
                  <Power size={12} />
                </span>
              </button>
            </div>
          )
        })}
      </section>
      <section aria-label="電力來源與流向">
        <h2>供電與儲能</h2>
        {supply.map((id) => {
          const Icon = icons[id]
          return (
            <button key={id} aria-pressed={current === id} className="flux-source" onClick={() => select(id)}>
              <Icon size={19} />
              {names[id]}
              <small>{state[id]}</small>
              <b>{kw(now[id])} kW</b>
              <ChevronRight size={16} />
            </button>
          )
        })}
      </section>
    </div>
  )
}

function Overview({ now, set, length }: { now: Reading; set: (hour: number) => void; length: number }) {
  const biggest = appliances.reduce((largest, id) => (now[id] > now[largest] ? id : largest))
  return (
    <div className="fl-overview">
      {length > 24 && (
        <div className="fx-days" role="group" aria-label="檢視日期">
          {['今日', '翌日'].map((day, i) => (
            <button
              key={i}
              aria-pressed={Math.floor(now.hour / 24) === i}
              onClick={() => set((now.hour % 24) + i * 24)}
            >
              {day}
            </button>
          ))}
        </div>
      )}
      <div className="fl-reading">
        <h2>全屋用電</h2>
        <strong>
          {kw(now.load)} <small>kW</small>
        </strong>
        <Clock hour={now.hour} set={set} length={length} />
      </div>
      <p>
        {names[biggest]}用電最多，占 <b>{percent(now[biggest], now.load)}</b>
        <span>
          {now.cost < 0 ? '本小時賣電收入' : '本小時電費'} {money(now.cost)} 元
        </span>
      </p>
    </div>
  )
}

const sections = [
  ['home', '全屋', HousePlug],
  ['plan', '充電計畫', PlugZap],
  ['rates', '電價與備援', SlidersHorizontal],
  ['history', '充電紀錄', NotepadText],
] as const
type View = (typeof sections)[number][0] | 'bill'

export default function Flux() {
  return useInRouterContext() ? (
    <Dashboard persist />
  ) : (
    <MemoryRouter>
      <Dashboard />
    </MemoryRouter>
  )
}

function Dashboard({ persist = false }: { persist?: boolean }) {
  const [params, replaceParams] = useSearchParams()
  const location = useLocation()
  const [state, update] = useState(() => {
    try {
      return persist ? readSnapshot(sessionStorage.getItem(key)) : fresh()
    } catch {
      return fresh()
    }
  })
  const { hour, device: current, settings } = state
  const target = params.get('view')
  const route: View = target === 'bill' ? 'bill' : (sections.find(([id]) => id === target)?.[0] ?? 'home')
  const compare = route === 'bill'
  const linked = params.get('id')
  const selected = route === 'history' ? state.history.find((row) => String(row.id) === linked) : undefined
  const result = params.get('result')
  const filter = historyFilter(result, selected)
  // Only normalize incoming links. A reset can remove the selected session before
  // the router commits its transition back to the house.
  const checkedLink = useRef('')
  function go(view: View, id?: number, replace = false) {
    replaceParams(id ? { view, id: String(id) } : { view }, { state: location.state, replace })
  }
  useEffect(() => {
    const address = location.key + location.search
    if (checkedLink.current === address) return
    checkedLink.current = address
    const invalidResult = result !== null && (route !== 'history' || result !== filter || result === '全部')
    if ((target !== null && target !== route) || (linked !== null && !selected) || invalidResult) {
      const clean = route === 'history' ? historyQuery(selected?.id, filter) : { view: route }
      replaceParams(clean, { state: location.state, replace: true })
    }
  }, [target, route, linked, selected, result, filter, replaceParams, location])
  useEffect(() => {
    if (!persist) return
    try {
      sessionStorage.setItem(key, JSON.stringify(state))
    } catch {
      /* Private browsing can disable storage. */
    }
  }, [persist, state])
  const setHour = (hour: number) => update((before) => ({ ...before, hour }))
  const plan = () => go('plan')
  function run() {
    update(begin)
    go('history')
  }
  const readings = day(settings)
  const now = readings[hour]
  const summary = statement(readings)
  const offset = hour < 24 ? 0 : 24
  const today = statement(readings, offset ? 1 : 0)
  const original = offset ? statement(day(initial, 24, 48), 1) : reference
  const diff = today.cost - original.cost
  const panel = useRef<HTMLDivElement>(null)
  const shell = useRef<HTMLDivElement>(null)
  const previousRoute = useRef(route)
  useEffect(() => {
    const before = previousRoute.current
    previousRoute.current = route
    if (route !== before && route !== 'bill' && !(before === 'bill' && route === 'home')) {
      shell.current?.scrollIntoView?.({ block: 'start', behavior: 'instant' })
    }
  }, [route])
  function show(next: boolean) {
    if (compare !== next) go(next ? 'bill' : 'home')
    window.requestAnimationFrame?.(() => {
      const rect = panel.current?.getBoundingClientRect()
      if (rect && (rect.top < 40 || rect.top + 265 > window.innerHeight)) {
        panel.current?.scrollIntoView?.({
          block: 'center',
          behavior: window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
        })
      }
    })
  }
  function select(device: Device) {
    update((before) => ({ ...before, device }))
    show(false)
  }
  function change(next: Settings) {
    const start = chargeStart(next)
    if (start !== null && start !== chargeStart(settings)) setHour(start)
    else if (hour >= horizon(next)) setHour(hour % 24)
    update((before) => ({ ...before, settings: next }))
  }
  function reset() {
    update(fresh())
    go('home', undefined, true)
  }
  return (
    <div ref={shell} className="flux" data-phase={phaseAt(hour)}>
      <div className="fl-wrap">
        <header>
          <div className="fl-logo">
            <svg viewBox="0 0 35 34" aria-hidden="true" fill="currentColor">
              <path d="M0 34 12 0h23l-2.8 7.8H17.4L8.2 34zM16 34l8-22h7.5l-8 22z" />
            </svg>
            Flux <span>電境</span>
          </div>
          <h1>
            家庭用電管理<small>模擬</small>
          </h1>
          <button aria-pressed={compare} onClick={() => show(!compare)}>
            <ArrowRightLeft size={17} />
            {compare ? '設備控制' : '比較電費'}
          </button>
          <button onClick={reset} aria-label="重設" title="重設">
            <RotateCcw size={16} />
            <span>重設</span>
          </button>
        </header>
        <nav className="fx-nav" aria-label="家庭用電">
          {sections.map(([id, name, Icon]) => (
            <button
              key={id}
              aria-current={route === id || (compare && id === 'home') ? 'page' : undefined}
              onClick={() => go(id)}
            >
              <Icon size={18} />
              {name}
              {id === 'history' && state.run && (
                <span>
                  <span>模擬中</span>
                </span>
              )}
            </button>
          ))}
        </nav>
        {route === 'plan' ? (
          <Planner settings={settings} set={change} run={run} active={!!state.run} />
        ) : route === 'rates' ? (
          <Tariffs settings={settings} set={change} plan={plan} />
        ) : route === 'history' ? (
          <Sessions
            state={state}
            selected={selected}
            change={update}
            filter={filter}
            open={(id, next) => replaceParams(historyQuery(id, next), { state: location.state })}
            plan={plan}
          />
        ) : (
          <main>
            <Overview now={now} set={setHour} length={readings.length} />
            <House now={now} selected={compare ? null : current} select={select} />
            <Timeline data={readings} hour={hour} set={setHour} settings={settings} />
            <aside>
              <div className="fl-main-panel" ref={panel}>
                {compare ? (
                  <Comparison summary={summary} settings={settings} />
                ) : (
                  <>
                    <div className="fl-cost" aria-live="polite">
                      <span>
                        預估{readings.length === 24 ? '全日' : offset ? '翌日' : '今日'}
                        {balance(today.cost)} <b>NT$ {money(today.cost)}</b>
                      </span>
                      <small>{Math.abs(diff) < 0.005 ? '與原設定相同' : '較原設定' + delta(diff)}</small>
                      <p>
                        買電 {money(today.purchases)} 元，扣除賣電收入 {money(today.income)} 元
                      </p>
                    </div>
                    <Control current={current} settings={settings} change={change} summary={summary} now={now} />
                  </>
                )}
              </div>
              {!compare && <Devices settings={settings} now={now} current={current} select={select} change={change} />}
            </aside>
          </main>
        )}
      </div>
    </div>
  )
}
