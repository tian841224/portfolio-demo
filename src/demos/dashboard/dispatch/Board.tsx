import { useEffect, useState } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronRight,
  CircleCheck,
  CircleX,
  ClipboardList,
  History,
  List,
  MapPin,
  Navigation,
  Search,
  Truck,
} from 'lucide-react'
import CityMap from './CityMap'
import { available, type Tools } from './manifest'
import {
  countActive,
  drivers,
  filters,
  loadOf,
  matched,
  noteOf,
  openTasks,
  statusOf,
  waybill,
  weight,
  type Task,
} from './work'
import { schedule, type Run } from './route'
import { State } from './Ledger'

function ListPane({ tasks, task, pick }: { tasks: Task[]; task: Task; pick: (id: number) => void }) {
  const [fleet, show] = useState(false)
  const [filter, setFilter] = useState<(typeof filters)[number]>('全部')
  const [query, search] = useState('')
  const matches = tasks.filter((t) => matched(t, query))
  const matching = (f: typeof filter) =>
    matches.filter((t) => f === '全部' || f === statusOf(t) || (f === '異常' && t.exception))
  const visible = matching(filter)
  return (
    <>
      <div className="dx-tabs">
        <button aria-pressed={!fleet} onClick={() => show(false)}>
          託運單 <b>{tasks.length}</b>
        </button>
        <button aria-pressed={fleet} onClick={() => show(true)}>
          司機車次 <b>{drivers.length}</b>
        </button>
      </div>
      {fleet ? (
        <div className="dx-list">
          {drivers.map((d, i) => {
            const run = schedule(tasks, i)
            return (
              <section className="dx-person" key={d.name}>
                <header>
                  <Truck color={d.color} size={18} />
                  {d.name}
                  <span>{d.vehicle}</span>
                  <small>
                    {run.stops.length}/{d.limit} 站
                  </small>
                </header>
                {run.stops.map((s) => (
                  <button
                    key={s.task.id}
                    aria-current={s.task === task}
                    onClick={() => pick(s.task.id)}
                  >
                    <MapPin size={15} />
                    {s.task.customer}
                    <span>{s.arrival}</span>
                  </button>
                ))}
                {tasks
                  .filter((t) => t.driver === i && t.receipt)
                  .map((t) => (
                    <button key={t.id} aria-current={t === task} onClick={() => pick(t.id)}>
                      <Check size={15} />
                      {t.customer}
                      <span>已送達</span>
                    </button>
                  ))}
              </section>
            )
          })}
        </div>
      ) : (
        <>
          <label className="dx-search">
            <Search size={17} />
            <input
              value={query}
              onChange={(e) => search(e.target.value)}
              type="search"
              aria-label="搜尋配送任務"
              placeholder="單號、收件點、司機或車牌"
            />
          </label>
          <div className="dx-filters">
            {filters.map((f) => (
              <button key={f} onClick={() => setFilter(f)} aria-pressed={filter === f}>
                {f}
                <small aria-hidden>{matching(f).length}</small>
              </button>
            ))}
          </div>
          <div className="dx-list">
            {!visible.length && (
              <div className="dx-empty">
                沒有符合條件的託運單
                <button
                  onClick={() => {
                    search('')
                    setFilter('全部')
                  }}
                >
                  清除篩選
                </button>
              </div>
            )}
            {visible.map((t) => (
              <button
                key={t.id}
                className="dx-row"
                aria-current={task === t}
                onClick={() => pick(t.id)}
              >
                <span className="dx-ordinal">{t.receipt ? <Check size={16} /> : t.id}</span>
                <span>
                  <b>{t.customer}</b>
                  <small>
                    {waybill(t)} ・{' '}
                    {t.driver === undefined ? t.exception || '未指派' : drivers[t.driver].name}
                  </small>
                </span>
                <span>
                  <time>{t.time}</time>
                  <State task={t} />
                </span>
              </button>
            ))}
          </div>
        </>
      )}
    </>
  )
}

