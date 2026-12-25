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
import { assignable, available, type Tools } from './manifest'
import {
  custody,
  returning,
  totalKg,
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
import { clock, schedule, type Run } from './route'
import { State } from './Ledger'

function ListPane({
  tasks,
  task,
  pick,
  go,
}: {
  tasks: Task[]
  task: Task
  pick: (id: number) => void
  go: Tools['go']
}) {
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
                  <small>車上 {loadOf(tasks, i)} kg</small>
                </header>
                <button className="dx-direct" onClick={() => go('driver', undefined, i)}>
                  {run.returningNow
                    ? '回站交接'
                    : run.onboard.length
                      ? '配送中'
                      : run.reserved.length
                        ? '河港站待裝車'
                        : '河港站待命'}
                  <span>
                    司機任務 <ChevronRight size={14} />
                  </span>
                </button>
                {run.returns.map((t) => (
                  <button key={t.id} onClick={() => pick(t.id)} aria-current={task === t}>
                    <CircleX size={15} />
                    {t.customer}
                    <span>待退回</span>
                  </button>
                ))}
                {run.stops.map((s) => (
                  <button
                    key={s.task.id}
                    aria-current={s.task === task}
                    onClick={() => pick(s.task.id)}
                  >
                    <MapPin size={15} />
                    {s.task.customer}
                    <span>
                      {!s.task.loaded && '待裝車 · '}
                      {s.arrival}
                    </span>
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
          const actual = schedule(tasks, i)
          const extra = Number(test.km) - Number(actual.km)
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
                  {actual.back ? '下趟' : '待裝'} {totalKg(actual.reserved)} / {d.kg} kg
                </small>
              </span>
              <span>
                <b>{blocked || eta.arrival + ' 到'}</b>
                <small>
                  {actual.reserved.length} / {d.limit} 站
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
          {task.driver === undefined
            ? '請先送出現有車次，或核對貨物重量。'
            : '其餘車次已滿，取消可保留原車。'}
          <div>
            {task.driver === undefined && (
              <button
                onClick={() => {
                  close()
                  show('edit')
                }}
              >
                修改託運單
              </button>
            )}
            <button
              onClick={() =>
                go('driver', task.id, task.driver ?? drivers.findIndex((d) => d.kg >= weight(task)))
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
          {!task.loaded && run.back && run.reserved[0] === task && (
            <span className="dx-return-at">{clock(run.back.at)} 回站裝下一趟</span>
          )}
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
  const assigning = mode === task.id && assignable(task)
  const preview = task.receipt ? undefined : assigning ? choice : task.driver
  const run = schedule(all, preview, task)
  const pending = returning(task)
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
          <ListPane tasks={tasks} task={task} pick={pick} go={go} />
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
            {pending ? (
              <>
                <h3>{task.exception} · 待退回</h3>
                <p>{custody(task)}</p>
                <p>
                  {person?.name} {run.back && '預計 ' + clock(run.back.at) + ' 回站'}，交接後可重派。
                </p>
              </>
            ) : person ? (
              <>
                <h3>
                  {person.name}
                  <small>
                    {person.vehicle} ・{' '}
                    {task.loaded ? '貨在車上' : run.back ? '下趟回站裝車' : '河港站待裝車'}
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
                <h3>
                  {task.exception
                    ? task.exception + ' · 待重送'
                    : task.driver !== undefined
                      ? '選擇改派車次'
                      : '河港站已收貨'}
                </h3>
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
                  {pending ? '追蹤退回' : '前往司機任務'} <ArrowRight size={18} />
                </button>
              ) : (
                <button className="dx-main" onClick={() => setMode(task.id)}>
                  指派司機 <ArrowRight size={18} />
                </button>
              ))}
            {!assigning && task.driver !== undefined && assignable(task) && (
              <button className="dx-secondary" onClick={() => setMode(task.id)}>
                改派司機
              </button>
            )}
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
  const home = run.returningNow ? run.back : undefined
  const anchor = home?.anchor
  const actual = loadOf(tasks, driver)
  const waiting = totalKg(run.reserved)
  const restaged = tasks.filter(
    (t) =>
      t.driver === undefined &&
      t.exception &&
      !t.cancelled &&
      t.events?.filter((e) => e.end === 'hub').at(-1)?.driver === driver,
  )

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
          {person.kind} ・ 已送 {count} 站 ・ {run.returns.length} 單待退回
        </span>
        <small>
          車上 {actual} kg　待裝 {waiting} kg
        </small>
      </div>
      {home && anchor ? (
        <>
          <CityMap
            key={driver}
            tasks={[anchor]}
            active={anchor}
            run={{ ...run, stops: [] }}
            preview={driver}
            single
            select={(id) => go('dispatch', id)}
          />
          <div className="dx-next" key={'back-' + driver}>
            <div className="dx-leg">
              <Navigation size={18} />
              返程
              <b>
                {home.km} km　{clock(home.at)}
              </b>
            </div>
            <h2>河港轉運站</h2>
            <p>
              從{anchor.customer}返回{actual ? '，交回異常件' : '，空車回站'}
            </p>
            <dl>
              <div>
                <dt>待退回</dt>
                <dd>
                  {run.returns.length} 單 ・ {actual} kg
                </dd>
              </div>
              <div>
                <dt>下趟裝車</dt>
                <dd>
                  {run.reserved.length} 單 ・ {waiting} kg
                </dd>
              </div>
            </dl>
            {run.returns.map((t) => (
              <button key={t.id} className="dx-return-detail" onClick={() => show('history', t.id)}>
                <span>
                  <b>{t.customer}</b> · {t.exception}
                  <small>
                    {waybill(t)}　{t.cargo} · {weight(t)} kg
                  </small>
                </span>
                <ChevronRight size={16} />
              </button>
            ))}
            <footer>
              <button
                className="dx-main"
                onClick={() => submit({ type: 'back', driver, id: anchor.id })}
              >
                {actual ? '回站交接' : '空車回站'} <ArrowRight size={18} />
              </button>
            </footer>
            {run.stops.length > 0 && (
              <>
                <h3>河港站待裝車</h3>
                <Stops run={{ ...run, back: undefined }} current={run.stops[0].task} />
              </>
            )}
          </div>
        </>
      ) : stop ? (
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
            {run.returns.length > 0 && (
              <p className="dx-later">
                {run.returns.map((t) => t.customer).join('、')}待退回，請先送完車上貨物。
              </p>
            )}
            {requested > 0 && (
              <p className="dx-later">
                {selected.customer}
                {run.back && !selected.loaded
                  ? '是下趟貨物，回站後裝車。'
                  : '排在第 ' + (requested + 1) + ' 站，請先配送本站。'}
              </p>
            )}
            <div className="dx-leg">
              <Navigation size={18} />
              {task.step === '抵達'
                ? '已抵達'
                : task.step
                  ? '前往下一站'
                  : task.loaded
                    ? '下一站'
                    : '河港站待裝車'}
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
            {!task.loaded && (
              <p className="dx-loadline">
                {clock(run.departure)} 起　核對本趟 {run.reserved.length} 單 ・ {waiting} kg
              </p>
            )}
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
                  {task.step ? '確認抵達' : task.loaded ? '出發前往 ' + task.customer : '裝車並出發'}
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
          河港站 · 空車待命
          {restaged.map((t) => (
            <button key={t.id} onClick={() => go('dispatch', t.id)}>
              {t.customer} · 已退回待重送
            </button>
          ))}
          <button onClick={() => go('dispatch')}>返回調度台</button>
          {!!assigned.length && (
            <button
              onClick={() =>
                go(
                  'proof',
                  assigned.slice().sort((a, b) => (b.finished ?? 0) - (a.finished ?? 0))[0].id,
                )
              }
            >
              查看交付紀錄
            </button>
          )}
        </div>
      )}
    </div>
  )
}
