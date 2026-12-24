import { useState, useEffect, useRef } from 'react'
import { useSearchParams, useLocation } from 'react-router'
import { ArrowUpRight, ArrowRight, NotebookPen, Waves } from 'lucide-react'
import coast from './coast.webp'
import TideChart from './TideChart'
import { RecordForm, EntryPage, Log } from './Notebook'
import { Index, Story } from './Reader'
import { bands, specimens, tide } from './guide'
import {
  sites,
  validId,
  newDraft,
  details,
  storeEntry,
  removeEntry,
  load,
  storageKey,
  type Journal,
  type Draft,
  type Entry,
} from './observations'
import './tideland.css'

function Seal() {
  return (
    <svg
      className="tl-seal"
      viewBox="0 0 64 64"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      aria-hidden="true"
    >
      <circle cx="32" cy="32" r="29" />
      <path d="M3 33Q14 40 31 30T61 31 M5 40Q14 46 32 36T60 38 M9 48Q17 51 33 42T58 44 M16 56Q21 57 34 48T54 51 M25 60Q29 60 36 54T49 55" />
      <path d="M9 27Q17 31 28 25M16 22Q21 23 25 20M36 22a9 9 0 1 1 16 1" />
    </svg>
  )
}

type Page = 'shore' | 'guide' | 'story' | 'shelf' | 'form' | 'log' | 'note'
const names = {
  shore: '岩岸',
  guide: '生物圖鑑',
  shelf: '閱讀收藏',
  log: '觀察簿',
  form: '返回草稿',
  note: '回到紀錄',
  story: '圖鑑',
}
type CoverProps = {
  j: Journal
  update: (patch: Partial<Journal>) => void
  open: (index: number) => void
  start: () => void
  guide: () => void
}
function Cover({ j, update, open, start, guide }: CoverProps) {
  const { hour, place } = j
  const { exposed } = tide(hour)
  return (
    <>
      <section className="tl-panorama" aria-label="岩岸分帶導覽">
        <img src={coast} alt="東北角岩岸示意，浪花拍在平坦的海蝕平台，近岸有砂岩和潮池" />
        <div className="tl-cover">
          <div>東北角岩岸誌　／　01</div>
          <h1>退潮以後</h1>
          <p>
            沿著潮水留下的痕跡，
            <br />
            找找六種藏在岩石間的生命。
          </p>
          <button onClick={guide}>
            翻閱圖鑑
            <ArrowUpRight size={16} />
          </button>
        </div>
        <div className="tl-points" role="group" aria-label="選擇潮間帶">
          <svg viewBox="0 0 1000 400" preserveAspectRatio="none" aria-hidden="true">
            <path
              d="M315 336 Q412 301 513 251 T705 169"
              fill="none"
              stroke="white"
              strokeWidth={1.2}
              strokeDasharray="5 7"
            />
          </svg>
          {bands.map((band, i) => (
            <button
              key={i}
              aria-pressed={place === i}
              data-wet={i >= exposed}
              onClick={() => update({ place: i })}
            >
              <i aria-hidden="true" /> <span>{band.name}</span>
            </button>
          ))}
        </div>
      </section>
      <div className="tl-desk">
        <div>
          <TideChart
            hour={hour}
            change={(hour) => update({ hour, place: Math.max(0, tide(hour).exposed - 1) })}
          />
          <p>模擬潮位與分帶僅供教學，不能作為下海或通行依據。</p>
        </div>
        <div key={place} className="tl-station">
          <div className="tl-line">
            <span className="tl-caption">
              站位 0{place + 1}　／　{bands[place].name}
            </span>
            <small>
              <Waves size={18} />
              {exposed > place ? '岩面露出' : '海水覆蓋'}
            </small>
          </div>
          <h2>{sites[place]}</h2>
          <p>{bands[place].detail}</p>
          <div className="tl-find">
            {specimens.map((s, i) =>
              s.band !== place ? null : (
                <button key={s.name} onClick={() => open(i)}>
                  <img src={s.photo} alt="" />
                  <span>
                    {s.name}
                    <i>{s.latin}</i>
                  </span>
                  <ArrowUpRight size={17} />
                </button>
              ),
            )}
          </div>
          <button className="tl-start" onClick={start}>
            <NotebookPen size={17} />
            記下這個站位
            <ArrowRight size={16} />
          </button>
        </div>
      </div>
    </>
  )
}
function Resume({ resume, replace, close }: { resume: () => void; replace: () => void; close: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const box = ref.current
    if (box?.showModal) box.showModal()
    else box?.setAttribute('open', '')
  }, [])
  return (
    <dialog className="tl-resume" aria-labelledby="tl-resume-title" ref={ref} onClose={close}>
      <h2 id="tl-resume-title">還有一份草稿</h2>
      <p>開始另一筆會捨棄先前未儲存的草稿。</p>
      <div>
        <button onClick={close}>返回</button>
        <button onClick={replace}>捨棄並開始</button>
        <button className="tl-primary" onClick={resume}>
          繼續草稿
        </button>
      </div>
    </dialog>
  )
}
export default function Tideland() {
  const [j, set] = useState(load)
  const [params, nav] = useSearchParams()
  const location = useLocation()
  const [local, localOnly] = useState(false)
  const [pending, request] = useState<Draft>()
  const view = params.get('view') as Page
  const index = Number(params.get('species')) - 1
  const note = j.entries.find((e) => e.id === Number(params.get('id')))
  const from = params.get('from') as Page
  const origin: Page =
    from === 'form' && j.draft
      ? 'form'
      : from === 'note' && note
        ? 'note'
        : from === 'shelf'
          ? 'shelf'
          : from === 'shore'
            ? 'shore'
            : 'guide'
  const page: Page = !Object.hasOwn(names, view)
    ? 'shore'
    : view === 'story' && !validId(index)
      ? 'guide'
      : (view === 'note' && !note) || (view === 'form' && !j.draft)
        ? 'log'
        : view
  useEffect(() => {
    try {
      sessionStorage.setItem(storageKey, JSON.stringify(j))
      localOnly(false)
    } catch {
      localOnly(true)
    }
  }, [j])
  useEffect(() => {
    request(undefined)
    if (window.scrollY > 0) window.scrollTo({ top: 0, behavior: 'instant' })
  }, [location.key])
  const patch = (data: Partial<Journal>) => set({ ...j, ...data })
  function go(view: Page, others: Record<string, string> = {}) {
    nav(view === 'shore' ? {} : { view, ...others }, { state: location.state })
  }
  function read(i: number) {
    const source = page === 'story' ? origin : page
    const query: Record<string, string> = { species: String(i + 1), from: source }
    if (source === 'note' && note) query.id = String(note.id)
    go('story', query)
  }
  const resume = () => go('form')
  const log = () => go('log')
  const detail = (e: Entry) => go('note', { id: String(e.id) })
  function begin(draft: Draft) {
    if (j.draft) {
      if (draft.id !== 0 && draft.id === j.draft.id) {
        resume()
        return
      }
      request(draft)
      return
    }
    patch({ draft })
    resume()
  }
  function save() {
    const next = storeEntry(j)
    if (next === j) return
    set(next)
    go('note', { id: String(j.draft?.id || next.serial) })
  }
  const active = page === 'story' ? origin : page
  return (
    <div className="tl">
      <header>
        <button className="tl-name" aria-label="潮間 TIDELAND 首頁" onClick={() => go('shore')}>
          <Seal />
          潮間<span>TIDELAND</span>
        </button>
        <nav aria-label="自然誌導覽">
          {(['shore', 'guide', 'shelf', 'log'] as const).map((v) => (
            <button
              key={v}
              aria-current={
                active === v || (v === 'log' && (active === 'form' || active === 'note')) ? 'page' : undefined
              }
              onClick={() => go(v)}
            >
              {v === 'log' && <NotebookPen size={17} />}
              {names[v]}
              {v === 'log' && <span>{j.entries.length}</span>}
            </button>
          ))}
        </nav>
      </header>
      {local && <p role="alert">此分頁無法儲存，重新整理後會清除筆記與收藏。</p>}
      <main>
        {page === 'shore' && (
          <Cover
            j={j}
            update={patch}
            open={read}
            start={() => begin(newDraft(j))}
            guide={() => go('guide')}
          />
        )}
        {(page === 'guide' || page === 'shelf') && (
          <Index j={j} shelf={page === 'shelf'} update={patch} open={read} />
        )}
        {page === 'story' && (
          <Story
            key={index}
            j={j}
            index={index}
            origin={names[origin]}
            back={() => (origin === 'note' && note ? detail(note) : go(origin))}
            flip={(by) => read((index + by + specimens.length) % specimens.length)}
            save={() =>
              patch({
                bookmarks: j.bookmarks.includes(index)
                  ? j.bookmarks.filter((i) => i !== index)
                  : [index, ...j.bookmarks],
              })
            }
            record={() => begin(newDraft(j, index))}
            apply={
              origin === 'form' && j.draft
                ? () => {
                    patch({ draft: { ...j.draft!, species: index } })
                    resume()
                  }
                : undefined
            }
          />
        )}
        {page === 'log' && (
          <Log
            j={j}
            create={() => begin(newDraft(j))}
            resume={resume}
            clear={() => set(removeEntry(j, 'all'))}
            show={detail}
          />
        )}
        {page === 'form' && j.draft && (
          <RecordForm
            draft={j.draft}
            set={(draft) => patch({ draft })}
            save={save}
            back={log}
            show={read}
            discard={() => {
              patch({ draft: null })
              log()
            }}
          />
        )}
        {page === 'note' && note && (
          <EntryPage
            key={note.id}
            entry={note}
            back={log}
            show={read}
            edit={() => begin({ ...details(note), id: note.id })}
            beach={() => {
              patch({ hour: note.hour, place: note.place })
              go('shore')
            }}
            remove={() => {
              set(removeEntry(j, note.id))
              log()
            }}
          />
        )}
      </main>
      <footer>
        <Seal />
        <div>
          <h2>留在岸上，也能觀察海。</h2>
          <p>行前查詢官方潮汐與海象，留意長浪。別翻動石塊、踩踏藻床或帶走生物。</p>
          <small>潮間 TIDELAND　／　生成影像與潮位僅供教學，不能用於野外鑑定或出海判斷。</small>
        </div>
      </footer>
      {pending && (
        <Resume
          resume={resume}
          close={() => request(undefined)}
          replace={() => {
            patch({ draft: pending })
            resume()
          }}
        />
      )}
    </div>
  )
}