function Compare({
  tasks,
  task,
  choice,
  choose,
  close,
  submit,
  show,
  go,
}: Tools & { choice?: number; choose: (i: number) => void; close: () => void }) {
  return (
    <>
      <header className="dx-compare-head">
        <button onClick={close}>
          <ArrowLeft size={16} />
          返回
        </button>
        <h2>指派司機</h2>
      </header>
      <fieldset className="dx-compare">
        <legend>
          {task.customer} ・ {weight(task)} kg
        </legend>
        {drivers.map((d, i) => {
          const blocked = available(tasks, i, task)
          const test = schedule(tasks, i, task)
          const eta = test.stops.find((s) => s.task.id === task.id)!
          const extra = Number(test.km) - Number(schedule(tasks, i).km)
          return (
            <label key={d.name} className={blocked ? 'dx-full' : ''}>
              <input
                type="radio"
                name="driver"
                disabled={!!blocked}
                checked={i === choice}
                onChange={() => choose(i)}
              />
              <span>
                <b>{d.name}</b>
                <small>
                  {d.vehicle}　{d.kind}
                </small>
                <small>
                  已載 {loadOf(tasks, i)} / {d.kg} kg
                </small>
              </span>
              <span>
                <b>{blocked || eta.arrival + ' 到'}</b>
                <small>
                  {countActive(tasks, i)} / {d.limit} 站
                </small>
                {!blocked && (
                  <small>
                    {extra >= 0 ? '+' : ''}
                    {extra.toFixed(1)} km
                  </small>
                )}
              </span>
            </label>
          )
        })}
      </fieldset>
      {drivers.every((_, i) => available(tasks, i, task)) && (
        <div className="dx-none">
          需先完成現有車次，或核對貨物重量。
          <div>
            <button
              onClick={() => {
                close()
                show('edit')
              }}
            >
              修改託運單
            </button>
            <button
              onClick={() =>
                go(
                  'driver',
                  task.id,
                  drivers.findIndex((d) => d.kg >= weight(task)),
                )
              }
            >
              前往司機任務
            </button>
          </div>
        </div>
      )}
      <footer className="dx-compare-foot">
        <button className="dx-secondary" onClick={close}>
          取消
        </button>
        <button
          className="dx-main"
          disabled={choice === undefined || !!available(tasks, choice, task)}
          onClick={() =>
            choice !== undefined && submit({ type: 'assign', id: task.id, driver: choice })
          }
        >
          確認派車 <ArrowRight size={18} />
        </button>
      </footer>
    </>
  )
}

function Stops({ run, current }: { run: Run; current: Task }) {
  return (
    <ol className="dx-stops" aria-label="車次站序">
      {run.stops.map(({ task, late, arrival }) => (
        <li key={task.id} aria-current={task.id === current.id}>
          <b>{arrival}</b> {task.customer}
          {late && <em>可能逾時</em>}
        </li>
      ))}
    </ol>
  )
}

export function Board(props: Tools) {
  const { tasks: all, task, go, show } = props
  const tasks = openTasks(all)
  const [mode, setMode] = useState<'list' | number>()
  const [choice, choose] = useState<number>()
  useEffect(() => {
    setMode(undefined)
    choose(undefined)
  }, [task.id])
  const assigning = mode === task.id && task.driver === undefined
  const preview = task.receipt ? undefined : assigning ? choice : task.driver
  const run = schedule(all, preview, task)
  const eta = run.stops.find((s) => s.task.id === task.id)!
  const person = preview === undefined ? undefined : drivers[preview]
  const capacity = drivers.filter((_, i) => !available(all, i, task)).length
  function close() {
    setMode(undefined)
    choose(undefined)
  }
  function pick(id: number) {
    close()
    go('dispatch', id)
  }
  return (
    <div className="dx-board" data-panel={assigning ? 'assign' : mode === 'list' ? 'list' : undefined}>
      <aside className="dx-sidebar" aria-label={assigning ? '比較司機' : '選擇託運單'}>
        <button className="dx-return" onClick={close}>
          <ArrowLeft size={16} />
          返回配送地圖
        </button>
        {assigning ? (
          <Compare
            {...props}
            choice={choice}
            choose={choose}
            close={close}
            submit={(a) => {
              props.submit(a)
              close()
            }}
          />
        ) : (
          <ListPane tasks={tasks} task={task} pick={pick} />
        )}
      </aside>
      <div className="dx-stage">
        <div className="dx-maphead">
          <button onClick={() => setMode('list')}>
            <List size={17} />
            託運單
          </button>
          <b>{task.receipt ? '已送達參考路線' : person ? person.name + ' 的車次' : '河港站出發'}</b>
          <span>
            {!task.receipt && run.stops.length + ' 站　'}
            {run.km} km
          </span>
          <small>{assigning ? '試排路線' : '模擬路線'}</small>
        </div>
        <CityMap tasks={tasks} active={task} select={pick} run={run} preview={preview} />
        <section className="dx-ticket" aria-label="任務詳情" key={task.id}>
          <div className="dx-bill">
            <div>
              <State task={task} /> <b>{waybill(task)}</b>
            </div>
            <h2>{task.customer}</h2>
            <p>
              {task.address}　<time>{task.time}</time>
            </p>
            <p>
              {task.cargo} ・ {weight(task)} kg
            </p>
            <small>{noteOf(task)}</small>
          </div>
          <div className="dx-action">
            {person ? (
              <>
                <h3>
                  {person.name}
                  <small>
                    {person.vehicle} ・ {person.kind}
                  </small>
                </h3>
                <p>
                  {assigning ? '試排後' : '預計'} {eta.arrival} 抵達　
                  {eta.late ? '可能逾時' : '時段內可送達'}
                </p>
                <Stops run={run} current={task} />
              </>
            ) : task.receipt ? (
              <>
                <h3>{task.receipt}</h3>
                <p>
                  {drivers[task.driver!].name} ・ {drivers[task.driver!].vehicle}
                </p>
              </>
            ) : (
              <>
                <h3>{task.exception ? task.exception + ' · 待重送' : '等待派車'}</h3>
                <p>{capacity ? capacity + ' 位司機可接單' : '目前無可用載量'}</p>
              </>
            )}
          </div>
          <footer className="dx-controls">
            {!assigning &&
              (task.receipt ? (
                <button className="dx-main" onClick={() => show('history')}>
                  <ClipboardList size={17} />
                  查看簽收憑單
                </button>
              ) : task.driver !== undefined ? (
                <button className="dx-main" onClick={() => go('driver', task.id, task.driver)}>
                  前往司機任務 <ArrowRight size={18} />
                </button>
              ) : (
                <button className="dx-main" onClick={() => setMode(task.id)}>
                  指派司機 <ArrowRight size={18} />
                </button>
              ))}
            {!task.receipt && (
              <button className="dx-secondary" onClick={() => show('history')}>
                <History size={16} />
                調度紀錄
              </button>
            )}
          </footer>
        </section>
      </div>
    </div>
  )
}

