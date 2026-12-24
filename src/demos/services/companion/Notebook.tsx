import { useState } from 'react'
import { ArrowLeft, ArrowRight, BookOpen, Check, ChevronRight, Heart, House } from 'lucide-react'
import { amount, careOf, monthly } from './care'
import {
  atVisit,
  beginTrial,
  dayLabel,
  duration,
  encounters,
  finish,
  highlights,
  interview,
  meals,
  moods,
  needsHelp,
  petOf,
  prepared,
  recorded,
  span,
  stages,
  stopReasons,
  tasks,
  toggleTask,
  writeDay,
  type Application,
  type Family,
  type Outcome,
  type RecordDay,
} from './family'
import { imageOf, slot } from './friends'
import { Choices, Page } from './Visit'

interface Props {
  family: Family
  save: (family: Family) => void
  exit: () => void
  visit: () => void
  open: (id?: number) => void
  show: (id: string) => void
  id?: number
  day?: number
  edit: (day?: number) => void
}
type Decision = '暫停申請' | '交回中途' | '完成認養'

function Stamp({ outcome }: { outcome: Outcome }) {
  return (
    <span className="cp-stamp" data-adopted={outcome === '完成認養'}>
      <Heart size={14} fill="currentColor" />
      {outcome}
    </span>
  )
}

function DecisionDialog({
  outcome,
  a,
  done,
  close,
}: {
  outcome: Decision
  a: Application
  done: (reason?: number) => void
  close: () => void
}) {
  const pet = petOf(a.pet)!
  const [reason, pick] = useState(-1)
  const [confirmed, check] = useState(false)
  const keep = outcome === '完成認養'
  const trial = outcome === '交回中途'
  const action = keep ? '確認模擬認養' : trial ? '確認交回中途' : '確認暫停申請'
  return (
    <Page
      title={keep ? '讓' + pet.name + '成為家人' : trial ? '和志工交接' + pet.name + '的照顧' : '先暫停這次申請'}
      close={close}
    >
      <div className="cp-meeting">
        <img src={imageOf(pet.id)} alt="" />
        <div>
          <b>
            {pet.name} · {a.journal.length ? '已記錄 ' + a.journal.length + ' 天' : a.stage}
          </b>
          <p>見面日期 {slot(atVisit(a))}</p>
        </div>
      </div>
      <p>
        {keep
          ? '確認後會結束試養，這次展示中不再接受' + pet.name + '的其他預約。志工會在一週後關心牠的適應情況。'
          : trial
            ? '照顧有困難時，可以和志工約好時間，親自帶' + pet.name + '回到中途之家。已經寫好的日記會留給下一位照顧者。'
            : '這份申請會留在紀錄裡。如果未來作息更適合，可以再預約見面。'}
      </p>
      {!keep && (
        <div className="cp-reasons">
          <Choices name="哪一點最需要協助？" choices={stopReasons} value={reason} choose={pick} />
        </div>
      )}
      {(keep || trial) && (
        <label className="cp-check">
          <input type="checkbox" checked={confirmed} onChange={(e) => check(e.target.checked)} />
          {keep ? '已和志工核對照護事項，確認認養意願' : '已約好交接時間，也和志工核對日記及用品'}
        </label>
      )}
      <button
        className="cp-primary"
        disabled={(!keep && reason < 0) || ((keep || trial) && !confirmed)}
        onClick={() => done(keep ? undefined : reason)}
      >
        {action}
        <Check size={17} />
      </button>
      <button className="cp-text" onClick={close}>
        先保留目前進度
      </button>
      <small>示範流程，不代表實際簽約或交接。</small>
    </Page>
  )
}

