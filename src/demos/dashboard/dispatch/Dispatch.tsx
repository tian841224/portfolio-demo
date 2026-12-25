import { useEffect, useRef, useState } from 'react'
import { useLocation, useSearchParams } from 'react-router'
import { ClipboardList, Map, PackageCheck, Plus, RotateCcw, Truck, X } from 'lucide-react'
import { type Command, type Tools, type View, post } from './manifest'
import { drivers, eventsOf, openTasks, sample, type Task, waybill } from './work'
import { lastStop, schedule } from './route'
import { WaybillForm, Dialog, ResultForm, History, Ledger } from './Ledger'
import { Board, Driver } from './Board'
import './dispatch.css'

const pages = [
  ['dispatch', '配送調度', Map],
  ['orders', '託運簿', ClipboardList],
  ['driver', '司機任務', Truck],
  ['proof', '交付紀錄', PackageCheck],
] as const
type Popup = { name: Parameters<Tools['show']>[0] | 'reset'; id?: number }

function driverFocus(tasks: Task[], driver: number) {
  const run = schedule(tasks, driver)
  if (run.returningNow) return run.returns[0] ?? run.back?.anchor
  if (run.stops[0]) return run.stops[0].task
  const returned = lastStop(tasks, driver).anchor
  if (returned?.driver === undefined && returned?.exception) return returned
  return tasks
    .filter((t) => t.driver === driver && t.receipt)
    .sort((a, b) => eventsOf(b).at(-1)!.at - eventsOf(a).at(-1)!.at)[0]
}

export const storageKey = 'dispatch.delivery-log.2'
function initial() {
  try {
    const commands: Command[] = JSON.parse(sessionStorage.getItem(storageKey) ?? '[]')
    const tasks = commands.reduce((items, c) => post(items, c).tasks, sample)
    return { tasks, commands }
  } catch {
    return { tasks: sample, commands: [] as Command[] }
  }
}
function save(commands: Command[]) {
  try {
    sessionStorage.setItem(storageKey, JSON.stringify(commands))
    return true
  } catch {
    return false
  }
}

