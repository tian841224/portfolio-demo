import { useEffect, useLayoutEffect, useState } from 'react'
import { MemoryRouter, useInRouterContext, useLocation, useNavigationType, useSearchParams } from 'react-router'
import { ArrowDown, ArrowUpRight, Check, Plus } from 'lucide-react'
import hero from './break.webp'
import coast from './shore.webp'
import kit from './kit.webp'
import Course from './Course'
import Registration, { Sun } from './Registration'
import { bibNo, course, defaultPace, money, paceMax, paceMin, paceStep, races, runners, type Race } from './race'
import {
  begin,
  current,
  editable,
  eligible,
  openRunner,
  orderKey,
  restore,
  seats,
  titles,
  transact,
  type Change,
} from './orders'
import './daybreak.css'
import './pass.css'

const rules = [
  [
    '報名與異動',
    '報名期間為 2026 年 12 月 1 日至 2027 年 1 月 31 日。領物前可在截止日前變更組別、尺寸或接駁，改組後請重新下載號碼布。已繳費會依差額模擬補退，取消則全額退費。',
  ],
  [
    '領物與報到',
    '3 月 13 日 14:00–19:00 至都蘭海堤廣場領取紀念衣、晶片與號碼布。比賽當天請提早 30 分鐘到起跑區報到、寄物。',
  ],
  [
    '交通與接駁',
    '台東車站東側廣場 04:00 發車，約 04:30 抵達會場。回程班次為 08:10、09:10，半馬請搭 09:10，往返每人 NT$ 180。自行前往請使用場外停車區。',
  ],
  [
    '賽道與安全',
    '各組沿原路折返，沿途補給站去回程皆可使用。限定年滿 18 歲的跑者參加。請自行評估身體狀況，感到不適時請停止跑步並向工作人員求助。',
  ],
]
function Title() {
  return (
    <svg aria-hidden="true" viewBox="0 0 547 105" fill="currentColor" fillRule="evenodd">
      <g transform="translate(20 1) skewX(-11)">
        <path d="M0 0H35Q58 0 58 22V80Q58 102 35 102H0ZM21 18V84H30Q37 84 37 76V26Q37 18 30 18Z" />
        <path d="M60 102L77 0H107L124 102H102L100 83H84L82 102ZM86 66H98L92 19Z" />
        <path d="M111 0H134L144 42L154 0H176L155 64V102H133V64Z" />
        <path d="M177 0H213Q234 0 234 20V34Q234 46 224 50Q236 54 236 67V81Q236 102 214 102H177ZM198 17V42H205Q213 42 213 35V24Q213 17 205 17ZM198 59V85H206Q214 85 214 78V66Q214 59 206 59Z" />
        <path d="M241 0H277Q299 0 299 23V41Q299 55 288 60L303 102H280L268 64H263V102H241ZM263 18V46H270Q278 46 278 38V25Q278 18 270 18Z" />
        <path d="M306 0H356V19H328V41H352V59H328V83H356V102H306Z" />
        <path transform="translate(299)" d="M60 102L77 0H107L124 102H102L100 83H84L82 102ZM86 66H98L92 19Z" />
        <path d="M426 0H448V41L468 0H492L469 43L493 102H469L454 64L448 74V102H426Z" />
        <path d="M506 0H526V20H506ZM501 26H521V46H501ZM506 52H526V72H506ZM501 78H521V98H501Z" />
      </g>
    </svg>
  )
}

function Profile({ race }: { race: Race }) {
  const line = course(race.km)
    .map(([km, , , el]) => ((km / race.km) * 150).toFixed(2) + ',' + (32 - el * 0.42))
    .join(' ')
  return (
    <span className="db-mini-route">
      <svg
        width="150"
        height="32"
        preserveAspectRatio="none"
        viewBox="0 0 150 32"
        aria-hidden="true"
        fill="none"
        stroke="currentColor"
      >
        <polygon points={'0,32 ' + line + ' 150,32'} fill="currentColor" opacity=".15" stroke="none" />
        <polyline pathLength={1} points={line} vectorEffect="non-scaling-stroke" strokeWidth="1.5" />
      </svg>
      <span>{race.start} 起跑</span>
      <span>{money(race.fee)}</span>
    </span>
  )
}

