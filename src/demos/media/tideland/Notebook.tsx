import { useState } from 'react'
import { ArrowLeft, ArrowRight, Check, NotebookPen, Trash2 } from 'lucide-react'
import { bands, clock, specimens, tide } from './guide'
import {
  hasEvidence,
  mismatch,
  sites,
  specimenName,
  stage,
  submerged,
  times,
  traits,
  type Draft,
  type Entry,
  type Journal,
  type Observation,
} from './observations'
type Reader = { show: (i: number) => void }
function Stamp({ x }: { x: Observation }) {
  return (
    <span>
      {clock(x.hour)}　{tide(x.hour).phase}　{sites[x.place]}・{bands[x.place].name}
    </span>
  )
}
function Clues({ x, show }: { x: Observation } & Reader) {
  const habitat = specimens[x.species]?.band
  return (
    <div className="tl-clues">
      {x.species !== -1 && habitat !== x.place && (
        <p>這個站位和圖鑑常見的{bands[habitat].name}不同。生物分布可能重疊，請再觀察外型。</p>
      )}
      {submerged(x) && <p>這個時刻的岩面在模擬水位下。可從岸上記下可見的部分，請勿涉水。</p>}
      {mismatch(x) && <p>這項特徵和{specimenName(x.trait)}的線索相近，請先核對。可保留暫定名稱。</p>}
      <div>
        {[...new Set([x.species, x.trait])]
          .filter((i) => i !== -1)
          .map((i) => (
            <button key={i} onClick={() => show(i)}>
              <img src={specimens[i].photo} alt="" />
              對照{specimenName(i)}
              <ArrowRight size={16} />
            </button>
          ))}
      </div>
    </div>
  )
}
type FormProps = {
  draft: Draft
  set: (x: Draft) => void
  save: () => void
  back: () => void
  discard: () => void
} & Reader
export function RecordForm({ draft: d, set, save, back, discard, show }: FormProps) {
  const [error, flag] = useState(false)
  const [check, ask] = useState(false)
  function change(next: Partial<Draft>) {
    flag(false)
    set({ ...d, ...next })
  }
  return (
    <section className="tl-section">
      <button className="tl-back" onClick={back}>
        <ArrowLeft />
        觀察簿
      </button>
      <h1>{d.id ? '修訂觀察 #' + d.id : '新增觀察'}</h1>
      <div className="tl-record">
        <div>
          <div className="tl-fields">
            <label>
              模擬時間
              <select value={d.hour} onChange={(e) => change({ hour: +e.target.value })}>
                {times.map((n) => (
                  <option key={n} value={n}>
                    {clock(n)}　{tide(n).phase}
                  </option>
                ))}
              </select>
            </label>
            <label>
              岩岸站位
              <select value={d.place} onChange={(e) => change({ place: +e.target.value })}>
                {sites.map((s, i) => (
                  <option key={i} value={i}>
                    {s}・{bands[i].name}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <label>
            暫定名稱
            <select value={d.species} onChange={(e) => change({ species: +e.target.value })}>
              <option value={-1}>尚未命名</option>
              {specimens.map((s, i) => (
                <option key={i} value={i}>
                  {s.name}　{bands[s.band].name}
                </option>
              ))}
            </select>
          </label>
          <fieldset>
            <legend>主要特徵</legend>
            <div className="tl-evidence">
              {traits.map((t, i) => (
                <button
                  key={i}
                  aria-pressed={d.trait === i}
                  onClick={() => change({ trait: i === d.trait ? -1 : i })}
                >
                  {d.trait === i && <Check size={15} />}
                  {t}
                </button>
              ))}
            </div>
          </fieldset>
          <label>
            觀察描述
            <textarea
              maxLength={300}
              value={d.detail}
              onChange={(e) => change({ detail: e.target.value })}
              rows={3}
              placeholder="在哪裡、看到什麼動作或紋路？"
            />
          </label>
          <p>請至少選一項特徵或寫下描述。更動會保存在這個分頁的草稿。</p>
          {error && <p role="alert">還沒留下辨識依據，請補上外型或描述。</p>}
          <div className="tl-commit">
            <button className="tl-primary" onClick={() => (hasEvidence(d) ? save() : flag(true))}>
              {d.id ? '儲存修訂' : '存入觀察簿'}
              <ArrowRight />
            </button>
            <button onClick={() => ask(!check)}>捨棄草稿</button>
          </div>
          {check && (
            <div className="tl-alert">
              <p>捨棄未儲存的內容？原有紀錄會保留。</p>
              <button onClick={() => ask(false)}>繼續填寫</button>
              <button onClick={discard}>確認捨棄</button>
            </div>
          )}
        </div>
        <aside>
          <h2>核對線索</h2>
          <p>
            {specimenName(d.species)}　／　{stage(d)}
          </p>
          <Clues x={d} show={show} />
          <p>本刊六種代表生物只供練習。外型、環境與分帶都需要實際觀察佐證。</p>
        </aside>
      </div>
    </section>
  )
}
export function Log({
  j,
  create,
  show,
  resume,
  clear,
}: {
  j: Journal
  create: () => void
  show: (e: Entry) => void
  resume: () => void
  clear: () => void
}) {
  const [mode, filter] = useState('全部')
  const [check, ask] = useState(false)
  const items = j.entries.filter((x) => mode === '全部' || mode === stage(x))
  return (
    <section className="tl-section">
      <div className="tl-heading">
        <h1>觀察簿</h1>
        <button className="tl-primary" onClick={create}>
          <NotebookPen />
          新增觀察
        </button>
      </div>
      <p>
        已記下 {j.entries.length} 筆，涵蓋{' '}
        {new Set(j.entries.map((x) => x.species).filter((i) => i >= 0)).size} 種暫定名稱。這是教學用筆記。
      </p>
      {j.draft && (
        <button className="tl-draft" onClick={resume}>
          繼續上次草稿　{specimenName(j.draft.species)}
          <ArrowRight />
        </button>
      )}
      <div className="tl-tabs">
        {['全部', '待辨識', '待核對', '特徵相符'].map((t) => (
          <button key={t} aria-pressed={mode === t} onClick={() => filter(t)}>
            {t}
          </button>
        ))}
      </div>
      {items.length === 0 && <div className="tl-empty">這裡還沒有紀錄。從一處站位和一個特徵開始。</div>}
      {items.map((e) => (
        <button className="tl-record-row" key={e.id} onClick={() => show(e)}>
          <b>
            #{e.id}　{specimenName(e.species)}
          </b>
          <Stamp x={e} />
          <small>{stage(e)}</small>
          <ArrowRight />
        </button>
      ))}
      {!!j.entries.length && (
        <button className="tl-back" onClick={() => ask(true)}>
          清空紀錄
        </button>
      )}
      {check && (
        <div className="tl-alert">
          <p>要清除全部 {j.entries.length} 筆和修訂歷史嗎？閱讀收藏不受影響。</p>
          <button onClick={() => ask(false)}>保留</button>
          <button
            onClick={() => {
              clear()
              ask(false)
              filter('全部')
            }}
          >
            確認清除
          </button>
        </div>
      )}
    </section>
  )
}
function Description({ x }: { x: Observation }) {
  return (
    <div className="tl-description">
      <Stamp x={x} />
      <h2>
        {specimenName(x.species)}　<small>{stage(x)}</small>
      </h2>
      {x.trait >= 0 && <p>外觀　{traits[x.trait]}</p>}
      {x.detail && <p>{x.detail}</p>}
    </div>
  )
}
type NoteProps = {
  entry: Entry
  back: () => void
  edit: () => void
  beach: () => void
  remove: () => void
} & Reader
export function EntryPage({ entry: x, back, edit, beach, remove, show }: NoteProps) {
  const [confirm, ask] = useState(false)
  return (
    <section className="tl-section">
      <button className="tl-back" onClick={back}>
        <ArrowLeft />
        觀察簿
      </button>
      <h1>岩岸紀錄　#{x.id}</h1>
      <div className="tl-record">
        <div>
          <Description x={x} />
          <div className="tl-commit">
            <button className="tl-primary" onClick={edit}>
              修訂紀錄
              <NotebookPen />
            </button>
            <button onClick={beach}>
              回到該時刻
              <ArrowRight size={16} />
            </button>
          </div>
          {x.past.length > 0 && (
            <details>
              <summary>過去版本（{x.past.length}）</summary>
              {x.past.map((old, i) => (
                <Description key={i} x={old} />
              ))}
            </details>
          )}
          <button className="tl-back" onClick={() => ask(true)}>
            <Trash2 />
            刪除這筆
          </button>
          {confirm && (
            <div className="tl-alert">
              <p>這一筆和過去版本都會刪除。</p>
              <button onClick={() => ask(false)}>保留</button>
              <button onClick={remove}>確認刪除</button>
            </div>
          )}
        </div>
        <aside>
          <h2>對照圖鑑</h2>
          <Clues x={x} show={show} />
          {x.trait === -1 && x.species === -1 && <p>修訂時選擇主要特徵，就能對照圖鑑。</p>}
        </aside>
      </div>
    </section>
  )
}