export default function Dispatch() {
  const [params, setParams] = useSearchParams()
  const location = useLocation()
  const [data, setData] = useState(initial)
  const latest = useRef(data)
  const [popup, show] = useState<Popup>()
  const [revision, rebuild] = useState(0)
  const [notice, announce] = useState('')
  const [error, warn] = useState('')
  const { tasks } = data
  const live = openTasks(tasks)
  const view = pages.find((p) => p[0] === params.get('view'))?.[0] ?? 'dispatch'
  const selected = tasks.find((t) => String(t.id) === params.get('id'))
  const candidate =
    (view === 'dispatch' && selected?.cancelled ? undefined : selected) ??
    live.find((t) => t.driver === undefined) ??
    live[0] ??
    tasks[0]
  const driver = Number(params.get('driver') ?? candidate.driver ?? 0)
  const van = drivers[driver] ? driver : 0
  const task =
    view === 'driver' && selected?.driver !== van ? (driverFocus(tasks, van) ?? candidate) : candidate
  const record = tasks.find((t) => t.id === popup?.id) ?? task
  const done = live.filter((t) => t.receipt).length
  const lastRecord = data.commands
    .slice()
    .reverse()
    .find((c) => c.type === 'proof' || c.type === 'exception' || c.type === 'cancel')
  useEffect(() => {
    if (!notice) return
    const timer = setTimeout(() => announce(''), 2100)
    return () => clearTimeout(timer)
  }, [notice])
  useEffect(() => {
    document.documentElement.scrollTop = 0
  }, [view])
  function close() {
    show(undefined)
    warn('')
  }
  function go(next: View, id?: number, vehicle = van) {
    const requested = id === undefined ? task : tasks.find((t) => t.id === id)
    const followRun = next === 'driver' && (requested?.driver !== vehicle || requested.receipt)
    const target = followRun ? driverFocus(tasks, vehicle)?.id : (id ?? task.id)
    close()
    announce('')
    setParams(
      {
        view: next,
        ...(target !== undefined && { id: String(target) }),
        ...(next === 'driver' && { driver: String(vehicle) }),
      },
      { state: location.state },
    )
  }
  function saveState(next: typeof data, message: string) {
    latest.current = next
    setData(next)
    announce(message + (save(next.commands) ? '' : ' · 本分頁無法儲存變更'))
  }
  function submit(command: Command) {
    try {
      const { task: item, tasks: updated } = post(latest.current.tasks, command)
      const commands = [...latest.current.commands, command]
      close()
      if (command.type === 'save' || command.type === 'assign') go('dispatch', item.id)
      if (command.type === 'cancel') go('orders', item.id)
      if (command.type === 'proof' || command.type === 'exception') {
        const next = driverFocus(updated, command.driver)
        go('driver', next?.id ?? item.id, command.driver)
      }
      if (command.type === 'back') {
        if (item.exception) go('dispatch', item.id)
        else go('driver', driverFocus(updated, command.driver)?.id ?? item.id, command.driver)
      }
      saveState({ commands, tasks: updated }, waybill(item) + ' · ' + item.events!.at(-1)!.text)
    } catch (e) {
      warn(e instanceof Error ? e.message : '無法更新託運單')
    }
  }
  function reset() {
    go('dispatch', 1)
    saveState({ tasks: sample, commands: [] }, '已還原午後班紀錄')
    rebuild((r) => r + 1)
  }
  const props: Tools = {
    task,
    tasks,
    go,
    driver: van,
    submit,
    show: (name, id) => {
      warn('')
      show({ name, id })
    },
  }
  return (
    <main className="dx-app">
      <div className="dx-brand">
        <svg width="32" height="32" viewBox="0 0 36 36" aria-hidden="true">
          <path fill="currentColor" d="M2 5h15c19 0 19 26 0 26H2l6-10h9a3 3 0 0 0 0-6H8Z" />
          <path fill="#ffaf59" d="M3 13l10 5-10 5Z" />
        </svg>
        <span>渡線物流</span>
      </div>
      <nav className="dx-rail" aria-label="物流工作區">
        {pages.map(([key, name, Icon]) => (
          <button
            key={key}
            aria-current={view === key ? 'page' : undefined}
            onClick={() => go(key, key === 'proof' && view !== 'proof' ? lastRecord?.id : undefined)}
          >
            <Icon size={21} strokeWidth={1.8} />
            {name}
          </button>
        ))}
      </nav>
      <header className="dx-head">
        <h1>{pages.find((p) => p[0] === view)![1]}</h1>
        <div className="dx-depot">
          河港轉運站 <span> / </span> 午後班 <small>模擬</small>
        </div>
        <div className="dx-progress">
          已送達 <progress max={live.length || 1} value={done} aria-label="配送進度" />
          <b>
            {done} / {live.length}
          </b>
        </div>
        <button className="dx-reset" onClick={() => show({ name: 'reset' })}>
          <RotateCcw size={16} />
          重設
        </button>
        <button className="dx-main" onClick={() => props.show('new')}>
          <Plus size={16} />
          新增託運單
        </button>
      </header>
      <div className={'dx-space dx-' + view} key={revision + '-' + view}>
        {view === 'dispatch' ? (
          <Board {...props} />
        ) : view === 'driver' ? (
          <Driver {...props} />
        ) : (
          <Ledger {...props} proof={view === 'proof'} />
        )}
      </div>
      {(notice || error) && !popup && (
        <div className="dx-toast" role={error ? 'alert' : 'status'}>
          {error || notice}
          <button
            aria-label="關閉訊息"
            onClick={() => {
              announce('')
              warn('')
            }}
          >
            <X size={14} />
          </button>
        </div>
      )}
      {popup && (
        <Dialog
          close={close}
          error={error}
          title={
            {
              new: '新增託運單',
              edit: '修改託運單',
              cancel: '作廢託運單',
              reset: '還原午後班',
              proof: '確認送達',
              exception: '回報異常',
              history: record.receipt ? '簽收憑單' : '調度紀錄',
            }[popup.name]
          }
        >
          {popup.name === 'history' ? (
            <History task={record} />
          ) : popup.name === 'new' || popup.name === 'edit' ? (
            <WaybillForm
              tools={props}
              target={popup.name === 'edit' ? record : undefined}
              close={close}
            />
          ) : popup.name === 'proof' || popup.name === 'exception' ? (
            <ResultForm target={record} proof={popup.name === 'proof'} close={close} submit={submit} />
          ) : (
            <>
              <p>
                {popup.name === 'reset'
                  ? '本分頁新增的託運單、派車與簽收紀錄都會清除。'
                  : waybill(record) + ' ' + record.customer + ' 將停止配送並保留作廢紀錄。'}
              </p>
              <footer>
                <button className="dx-secondary" onClick={close}>
                  取消
                </button>
                <button
                  className="dx-main"
                  onClick={
                    popup.name === 'reset' ? reset : () => submit({ type: 'cancel', id: record.id })
                  }
                >
                  {popup.name === 'reset' ? '確認還原' : '確認作廢'}
                </button>
              </footer>
            </>
          )}
        </Dialog>
      )}
    </main>
  )
}