type DiaryProps = { entry?: RecordDay; save: (v: RecordDay) => void; day: number; back: () => void }
function DiaryEntry({ entry, save, day, back }: DiaryProps) {
  const [meal, eat] = useState(entry?.meal ?? -1)
  const [mood, feel] = useState(entry?.mood ?? -1)
  const [note, mark] = useState(entry?.note ?? -1)
  const [supported, agree] = useState(entry?.supported ?? false)
  const now = { meal, mood, note, supported }
  const ask = needsHelp(now)
  const change = (fn: (i: number) => void) => (v: number) => {
    fn(v)
    agree(false)
  }
  return (
    <section className="cp-observe">
      <Choices name="吃飯的狀況" choices={meals} value={meal} choose={change(eat)} />
      <Choices name="在家的心情" choices={moods} value={mood} choose={change(feel)} />
      <Choices name="記下今天的一件事" choices={highlights} value={note} choose={change(mark)} />
      {ask && (
        <div className="cp-help">
          <p role="status">今天需要多一點協助。請和志工聯絡，若有健康疑慮，請盡早聯繫獸醫師。</p>
          <label className="cp-check">
            <input type="checkbox" checked={supported} onChange={(e) => agree(e.target.checked)} />
            模擬已聯繫志工，交代今天的狀況
          </label>
        </div>
      )}
      <div className="cp-row-end">
        <button className="cp-primary" disabled={!recorded(now)} onClick={() => save(now)}>
          {entry ? '更新' : '儲存'}第 {day + 1} 天日記
          <Check size={18} />
        </button>
        {entry && (
          <button className="cp-text" onClick={back}>
            取消編輯
          </button>
        )}
      </div>
    </section>
  )
}

function Snapshot({ a, edit }: { a: Application; edit?: (day: number) => void }) {
  if (!a.journal.length) return null
  return (
    <section className="cp-diary-list">
      <h3>{a.journal.length} 天的生活日記</h3>
      {a.journal.map((item, i) => (
        <div key={i}>
          <time>{dayLabel(a, i)}</time>
          <div>
            <b>{highlights[item.note]}</b>
            <p>
              {meals[item.meal]} · {moods[item.mood]}
              {item.supported ? ' · 已聯繫志工' : ''}
            </p>
          </div>
          {edit && (
            <button onClick={() => edit(i)}>
              編輯<span className="sr-only">第 {i + 1} 天</span>
            </button>
          )}
        </div>
      ))}
    </section>
  )
}

function Trial({
  a,
  day,
  edit,
  save,
  decide,
}: {
  a: Application
  day?: number
  edit: Props['edit']
  save: (i: number, v: RecordDay) => void
  decide: (o: Decision) => void
}) {
  const pet = petOf(a.pet)!
  const count = a.journal.length
  const active = day !== undefined && day >= 0 && day < count ? day : count
  const end = active === duration
  return (
    <>
      <h2 id="cp-entry" tabIndex={-1}>
        {end ? '一起過了一個星期' : pet.name + '的第 ' + (active + 1) + ' 天'}
      </h2>
      <p aria-live="polite">
        {end
          ? '七篇日記都寫好了。請和志工一起回顧這一週，再決定下一步。'
          : span(a) + ' 試養 · 已完成 ' + count + ' / 7 天'}
      </p>
      <div className="cp-week" role="group" aria-label="試養日期">
        {Array.from({ length: duration }, (_, i) => (
          <button
            key={i}
            disabled={i > count}
            aria-pressed={active === i}
            onClick={() => edit(i === count ? undefined : i)}
          >
            <span>{dayLabel(a, i)}</span>
            {i < count ? (
              <>
                <Check size={18} />
                <span className="sr-only">已記錄</span>
              </>
            ) : (
              <b>{i + 1}</b>
            )}
          </button>
        ))}
      </div>
      {end ? (
        <div className="cp-row-end">
          <button className="cp-primary" onClick={() => decide('完成認養')}>
            確認認養意願
            <Heart size={18} />
          </button>
        </div>
      ) : (
        <DiaryEntry
          key={a.id + '-' + active}
          day={active}
          entry={a.journal[active]}
          back={() => edit()}
          save={(v) => save(active, v)}
        />
      )}
      <button className="cp-help-link" onClick={() => decide('交回中途')}>
        需要協助，安排交回中途
      </button>
      {end ? (
        <Snapshot a={a} edit={edit} />
      ) : (
        count > 0 && (
          <details className="cp-review">
            <summary>回顧已寫好的日記</summary>
            <Snapshot a={a} />
          </details>
        )
      )}
    </>
  )
}