export function Driver({ tasks, driver, submit, go, show, task: selected }: Tools) {
  const person = drivers[driver]
  const run = schedule(tasks, driver)
  const stop = run.stops[0]
  const task = stop?.task
  const requested = run.stops.findIndex((s) => s.task.id === selected.id)
  const assigned = tasks.filter((t) => t.driver === driver && t.receipt)
  const count = assigned.length
  return (
    <div className="dx-cab">
      <div className="dx-vehicle">
        <Truck size={23} color={person.color} />
        <select
          aria-label="目前司機"
          value={driver}
          onChange={(e) => go('driver', undefined, +e.target.value)}
        >
          {drivers.map((d, i) => (
            <option key={d.name} value={i}>
              {d.name} ・ {d.vehicle}
            </option>
          ))}
        </select>
        <span>
          {person.kind} ・ {loadOf(tasks, driver)} kg
        </span>
        <small>
          已送 {count} 站　待送 {run.stops.length} 站
        </small>
      </div>
      {stop ? (
        <>
          <CityMap
            key={driver}
            tasks={run.stops.map((s) => s.task)}
            active={task}
            run={run}
            preview={driver}
            single
            select={(id) => go('dispatch', id)}
          />
          <div className="dx-next" key={task.id}>
            {requested > 0 && (
              <p className="dx-later">
                {selected.customer} 排在第 {requested + 1} 站，請先配送本站。
              </p>
            )}
            <div className="dx-leg">
              <Navigation size={18} />
              {task.step === '抵達' ? '已抵達' : task.step ? '前往下一站' : '下一站'}
              <b>
                {stop.km} km　{stop.arrival}
              </b>
            </div>
            <h2>{task.customer}</h2>
            <p>{task.address}</p>
            <dl>
              <div>
                <dt>指定時段</dt>
                <dd>
                  {task.time} {stop.late && <em>可能逾時</em>}
                </dd>
              </div>
              <div>
                <dt>託運單</dt>
                <dd>{waybill(task)}</dd>
              </div>
              <div>
                <dt>貨物</dt>
                <dd>
                  {task.cargo} ・ {weight(task)} kg
                </dd>
              </div>
              <div>
                <dt>交付</dt>
                <dd>{noteOf(task)}</dd>
              </div>
            </dl>
            <footer>
              {task.step === '抵達' ? (
                <>
                  <button className="dx-secondary" onClick={() => show('exception', task.id)}>
                    <CircleX size={17} />
                    回報異常
                  </button>
                  <button className="dx-main" onClick={() => show('proof', task.id)}>
                    確認送達 <Check size={18} />
                  </button>
                </>
              ) : (
                <button
                  className="dx-main"
                  onClick={() => submit({ type: task.step ? 'arrive' : 'depart', id: task.id, driver })}
                >
                  {task.step ? '確認抵達' : '出發前往 ' + task.customer}
                  <ArrowRight size={18} />
                </button>
              )}
            </footer>
            <h3>本車配送順序</h3>
            <Stops run={run} current={task} />
            <button className="dx-review" onClick={() => go('dispatch', task.id)}>
              返回調度台 <ChevronRight size={16} />
            </button>
          </div>
        </>
      ) : (
        <div className="dx-empty">
          <CircleCheck size={42} />
          本車次已完成
          <button onClick={() => go('dispatch')}>返回調度台</button>
          <button onClick={() => go('proof', assigned.at(-1)?.id)}>查看交付紀錄</button>
        </div>
      )}
    </div>
  )
}
