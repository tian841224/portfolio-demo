import { useEffect, useRef, useState, type ReactNode } from 'react'
import { ArrowRight, ChevronRight, Download, Search, X } from 'lucide-react'
import { editable, type Tools } from './manifest'
import {
  cargos,
  custody,
  choicesFor,
  description,
  drivers,
  eventsOf,
  instructions,
  matched,
  noteOf,
  proofOptions,
  reasons,
  slotChoices,
  statusOf,
  stopOf,
  waybill,
  weight,
  type Task,
} from './work'
import { clock } from './route'

export function State({ task }: { task: Task }) {
  return <span className={'dx-state dx-' + statusOf(task)}>{statusOf(task)}</span>
}

export function Dialog({
  title,
  close,
  error,
  children,
}: {
  title: string
  close: () => void
  error: string
  children: ReactNode
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const node = ref.current!
    if (node.showModal) node.showModal()
    else node.open = true
    return () => node.close?.()
  }, [])
  return (
    <dialog
      className="dx-dialog"
      aria-label={title}
      ref={ref}
      onCancel={close}
      onClick={(e) => {
        if (e.target === e.currentTarget) close()
      }}
    >
      <div>
        <header>
          <h2>{title}</h2>
          <button aria-label="關閉" onClick={close}>
            <X size={19} />
          </button>
        </header>
        {error && <p role="alert">{error}</p>}
        {children}
      </div>
    </dialog>
  )
}

export function WaybillForm({
  tools,
  target,
  close,
}: {
  tools: Tools
  target?: Task
  close: () => void
}) {
  const options = choicesFor(target).filter(
    (s) => !tools.tasks.some((t) => t !== target && !t.receipt && !t.cancelled && s.stop === stopOf(t)),
  )
  const [site, select] = useState(target ? stopOf(target) : (options[0]?.stop ?? ''))
  const [time, setTime] = useState(target?.time ?? slotChoices[2])
  const prior = target && description(target)
  const [cargo, setCargo] = useState(prior?.cargo ?? cargos[0])
  const [note, setNote] = useState(target ? noteOf(target) : instructions[0])
  const [boxes, setBoxes] = useState(String(prior?.boxes ?? 2))
  const [kg, setKg] = useState(String(target ? weight(target) : 10))
  const location = options.find((s) => s.stop === site)
  const valid = [+boxes, +kg].every((n) => Number.isInteger(n) && n > 0) && +kg <= 120 && +boxes <= 20
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        if (valid && site)
          tools.submit({
            type: 'save',
            id: target?.id,
            data: { site, time, note, cargo, boxes: +boxes, kg: +kg },
          })
      }}
    >
      <p>寄件站　河港轉運站 ・ 午後班</p>
      {!options.length ? (
        <p>所有合作店家都有待送件，完成配送後可再開新單。</p>
      ) : (
        <>
          <label>
            收件點
            <select value={site} onChange={(e) => select(e.target.value)}>
              {options.map((s) => (
                <option key={s.stop} value={s.stop}>
                  {s.customer}
                </option>
              ))}
            </select>
          </label>
          <small>{location?.address}</small>
          <div className="dx-pair">
            <label>
              指定時段
              <select value={time} onChange={(e) => setTime(e.target.value)}>
                {[...new Set([...slotChoices, time])].sort().map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </label>
            <label>
              貨物品項
              <select value={cargo} onChange={(e) => setCargo(e.target.value)}>
                {[...new Set([...cargos, prior?.cargo ?? cargos[0]])].map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </label>
          </div>
          <div className="dx-pair">
            <label>
              數量（{prior?.cargo === cargo ? prior.unit : '箱'}）
              <input
                type="number"
                min={1}
                max={20}
                required
                inputMode="numeric"
                value={boxes}
                onChange={(e) => setBoxes(e.target.value)}
              />
            </label>
            <label>
              總重（kg）
              <input
                type="number"
                min={1}
                max={120}
                required
                inputMode="numeric"
                value={kg}
                onChange={(e) => setKg(e.target.value)}
              />
            </label>
          </div>
          {!valid && <p role="alert">數量須為 1 到 20，總重須為 1 到 120 公斤。</p>}
          <label>
            交付備註
            <select value={note} onChange={(e) => setNote(e.target.value)}>
              {[...new Set([...instructions, target ? noteOf(target) : instructions[0]])].map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </label>
          <footer>
            <button type="button" className="dx-secondary" onClick={close}>
              取消
            </button>
            <button type="submit" className="dx-main" disabled={!valid}>
              {target ? '儲存修改' : '開單並前往調度'}
            </button>
          </footer>
        </>
      )}
    </form>
  )
}

export function ResultForm({
  target,
  proof,
  close,
  submit,
}: {
  target: Task
  proof: boolean
  close: () => void
  submit: Tools['submit']
}) {
  const [choice, pick] = useState('')
  const options = proof ? proofOptions(target) : reasons
  return (
    <>
      <p>
        {waybill(target)}　{target.customer} ・ {target.cargo}
      </p>
      <fieldset>
        <legend>{proof ? '依現場交付情形選擇簽收方式' : '貨物先留在車上，回站交接後才能重派'}</legend>
        {options.map((label) => (
          <label key={label}>
            <input type="radio" name="result" onChange={() => pick(label)} checked={choice === label} />
            {label}
          </label>
        ))}
      </fieldset>
      <footer>
        <button className="dx-secondary" onClick={close}>
          取消
        </button>
        <button
          disabled={!choice}
          className="dx-main"
          onClick={() =>
            submit({
              type: proof ? 'proof' : 'exception',
              id: target.id,
              driver: target.driver!,
              choice,
            })
          }
        >
          {proof ? '完成配送' : '確認回報'}
        </button>
      </footer>
    </>
  )
}

function download(task: Task) {
  const text = [
    '渡線物流 ｜ 河港站簽收憑單（模擬）',
    waybill(task),
    task.customer,
    task.address,
    task.cargo + ' ・ ' + weight(task) + ' kg',
    '指定時段 ' + task.time,
    task.receipt,
    drivers[task.driver!].vehicle,
    '',
    ...eventsOf(task).map((e) => clock(e.at) + '　' + e.actor + '　' + e.text),
  ].join('\r\n')
  const link = document.createElement('a')
  const url = URL.createObjectURL(new Blob(['\ufeff' + text], { type: 'text/plain;charset=utf-8' }))
  link.href = url
  link.download = waybill(task) + '-簽收憑單.txt'
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 5000)
}

