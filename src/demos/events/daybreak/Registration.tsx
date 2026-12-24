import { useLayoutEffect, useRef, useState } from 'react'
import { ArrowRight, Check, ChevronRight, Download, MapPin, Plus, RotateCcw, X } from 'lucide-react'
import {
  defaultPace,
  races,
  widths,
  runners,
  price,
  money,
  bibNo,
  shuttleTimes,
  timing,
  type Departure,
  type Entry,
  type Race,
} from './race'
import {
  active,
  availability,
  coach,
  code,
  current,
  editable,
  eligible,
  methods,
  openRunner,
  paid,
  pick,
  seats,
  titles,
  type Change,
  type Method,
  type Order,
  type State,
} from './orders'
import kit from './kit.webp'

export function Sun() {
  return (
    <svg viewBox="0 0 80 44" fill="currentColor" aria-hidden>
      <path d="M7 26a34 34 0 0166 0zM1 29h78v5H1zm9 8h60v3H10zm10 5h40v2H20z" />
    </svg>
  )
}

function Bib({ entry: e }: { entry: Entry }) {
  const bib = useRef<SVGSVGElement>(null)
  function download() {
    const source = new XMLSerializer().serializeToString(bib.current!)
    const url = URL.createObjectURL(new Blob([source], { type: 'image/svg+xml;charset=utf-8' }))
    const link = document.createElement('a')
    link.href = url
    link.download = 'Daybreak-' + bibNo(e) + '.svg'
    link.click()
    window.setTimeout(() => URL.revokeObjectURL(url), 1500)
  }
  return (
    <>
      <svg
        ref={bib}
        className="db-bib"
        role="img"
        aria-label={'示範號碼布 ' + bibNo(e)}
        viewBox="0 0 510 328"
        fontFamily="Arial, sans-serif"
        fill="#061b22"
      >
        <rect width="510" height="328" fill="#edff32" />
        <path d="M0 68H510V268H0Z" fill="#fff" />
        {[18, 492].flatMap((x) => [18, 310].map((y) => <circle key={x + '-' + y} cx={x} cy={y} r="6" fill="white" />))}
        <g textAnchor="middle" fontWeight="900">
          <text x="255" y="47" fontSize="34" fontStyle="italic" letterSpacing="-2">
            DAYBREAK
          </text>
          <text x="255" y="195" fontSize="158" letterSpacing="-7">
            {bibNo(e)}
          </text>
          <text x="255" y="241" fontSize="24">
            {runners[e.runner]}　／　{e.race.km} KM　／　{e.race.start}
          </text>
          <text x="255" y="306" fontSize="18">
            2027.03.14　台東海岸路跑　示範用
          </text>
        </g>
      </svg>
      <button className="db-link" onClick={download}>
        <Download />
        下載號碼布
      </button>
    </>
  )
}

type Mode = 'entry' | 'list' | 'register' | 'edit'
type Stage = 'form' | 'check' | 'ticket' | 'list' | 'cancel' | 'pay' | 'expire' | 'gate' | 'reset'
type Props = {
  mode: Mode
  state: State
  race: Race
  saved?: Order
  open: (target: Mode, id?: number) => void
  submit: (action: Change) => void
  close: () => void
  reset: () => void
}

function Plan({ entry: e }: { entry: Entry }) {
  const time = timing(e.race, defaultPace)
  return (
    <dl className="db-checklist">
      <div>
        <dt>跑者</dt>
        <dd>
          {runners[e.runner]}　／　紀念衣 {e.size}
        </dd>
      </div>
      <div>
        <dt>組別</dt>
        <dd>
          {e.race.name}　{e.race.km}K
        </dd>
      </div>
      <div>
        <dt>領物</dt>
        <dd>03.13　14:00–19:00</dd>
      </div>
      <div>
        <dt>接駁</dt>
        <dd>{e.bus ? '04:00 車站出發，' + e.returnAt + ' 回程' : '自行前往'}</dd>
      </div>
      <div>
        <dt>報到</dt>
        <dd>03.14　{time.report} 前抵達</dd>
      </div>
      <div>
        <dt>起跑</dt>
        <dd>{e.race.start}　都蘭海堤廣場</dd>
      </div>
    </dl>
  )
}

