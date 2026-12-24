import { useState } from 'react'
import { ArrowRight, Check, ChevronRight, Download } from 'lucide-react'
import type { Scope } from './Garage'
import { Condition } from './Intake'
import {
  approved,
  bays,
  byPlate,
  cash,
  catalog,
  cost,
  current,
  invoiceBlock,
  methods,
  paid,
  price,
  serial,
  vehicles,
  type Job,
} from './orders'
function Receipt({ j }: { j: Job }) {
  const lines = j.lines.filter(approved)
  const labor = lines.reduce((sum, l) => sum + catalog[l.id].minutes * 20, 0)
  const due = cost(j) - paid(j)
  return (
    <div className="la-receipt">
      <h2>已授權工項　{lines.length} 項</h2>
      {lines.map((l) => {
        const part = catalog[l.id]
        return (
          <div key={l.id} className="la-charge">
            <div>
              <strong>{part.name}</strong>
              <b>{cash(price(l.id))}</b>
            </div>
            <p>
              {part.part}　{cash(part.cost)} × {l.used} {part.unit}　｜　{cash(part.cost * l.used)}
            </p>
            <p>
              工資 {part.minutes} 分鐘　｜　{cash(part.minutes * 20)}
            </p>
            <small>
              第 {l.batch} 批授權　{bays[l.bay]}　{part.cover}
            </small>
            {l.issues.length > 0 && <small>重作 {l.issues.length} 次，未另收費</small>}
          </div>
        )
      })}
      {!lines.length && <p>車主未同意任何工項，無應收費用。</p>}
      {j.lines.some((l) => l.status === 'rejected') && (
        <p>
          未同意，不列入帳單　
          {j.lines
            .filter((l) => l.status === 'rejected')
            .map((l) => catalog[l.id].name)
            .join('、')}
        </p>
      )}
      <div className="la-cost">
        <span>材料合計</span>
        <b>{cash(cost(j) - labor)}</b>
      </div>
      <div className="la-cost">
        <span>工資合計</span>
        <b>{cash(labor)}</b>
      </div>
      <div className="la-sum">
        <span>含稅應收</span>
        <strong>{cash(cost(j))}</strong>
      </div>
      {j.payments.map((p, i) => (
        <div className="la-cost" key={i}>
          <span>
            收款 #{i + 1}　{methods[p.method]}
          </span>
          <b>{cash(p.amount)}</b>
        </div>
      ))}
      {j.billed && (
        <div className="la-cost">
          <span>未收餘額</span>
          <b>{cash(due)}</b>
        </div>
      )}
    </div>
  )
}
export function exportText(j: Job) {
  return [
    '路安車坊　' + serial(j.id) + '　' + current(j),
    vehicles[j.car].plate + '　' + j.intake.km + ' km　油量 ' + j.intake.fuel + '/8',
    j.intake.note,
    '',
    ...j.lines.map((l) => {
      const p = catalog[l.id]
      if (!approved(l)) return p.name + '　不同意　$0'
      return [
        '第 ' + l.batch + ' 批　' + p.name,
        p.part + ' ' + cash(p.cost) + ' × ' + l.used + p.unit,
        '工資 ' + p.minutes + ' 分鐘 ' + cash(p.minutes * 20),
        p.cover,
        '計 ' + cash(price(l.id)),
      ].join('　')
    }),
    '含稅應收 ' + cash(cost(j)),
    ...j.payments.map((p, i) => '付款 #' + (i + 1) + '　' + methods[p.method] + '　' + cash(p.amount)),
    '已收 ' + cash(paid(j)) + '　未收 ' + cash(cost(j) - paid(j)),
    '',
    '工單紀錄',
    ...j.log,
    '虛構交易，示範明細無實際收款及保固效力。',
  ].join('\n')
}
function download(j: Job) {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob([exportText(j)], { type: 'text/plain;charset=utf-8' }))
  a.download = serial(j.id) + '.txt'
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 1500)
}
export function Bill({ j, go, apply }: Scope) {
  const [method, pick] = useState(0)
  const [input, edit] = useState('')
  const [note, say] = useState('')
  const [confirm, ask] = useState(false)
  const due = cost(j) - paid(j)
  const blocked = invoiceBlock(j)
  const amount = input === '' ? due : Number(input)
  const valid = (input === '' || /^\d{1,7}$/.test(input)) && amount > 0 && amount <= due
  const pay = () => {
    if (!valid) return
    if (apply({ job: j.id, type: 'pay', amount, method, index: j.payments.length })) {
      say('已收 ' + cash(amount) + '・' + methods[method])
      edit('')
      ask(false)
    }
  }
  return (
    <>
      <div className="la-title">
        <h1>{j.delivered ? '已交車' : j.billed ? '收款交車' : '核對帳單'}</h1>
        <span>{serial(j.id)}</span>
      </div>
      {blocked ? (
        <>
          <p>{blocked}</p>
          <div className="la-buttons">
            <button className="la-light" onClick={() => go('estimate')}>
              估價草稿
            </button>
            <button className="la-light" onClick={() => go('owner')}>
              車主確認
            </button>
            <button className="la-action" onClick={() => go('work')}>
              回維修工位
            </button>
          </div>
        </>
      ) : (
        <div className="la-split">
          <Receipt j={j} />
          <aside>
            <h2>{j.delivered ? '結案紀錄' : !j.billed ? '確認金額' : due ? '模擬收款' : '帳款已結清'}</h2>
            <div className="la-cost">
              <span>應收</span>
              <b>{cash(cost(j))}</b>
            </div>
            <div className="la-cost">
              <span>已收</span>
              <b>{cash(paid(j))}</b>
            </div>
            <div className="la-sum">
              <span>尚需收款</span>
              <strong>{cash(due)}</strong>
            </div>
            {!j.billed ? (
              <>
                <p>確認後鎖定估價和用料，無法再追加工項。</p>
                <button className="la-action" onClick={() => apply({ job: j.id, type: 'invoice' })}>
                  核定帳單
                  <Check size={17} />
                </button>
                <button className="la-light" onClick={() => go('estimate')}>
                  回估價追加項目
                </button>
              </>
            ) : (
              <>
                {!!note && <p role="status">{note}</p>}
                {due > 0 ? (
                  <>
                    <label>
                      付款方式
                      <select
                        value={method}
                        disabled={confirm}
                        onChange={(e) => pick(Number(e.target.value))}
                      >
                        {methods.map((name, i) => (
                          <option value={i} key={i}>
                            {name}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label>
                      本次收款金額
                      <input
                        disabled={confirm}
                        inputMode="numeric"
                        maxLength={7}
                        value={input}
                        placeholder={String(due)}
                        onChange={(e) => edit(e.target.value)}
                      />
                    </label>
                    {!valid && <p role="alert">請輸入 1 至 {due} 的整數金額。</p>}
                    {confirm ? (
                      <>
                        <p>
                          確認以{methods[method]}收取 {cash(amount)}？
                        </p>
                        <button className="la-action" onClick={pay}>
                          確認收款
                        </button>
                        {method === 0 && (
                          <button
                            className="la-light"
                            onClick={() => {
                              say('刷卡失敗，未入帳。請重試或改用其他方式。')
                              ask(false)
                            }}
                          >
                            模擬刷卡失敗
                          </button>
                        )}
                        <button onClick={() => ask(false)}>修改金額</button>
                      </>
                    ) : (
                      <>
                        <p>可分次收款，留空即收取全部餘額。</p>
                        <button
                          className="la-action"
                          disabled={!valid}
                          onClick={() => {
                            ask(true)
                            say('')
                          }}
                        >
                          收取 {cash(valid ? amount : 0)}
                        </button>
                      </>
                    )}
                  </>
                ) : j.delivered ? (
                  <button className="la-action" onClick={() => go('history')}>
                    回車歷
                    <ArrowRight size={17} />
                  </button>
                ) : (
                  <button
                    className="la-action"
                    onClick={() => apply({ job: j.id, type: 'deliver' }) && go('history')}
                  >
                    確認交車
                    <Check size={17} />
                  </button>
                )}
                <button className="la-light" onClick={() => download(j)}>
                  <Download size={16} />
                  下載明細
                </button>
              </>
            )}
          </aside>
        </div>
      )}
    </>
  )
}
export function History({ s, j, go, apply }: Scope) {
  const car = vehicles[j.car],
    all = byPlate(s, j.car)
  return (
    <>
      <div className="la-title">
        <h1>維修車歷</h1>
        <span>
          {car.plate}　／　{current(j)}
        </span>
      </div>
      <div className="la-split">
        <section>
          <div className="la-history">
            <h2>
              {serial(j.id)}　{current(j)}
            </h2>
            <p>
              {j.intake.km} km　／　油量 {j.intake.fuel}/8　／　約定 {j.intake.due} 交車
            </p>
            <p>{j.intake.note}</p>
            <details className="la-fold">
              <summary>進場照片與記號　{j.marks.length} 處</summary>
              <Condition j={j} />
            </details>
          </div>
          {j.billed ? (
            <Receipt j={j} />
          ) : (
            <p>{j.received ? '目前已授權：' + cash(cost(j)) : '尚未確認接車。'}</p>
          )}
          {!!j.log.length && (
            <section className="la-log">
              <h2>處理歷程</h2>
              {j.log.map((v, i) => (
                <div key={i}>
                  <span>{String(i + 1).padStart(2, '0')}</span>
                  {v}
                </div>
              ))}
            </section>
          )}
        </section>
        <aside>
          <h2>這台車的工單</h2>
          {all.map((row) => (
            <button
              className="la-history-link"
              aria-pressed={row.id === j.id}
              key={row.id}
              onClick={() => go('history', row.id)}
            >
              <span>
                {serial(row.id)}　{current(row)}
              </span>
              <ChevronRight size={16} />
            </button>
          ))}
          <div className="la-prior">
            <b>前次保養</b>
            <p>{car.prior}</p>
            <p>
              {car.last.toLocaleString('en-US')} km　已付 {cash(car.paid)}
            </p>
          </div>
          {j.billed && (
            <button className="la-light" onClick={() => download(j)}>
              <Download size={16} />
              下載明細
            </button>
          )}
          {!j.delivered && (
            <button
              className="la-action"
              onClick={() =>
                go(!j.received ? 'intake' : j.billed ? 'bill' : !j.lines.length ? 'estimate' : 'work')
              }
            >
              回目前工單
              <ArrowRight size={17} />
            </button>
          )}
          {j.delivered && all[0].id === j.id && (
            <button
              className="la-action"
              onClick={() => apply({ type: 'return', job: j.id }) && go('intake', s.jobs.length + 1)}
            >
              新增回廠紀錄
            </button>
          )}
        </aside>
      </div>
    </>
  )
}