export default function Daybreak() {
  return useInRouterContext() ? (
    <RaceDay persist />
  ) : (
    <MemoryRouter>
      <RaceDay />
    </MemoryRouter>
  )
}

function RaceDay({ persist = false }: { persist?: boolean }) {
  const [state, update] = useState(() => {
    try {
      return persist ? restore(sessionStorage.getItem(orderKey)) : begin()
    } catch {
      return begin()
    }
  })
  const [urlParams, route] = useSearchParams()
  const [params, setParams] = useState(urlParams)
  const navigation = useNavigationType()
  useLayoutEffect(() => {
    if (navigation === 'POP') setParams(urlParams)
  }, [navigation, urlParams])
  const location = useLocation()
  const [notice, tell] = useState('')
  const race = races.find((r) => String(r.km) === params.get('km')) ?? races[0]
  const value = Number(params.get('pace'))
  const pace = value >= paceMin && value <= paceMax && value % paceStep === 0 ? value : defaultPace
  const view = params.get('view')
  const selected = state.orders.find((o) => String(o.id) === params.get('id'))
  const mode =
    view === 'entry' && selected
      ? 'entry'
      : view === 'edit' && selected && editable(selected)
        ? 'edit'
        : view === 'list'
          ? 'list'
          : view === 'register' && openRunner(state) >= 0
            ? 'register'
            : null
  const live = current(state)
  const saved = live[0]
  const inGroup = live.find((o) => o.race.km === race.km)
  const groupLabel = inGroup
    ? eligible(inGroup)
      ? '我的號碼布'
      : '查看繳費'
    : openRunner(state) < 0
      ? '查看報名紀錄'
      : ''

  function go(id: string) {
    document
      .getElementById('db-' + id)
      ?.scrollIntoView({
        behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
      })
  }
  function change(values: Record<string, string | number | undefined>, replace = true) {
    const next = new URLSearchParams(params)
    for (const [k, v] of Object.entries(values))
      if (v === undefined) next.delete(k)
      else next.set(k, String(v))
    setParams(next)
    route(next, { replace, state: location.state })
  }
  function open(target: 'entry' | 'edit' | 'register' | 'list', id?: number) {
    tell('')
    change({ view: target, id }, !!mode)
  }
  function close() {
    change({ view: undefined, id: undefined })
  }
  function join() {
    saved ? open('entry', saved.id) : open('register')
  }
  function groupAction() {
    if (inGroup) open('entry', inGroup.id)
    else open(openRunner(state) < 0 ? 'list' : 'register')
  }
  function submit(action: Change) {
    const next = transact(state, action)
    update(next)
    const order = next.orders[0]
    if (action.action === 'cancel') {
      tell('已取消示範報名，' + runners[order.runner] + '的名額已釋出。')
      close()
    } else change({ view: 'entry', id: order.id, km: order.race.km })
  }
  useEffect(() => {
    if (!persist) return
    try {
      sessionStorage.setItem(orderKey, JSON.stringify(state.changes))
    } catch {
      /* Storage disabled */
    }
  }, [persist, state])
  useEffect(() => {
    if (view !== null && !mode) {
      const clean = new URLSearchParams(params)
      clean.delete('view')
      clean.delete('id')
      setParams(clean)
      route(clean, { replace: true, state: location.state })
    }
  }, [view, mode, route, location.state, params])
  return (
    <main className="db-run">
      <header>
        <div className="db-logo">
          <Sun />
          DAYBREAK
        </div>
        <nav aria-label="賽事導覽">
          <button onClick={() => go('groups')}>組別路線</button>
          <button onClick={() => go('kit')}>參賽物資</button>
          <button onClick={() => go('rules')}>活動辦法</button>
          {state.orders.length > 0 && <button onClick={() => open('list')}>報名紀錄</button>}
        </nav>
        <button className="db-action" onClick={join}>
          {saved ? (eligible(saved) ? '我的號碼布' : '查看繳費') : '立即報名'} <ArrowUpRight />
        </button>
      </header>
      {notice && <p role="status">{notice}</p>}
      {saved && (
        <div className="db-current">
          <button onClick={join}>
            <span>
              {runners[saved.runner]} · {eligible(saved) ? bibNo(saved) : '保留名額'}
            </span>{' '}
            {titles[saved.phase]}
            <ArrowUpRight size={16} />
          </button>
          {openRunner(state) >= 0 && (
            <button onClick={() => open('register')}>
              再報一位 <Plus size={17} />
            </button>
          )}
        </div>
      )}
      <section className="db-hero">
        <img src={hero} alt="晨光中穿著亮黃色背心的跑者沿台東海岸起跑" fetchPriority="high" />
        <div className="db-intro">
          <p>
            2027.03.14 <span>SUN</span>
          </p>
          <h1>
            <Title />
            <span className="sr-only">DAYBREAK</span>台東海岸路跑
          </h1>
          <button onClick={() => go('groups')}>
            台東・都蘭海堤廣場 <ArrowDown />
          </button>
        </div>
      </section>
      <div id="db-groups" className="db-groups" role="group" aria-label="賽事組別">
        {races.map((r) => (
          <button key={r.km} onClick={() => change({ km: r.km })} aria-pressed={r === race}>
            <strong>
              {r.km}
              <i>K</i>
            </strong>
            <span>
              {r.name}
              <small>{seats(state, r) > 0 ? '剩 ' + seats(state, r) + ' 位' : '已額滿'}</small>
            </span>
            {r === race ? <Check /> : <Plus />}
            <Profile race={r} />
          </button>
        ))}
      </div>
      <Course
        booked={groupLabel}
        race={race}
        key={race.km}
        join={groupAction}
        pace={pace}
        adjust={(pace) => change({ pace })}
        remaining={seats(state, race)}
      />
      <section id="db-kit" className="db-kit">
        <img src={coast} loading="lazy" alt="俯瞰山海之間蜿蜒的海岸公路與跑者" />
        <div>
          <h2>參賽物資</h2>
          <img src={kit} loading="lazy" alt="螢光黃路跑紀念衣、黑色跑帽和金屬水壺" />
          <p>各組皆含紀念衣、號碼布、計時晶片及完賽餐盒。跑帽與水壺為搭配示意，請自備補水容器。</p>
        </div>
      </section>
      <section id="db-rules" className="db-rules">
        <div>
          <h2>活動辦法</h2>
          <small>2027.03.14　／　TAITUNG</small>
        </div>
        <div>
          {rules.map(([q, a]) => (
            <details key={q}>
              <summary>
                {q}
                <Plus />
              </summary>
              <p>{a}</p>
            </details>
          ))}
        </div>
      </section>
      <footer>
        <div className="db-logo">
          <Sun />
          DAYBREAK
        </div>
        <small>虛構活動・示範用</small>
        <button className="db-action" onClick={join}>
          {saved ? '查看報名' : '我要參加'} <ArrowUpRight />
        </button>
      </footer>
      {mode && (
        <Registration
          key={mode + '-' + selected?.id + '-' + selected?.phase}
          mode={mode}
          state={state}
          saved={mode === 'entry' || mode === 'edit' ? selected : undefined}
          race={race}
          open={open}
          close={close}
          submit={submit}
          reset={() => {
            update(begin())
            close()
            tell('已重設示範報名。')
          }}
        />
      )}
    </main>
  )
}