function Total({ entry, old }: { entry: Entry; old?: Order }) {
  const delta = old ? price(entry) - price(old) : 0
  return (
    <div className="db-amount" aria-live="polite">
      <div className="db-price">
        <span>報名費合計{entry.bus && <small>{money(entry.race.fee)} ＋ 接駁 180</small>}</span>
        <strong key={price(entry)}>{money(price(entry))}</strong>
      </div>
      {old && (
        <div className="db-delta">
          <span>
            {old.phase === 'paid' ? '已付' : '原金額'} {money(price(old))}
          </span>
          <b>
            {delta
              ? (old.phase === 'paid' ? (delta > 0 ? '補繳 ' : '退還 ') : delta > 0 ? '多付 ' : '少付 ') +
                money(Math.abs(delta))
              : '費用不變'}
          </b>
        </div>
      )}
    </div>
  )
}

function Progress({ order }: { order: Order }) {
  const step = ['pending', 'paid', 'collected', 'checked'].indexOf(order.phase)
  return (
    <ol className="db-progress">
      {['完成繳費', '現場領物', '賽事報到'].map((name, i) => (
        <li key={name} data-complete={i < step}>
          <span>{i < step ? <Check size={16} /> : i + 1}</span>
          {name}
        </li>
      ))}
    </ol>
  )
}

function Ledger({ order, state }: { order: Order; state: State }) {
  const lines = state.history.filter((h) => h.order.id === order.id)
  return (
    <div className="db-ledger">
      <div>
        實繳合計 <b>{money(paid(state, order.id))}</b>
      </div>
      {lines.map((line, i) => (
        <div key={lines.length - i}>
          <span>{line.note}</span>
          <strong>{line.paid === 0 ? '—' : (line.paid < 0 ? '退 ' : '付 ') + money(Math.abs(line.paid))}</strong>
        </div>
      ))}
    </div>
  )
}