export function Notebook({ family, save, exit, visit, open, show, id, day, edit }: Props) {
  const [decision, decide] = useState<Decision>()
  const [encounter, choose] = useState(-1)
  const archive = family.history.find((h) => h.id === id)
  const a = archive ?? family.current
  const pet = a ? petOf(a.pet)! : null
  function complete(reason?: number) {
    if (!decision || !a) return
    const next = finish(family, a.id, decision, reason)
    if (next === family) return
    save(next)
    open(a.id)
    decide(undefined)
  }
  const latest = family.current ?? family.history[0]
  const overview = (
    <div className="cp-archive">
      <h2 id="cp-records" tabIndex={-1}>
        我的紀錄
      </h2>
      {family.current && (
        <button aria-pressed={!archive} onClick={() => open()}>
          <span>
            {petOf(family.current.pet)!.name} · {family.current.stage}
          </span>
          <span>
            進行中
            <ChevronRight size={15} />
          </span>
        </button>
      )}
      {family.history.map((v) => (
        <button key={v.id} aria-pressed={archive === v} onClick={() => open(v.id)}>
          <span>
            {petOf(v.pet)!.name} · {slot(atVisit(v))}
          </span>
          <span>
            {v.outcome}
            <ChevronRight size={15} />
          </span>
        </button>
      ))}
    </div>
  )
  if (!a || !pet)
    return (
      <section className="cp-empty">
        <BookOpen size={55} />
        <h2>還沒有相處紀錄</h2>
        <p>從相簿挑一位想認識的夥伴，預約見面後，就能在這裡接著寫下你們的故事。</p>
        <button className="cp-primary" onClick={exit}>
          認識夥伴
          <ArrowRight size={18} />
        </button>
      </section>
    )

  return (
    <section className="cp-book">
      <div className="cp-book-bar">
        <button className="cp-back" onClick={exit}>
          <ArrowLeft size={17} />
          回到相簿
        </button>
        {latest && archive && latest !== archive && (
          <button className="cp-back" onClick={() => open()}>
            回到最新進度
            <ArrowRight size={17} />
          </button>
        )}
      </div>
      <div className="cp-book-grid">
        <aside>
          <div className="cp-friend">
            <button onClick={() => show(pet.id)}>
              <img src={imageOf(pet.id, true)} alt={pet.image[1]} />
              <span>
                <b>{pet.name}</b>看介紹
                <ChevronRight size={16} />
              </span>
            </button>
            <div>
              <span>
                {pet.age} · {pet.weight} kg
              </span>
              <p>{careOf(pet).approach}</p>
            </div>
          </div>
        </aside>
        <article className="cp-book-paper">
          <div className="cp-book-top">
            <span>
              <BookOpen size={17} />和{pet.name}的相處手帳
            </span>
            <small>第 {a.id} 份紀錄</small>
          </div>
          {!archive && (
            <ol className="cp-milestones">
              {stages.map((stage, i) => (
                <li
                  key={stage}
                  aria-current={a.stage === stage ? 'step' : undefined}
                  data-done={stages.indexOf(a.stage) > i}
                >
                  <i>{stages.indexOf(a.stage) > i ? <Check size={14} /> : i + 1}</i>
                  {stage}
                </li>
              ))}
            </ol>
          )}
          {archive ? (
            <section className="cp-history">
              <Stamp outcome={archive.outcome} />
              <h2>{pet.name}的相處紀錄</h2>
              <p>
                原約 {slot(atVisit(a))} · {a.count} 人
              </p>
              {a.encounter !== undefined && <p>初次見面　{encounters[a.encounter]}</p>}
              {a.stage === '七天試養' && <p>試養安排　{span(a)}</p>}
              {archive.reason !== undefined && <p>與志工討論　{stopReasons[archive.reason]}</p>}
              {archive.outcome === '完成認養' && (
                <p>
                  已完成模擬認養。志工預計在 {dayLabel(a, 13)} 關心{pet.name}的近況。
                </p>
              )}
              {archive.outcome === '交回中途' && <p>志工已接手{pet.name}的照顧。謝謝你分享在家的觀察。</p>}
              {a.checks.length > 0 && (
                <details className="cp-review">
                  <summary>已完成的準備</summary>
                  {tasks(a).map((text, i) => a.checks.includes(i) && <p key={i}>✓ {text}</p>)}
                </details>
              )}
              <Snapshot a={a} />
              <button className="cp-help-link" onClick={exit}>
                再認識其他夥伴
              </button>
            </section>
          ) : a.stage === '見面預約' ? (
            <>
              <h2>和{pet.name}約好了</h2>
              <p>
                {slot(atVisit(a))} · {a.count} 人 · 台北適居中途之家
              </p>
              <p>先讓志工帶你和牠熟悉彼此的氣味。這次見面約 30 分鐘，請讓家中其他動物留在家中。</p>
              <div className="cp-row-end">
                <button className="cp-primary" onClick={visit}>
                  查看預約與報到
                  <ArrowRight size={18} />
                </button>
              </div>
            </>
          ) : a.stage === '初次相處' ? (
            <>
              <h2>初次見面，{pet.name}</h2>
              <p>{slot(atVisit(a))} · 已到場</p>
              <blockquote>{careOf(pet).observation}</blockquote>
              <Choices name="你們相處得如何？" choices={encounters} value={encounter} choose={choose} />
              <div className="cp-row-end">
                <button
                  className="cp-primary"
                  disabled={encounter < 0}
                  onClick={() => save(interview(family, a.id, encounter))}
                >
                  和志工討論試養
                  <ArrowRight size={18} />
                </button>
              </div>
              <button className="cp-help-link" onClick={() => decide('暫停申請')}>
                暫停這次申請
              </button>
            </>
          ) : a.stage === '回家準備' ? (
            <>
              <h2>為{pet.name}留個位置</h2>
              <p>初次相處 · {encounters[a.encounter!]}</p>
              {a.encounter === 1 && <p>暫時不用急著靠近，先替牠留一個不受打擾的休息空間。</p>}
              {a.encounter === 2 && <p>志工的提醒　{careOf(pet).approach}</p>}
              <p>
                {careOf(pet).equipment}，約 {amount(careOf(pet).gear)}。平時每月約 {amount(monthly(pet))}。
              </p>
              <div className="cp-prep" role="group" aria-label={pet.name + '的準備事項'}>
                {tasks(a).map((t, i) => (
                  <label className="cp-check" key={t}>
                    <input
                      type="checkbox"
                      checked={a.checks.includes(i)}
                      onChange={() => save(toggleTask(family, a.id, i))}
                    />
                    {t}
                  </label>
                ))}
              </div>
              <p aria-live="polite">
                已準備 {a.checks.length} / {tasks(a).length} 項 · 試養 {span(a)}
              </p>
              <div className="cp-row-end">
                <button className="cp-primary" disabled={!prepared(a)} onClick={() => save(beginTrial(family, a.id))}>
                  模擬接回{pet.name}試養
                  <House size={18} />
                </button>
              </div>
              <button className="cp-help-link" onClick={() => decide('暫停申請')}>
                暫停這次申請
              </button>
            </>
          ) : (
            <Trial
              a={a}
              edit={edit}
              day={day}
              decide={decide}
              save={(i, v) => {
                save(writeDay(family, a.id, i, v))
                edit()
              }}
            />
          )}
        </article>
        {overview}
      </div>
      {decision && !archive && (
        <DecisionDialog a={a} outcome={decision} done={complete} close={() => decide(undefined)} />
      )}
    </section>
  )
}