export function History({ task }: { task: Task }) {
  const entries = eventsOf(task)
  return (
    <div className="dx-history">
      <div className="dx-proofhead">
        <b>{waybill(task)}</b>
        <h3>{task.customer}</h3>
        <p>
          {task.address}
          <br />
          {task.cargo} ・ {weight(task)} kg　{task.time}
        </p>
        {!task.receipt && <p>{custody(task)}</p>}
        {task.receipt && (
          <div className="dx-stamp">
            {task.receipt}
            <small>{clock(task.finished ?? entries.at(-1)!.at)}</small>
          </div>
        )}
      </div>
      <ol>
        {entries.map((e, i) => (
          <li key={i}>
            <time>{clock(e.at)}</time>
            <span>
              <b>
                {e.actor} {e.driver !== undefined && drivers[e.driver].vehicle}
              </b>
              {e.text}
            </span>
          </li>
        ))}
      </ol>
      {task.receipt && (
        <button className="dx-secondary" onClick={() => download(task)}>
          <Download size={16} />
          下載簽收憑單
        </button>
      )}
    </div>
  )
}

export function Ledger({ tasks, task, go, show, proof }: Tools & { proof: boolean }) {
  const [query, search] = useState('')
  const [filter, select] = useState('全部')
  const options = proof
    ? ['全部', '已送達', '異常', '已作廢']
    : ['全部', '待派車', '待裝車', '配送中', '待退回', '已送達', '異常', '已作廢']
  const rows = tasks
    .slice()
    .reverse()
    .filter((t) => {
      const past = eventsOf(t).some((e) => e.text.startsWith('回報'))
      return (
        (!proof || t.receipt || past || t.cancelled) &&
        matched(t, query) &&
        (filter === '全部' ||
          statusOf(t) === filter ||
          (filter === '異常' && (proof ? past : t.exception)))
      )
    })
  const focus = rows.find((t) => t.id === task.id) ?? rows[0]
  return (
    <div className="dx-ledger">
      <div className="dx-loglist">
        <div className="dx-toolbar">
          <label className="dx-search">
            <Search size={16} />
            <input
              type="search"
              aria-label="搜尋託運紀錄"
              placeholder="單號、收件點、司機或車牌"
              value={query}
              onChange={(e) => search(e.target.value)}
            />
          </label>
          <select value={filter} aria-label="配送狀態" onChange={(e) => select(e.target.value)}>
            {options.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
          <span>{rows.length} 筆</span>
        </div>
        <div className="dx-headers" aria-hidden="true">
          <span>託運單號</span>
          <span>收件點</span>
          <span>貨物</span>
          <span>指定送達</span>
          <span>狀態</span>
        </div>
        {!rows.length && (
          <div className="dx-empty">
            沒有符合的紀錄
            <button
              onClick={() => {
                select('全部')
                search('')
              }}
            >
              清除篩選
            </button>
          </div>
        )}
        {rows.map((t) => (
          <button
            className="dx-entry"
            key={t.id}
            aria-current={focus === t}
            onClick={() => {
              go(proof ? 'proof' : 'orders', t.id)
              if (window.matchMedia?.('(max-width: 930px)').matches)
                document.querySelector('.dx-document')?.scrollIntoView?.({ block: 'start' })
            }}
          >
            <b>{waybill(t)}</b>
            <span>
              {t.customer}
              <small>{t.address}</small>
            </span>
            <span>
              {t.cargo}
              <small>{weight(t)} kg</small>
            </span>
            <time>{t.time}</time>
            <State task={t} />
            <ChevronRight size={15} />
          </button>
        ))}
      </div>
      {focus && (
        <div className="dx-document">
          <h2>{focus.receipt ? '簽收憑單' : '調度紀錄'}</h2>
          <History task={focus} />
          {!focus.cancelled && (
            <button className="dx-main" onClick={() => go('dispatch', focus.id)}>
              查看配送地圖 <ArrowRight size={18} />
            </button>
          )}
          {editable(focus) && (
            <footer>
              <button className="dx-secondary" onClick={() => show('edit', focus.id)}>
                修改託運單
              </button>
              <button className="dx-text" onClick={() => show('cancel', focus.id)}>
                作廢
              </button>
            </footer>
          )}
        </div>
      )}
    </div>
  )
}