export default function Registration({ mode, race, state, saved, open, submit, close, reset }: Props) {
  const [draft, setDraft] = useState<Entry>(
    () =>
      saved ?? {
        race: seats(state, race) > 0 ? race : (races.find((r) => seats(state, r) > 0) ?? race),
        runner: openRunner(state),
        size: 'M',
        bus: false,
      },
  )
  const [method, choose] = useState<Method>(saved?.method ?? 'card')
  const [stage, setStage] = useState<Stage>(mode === 'list' ? 'list' : mode === 'entry' ? 'ticket' : 'form')
  const [accepted, setAccepted] = useState(false)
  const [message, notify] = useState('')
  const [bib, scan] = useState(saved && eligible(saved) ? bibNo(saved) : '')
  const dialog = useRef<HTMLDialogElement>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  useLayoutEffect(() => {
    const node = dialog.current!
    node.showModal()
    return () => node.close()
  }, [])
  useLayoutEffect(() => {
    heading.current?.focus()
    if (dialog.current) dialog.current.scrollTop = 0
    notify('')
  }, [stage])
  const update = (patch: Partial<Entry>) => {
    const next = { ...draft, ...patch }
    if (next.bus && (!next.returnAt || next.returnAt < next.race.closes)) next.returnAt = '09:10'
    setDraft(next)
    notify('')
  }
  const send = (action: Change) => {
    try {
      submit(action)
    } catch (e) {
      notify(e instanceof Error ? e.message : '目前無法辦理。')
    }
  }
  const collecting = saved?.phase === 'paid'
  const title = {
    form: saved ? '變更報名' : '選擇參賽資料',
    check: '確認參賽資料',
    list: '報名紀錄',
    ticket: saved?.phase === 'pending' ? '等待轉帳' : saved && eligible(saved) ? '我的號碼布' : '報名明細',
    cancel: '確定取消報名？',
    expire: '模擬超過繳費期限？',
    pay: '確認模擬轉帳',
    gate: collecting ? '現場領物' : '賽事報到',
    reset: '重設所有報名？',
  }[stage]
  const form = stage === 'form' || stage === 'check'
  const compact = !form && stage !== 'ticket'
  const balance = coach(state, saved?.id)
  const matching = current(state)
  const blocked = availability(state, draft, saved)
  const alert = message && <div role="alert">{message}</div>
  const invite = (
    <button className="db-action" onClick={() => open('register')}>
      再報一位 <Plus size={18} />
    </button>
  )
  return (
    <dialog
      ref={dialog}
      className="db-dialog"
      aria-label={title}
      data-compact={compact}
      onCancel={(e) => {
        e.preventDefault()
        close()
      }}
      onClick={(e) => {
        if (e.currentTarget === e.target) close()
      }}
    >
      <div className="db-panel">
        <div className="db-form-head">
          <h2 tabIndex={-1} ref={heading}>
            {title}
          </h2>
          <button onClick={close} aria-label="關閉報名視窗">
            <X />
          </button>
        </div>
        {form && (
          <aside className="db-entry-side">
            <div className="db-digits">
              <div className="db-logo">
                <Sun />
                DAYBREAK
              </div>
              <strong key={draft.race.km}>
                {draft.race.km}
                <i>K</i>
              </strong>
              <small>
                {draft.race.name}　{draft.race.start} 起跑
              </small>
            </div>
            <img src={kit} alt="螢光黃紀念衣實物示意，跑帽和水壺需自備" />
            <span>
              {draft.size} 號 · 胸寬 {widths[draft.size]} cm
            </span>
          </aside>
        )}
        {stage === 'ticket' && saved && (
          <aside className="db-entry-side db-entry-pass">
            <div className="db-id">
              <span>{code(saved.id)}</span>
              <strong>{titles[saved.phase]}</strong>
            </div>
            {eligible(saved) ? (
              <Bib entry={saved} />
            ) : (
              <div className="db-invalid">
                <strong>{saved.phase === 'pending' ? '名額已保留' : '報名已失效'}</strong>
                <span>{saved.phase === 'pending' ? '繳費前不會發出號碼布。' : '此紀錄不能領物或報到。'}</span>
              </div>
            )}
            <Ledger order={saved} state={state} />
          </aside>
        )}
        <div className="db-form" key={stage}>
          {stage === 'form' && (
            <>
              {saved ? (
                <div className="db-fixed">
                  跑者 <strong>{runners[saved.runner]}</strong>
                </div>
              ) : (
                <label>
                  示範跑者
                  <select value={draft.runner} onChange={(e) => update({ runner: +e.target.value })}>
                    {runners.map((r, i) => {
                      const reserved = matching.some((o) => o.runner === i)
                      return (
                        <option key={i} value={i} disabled={reserved}>
                          {r}
                          {reserved ? '　已報名' : ''}
                        </option>
                      )
                    })}
                  </select>
                </label>
              )}
              <label>
                路跑組別
                <select
                  value={draft.race.km}
                  onChange={(e) => update({ race: races.find((r) => r.km === +e.target.value)! })}
                >
                  {races.map((r) => {
                    const left = seats(state, r, saved?.id)
                    return (
                      <option key={r.km} value={r.km} disabled={left === 0}>
                        {r.km}K · {r.name}　{money(r.fee)}
                        {left ? '' : '　額滿'}
                      </option>
                    )
                  })}
                </select>
              </label>
              {!saved && !seats(state, race) && <small className="db-limit">{race.name}已額滿，請選擇其他組別。</small>}
              <fieldset>
                <legend>
                  紀念衣尺寸　<small>胸寬 {widths[draft.size]} cm</small>
                </legend>
                <div className="db-size">
                  {(Object.keys(widths) as Entry['size'][]).map((s) => (
                    <button key={s} aria-pressed={s === draft.size} onClick={() => update({ size: s })}>
                      {s}
                    </button>
                  ))}
                </div>
              </fieldset>
              <div>
                <label className="db-check">
                  <input
                    type="checkbox"
                    checked={draft.bus}
                    disabled={!balance}
                    onChange={(e) => update({ bus: e.target.checked })}
                  />
                  台東車站往返接駁　＋NT$ 180
                </label>
                {!balance && <small>接駁已滿，請自行前往。</small>}
                {draft.bus && (
                  <label className="db-return">
                    04:00 去程 · 回程班次
                    <select value={draft.returnAt} onChange={(e) => update({ returnAt: e.target.value as Departure })}>
                      {shuttleTimes.map((t) => (
                        <option key={t} disabled={draft.race.closes > t}>
                          {t}
                        </option>
                      ))}
                    </select>
                  </label>
                )}
              </div>
              <Total entry={draft} old={saved} />
              {alert}
              <button
                className="db-action"
                onClick={() => {
                  if (blocked) {
                    notify(blocked)
                    return
                  }
                  if (saved && JSON.stringify(pick(saved)) === JSON.stringify(pick(draft))) {
                    notify('目前沒有變更，請調整組別、尺寸或接駁。')
                    return
                  }
                  setStage('check')
                  setAccepted(false)
                }}
              >
                檢查報名資料 <ArrowRight />
              </button>
              {saved && (
                <button className="db-link" onClick={() => open('entry', saved.id)}>
                  放棄變更
                </button>
              )}
            </>
          )}
          {stage === 'check' && (
            <>
              <Plan entry={draft} />
              <Total entry={draft} old={saved} />
              {!saved ? (
                <fieldset className="db-method">
                  <legend>繳費方式</legend>
                  {(Object.keys(methods) as Method[]).map((key) => (
                    <label key={key}>
                      <input
                        type="radio"
                        name="method"
                        value={key}
                        checked={key === method}
                        onChange={() => choose(key)}
                      />
                      {methods[key]}
                    </label>
                  ))}
                </fieldset>
              ) : saved.race !== draft.race && eligible(saved) ? (
                <small className="db-limit">換組後 {bibNo(saved)} 失效，請重新下載號碼布。</small>
              ) : null}
              {method === 'transfer' && saved?.phase !== 'paid' && (
                <small>保留 24 小時，逾期自動取消。模擬時間須手動推進。</small>
              )}
              <label className="db-check">
                <input
                  type="checkbox"
                  checked={accepted}
                  onChange={(e) => {
                    setAccepted(e.target.checked)
                    notify('')
                  }}
                />
                已核對資料並閱讀活動辦法
              </label>
              {alert}
              <button
                className="db-action"
                onClick={() => {
                  if (!accepted) {
                    notify('請先勾選確認資料與活動辦法。')
                    return
                  }
                  send(
                    saved
                      ? { action: 'edit', pick: pick(draft), id: saved.id }
                      : { action: 'reserve', pick: pick(draft), method },
                  )
                }}
              >
                {saved ? '確認變更' : '確認報名'} <ArrowRight />
              </button>
              <button className="db-link" onClick={() => setStage('form')}>
                返回修改
              </button>
            </>
          )}
          {stage === 'ticket' && saved && (
            <>
              {active(saved) && <Progress order={saved} />}
              <Plan entry={saved} />
              {saved.phase === 'pending' && (
                <>
                  <Total entry={saved} />
                  <p>名額保留 24 小時，請在期限內完成模擬轉帳。</p>
                  <button className="db-action" onClick={() => setStage('pay')}>
                    模擬繳費 <ArrowRight />
                  </button>
                  <button className="db-link" onClick={() => setStage('expire')}>
                    模擬繳費逾期
                  </button>
                </>
              )}
              {(collecting || saved.phase === 'collected') && (
                <button className="db-action" onClick={() => setStage('gate')}>
                  {collecting ? '模擬現場領物' : '前往賽事報到'}
                  <ArrowRight />
                </button>
              )}
              {saved.phase === 'checked' && (
                <p className="db-arrived">
                  <Check />
                  報到完成，請至 {saved.race.prefix} 區起跑。
                </p>
              )}
              {editable(saved) && (
                <div className="db-ticket-tools">
                  <button onClick={() => open('edit', saved.id)}>變更報名</button>
                  <button onClick={() => setStage('cancel')}>取消報名</button>
                </div>
              )}
              {!active(saved) && openRunner(state) >= 0 && invite}
              <button className="db-link" onClick={() => open('list')}>
                所有報名紀錄 <ArrowRight size={16} />
              </button>
            </>
          )}
          {stage === 'list' && (
            <>
              <div className="db-entries">
                {state.orders.map((o) => (
                  <button key={o.id} onClick={() => open('entry', o.id)}>
                    <span>
                      {runners[o.runner]}　{o.race.km}K
                      <small>
                        {code(o.id)}
                        {eligible(o) ? ' · ' + bibNo(o) : ''}
                      </small>
                    </span>
                    <b>{titles[o.phase]}</b>
                    <ChevronRight size={18} />
                  </button>
                ))}
                {!state.orders.length && <p>目前尚無報名紀錄。</p>}
              </div>
              {openRunner(state) >= 0 && invite}
              {!!state.orders.length && (
                <button className="db-link" onClick={() => setStage('reset')}>
                  <RotateCcw size={15} />
                  重設示範報名
                </button>
              )}
            </>
          )}
          {stage === 'reset' && (
            <>
              <p>將清除所有跑者的訂單、繳費紀錄與報到狀態。</p>
              <button className="db-action" onClick={reset}>
                確認重設
              </button>
              <button className="db-link" onClick={() => setStage('list')}>
                保留紀錄
              </button>
            </>
          )}
          {stage === 'gate' && saved && (
            <>
              <p className="db-meet">
                <MapPin size={22} />
                {collecting
                  ? '3/13 都蘭海堤廣場 · ' + saved.race.prefix + ' 區領物櫃台'
                  : '3/14 都蘭海堤廣場 · ' + saved.race.prefix + ' 區起跑口'}
              </p>
              <strong>
                {runners[saved.runner]}　{saved.race.name}　{saved.race.km}K
              </strong>
              <p>
                {collecting
                  ? '核對號碼後領取紀念衣 ' + saved.size + '、號碼布與晶片。領物後即無法變更或取消報名。'
                  : '請出示已領取的號碼布。同一號碼僅能辦理一次報到。'}
              </p>
              <label>
                號碼布編號
                <input
                  className="db-bib-field"
                  value={bib}
                  maxLength={14}
                  onChange={(e) => {
                    scan(e.target.value)
                    notify('')
                  }}
                  autoComplete="off"
                  autoCapitalize="characters"
                />
              </label>
              {alert}
              <button
                className="db-action"
                onClick={() => send({ action: collecting ? 'collect' : 'check', id: saved.id, bib })}
              >
                {collecting ? '核對並領物' : '確認報到'} <ArrowRight />
              </button>
              <button className="db-link" onClick={() => setStage('ticket')}>
                返回號碼布
              </button>
            </>
          )}
          {(stage === 'pay' || stage === 'expire' || stage === 'cancel') && saved && (
            <>
              <p>
                {runners[saved.runner]}　{saved.race.name}　{saved.race.km}K
              </p>
              <p>
                {stage === 'pay'
                  ? '本次模擬繳費 ' + money(price(saved)) + '，確認後立即發出號碼布。'
                  : stage === 'expire'
                    ? '只推進此筆繳費期限。名額和接駁座位釋出後必須重新報名。'
                    : eligible(saved)
                      ? '取消後 ' + bibNo(saved) + ' 失效，將模擬退還 ' + money(paid(state, saved.id)) + '。'
                      : '取消後將釋出名額，這筆報名尚未收費。'}
              </p>
              {alert}
              <button className="db-action" onClick={() => send({ action: stage, id: saved.id })}>
                {stage === 'pay' ? '確認轉帳' : stage === 'expire' ? '確認逾期' : '確認取消報名'}
              </button>
              <button className="db-link" onClick={() => setStage('ticket')}>
                {stage === 'cancel' ? '保留名額' : '返回明細'}
              </button>
            </>
          )}
          <small>示範資料，不會扣款或實際報名。</small>
        </div>
      </div>
    </dialog>
  )
}
