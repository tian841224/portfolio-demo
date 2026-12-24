import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useSearchParams, useLocation, useNavigationType } from 'react-router'
import {
  ArrowUp,
  ArrowUpRight,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  FileText,
  FolderOpen,
  ListChecks,
  MessageSquareText,
  Minus,
  Plus,
  RotateCcw,
  X,
} from 'lucide-react'
import { Comparison, Library, Reference, statusText, type Workspace } from './Filing'
import { Document } from './Document'
import {
  answer,
  excerpt,
  pageOf,
  prompts,
  projects,
  topic,
  topics,
  type Scope,
  type Topic,
  type Project,
} from './quotes'
import {
  allowed,
  doubts,
  initialDesk,
  markId,
  markUpdate,
  pending,
  restore,
  storageKey,
  type Desk,
  type Navigate,
  type Panel,
  type Route,
  type Status,
} from './workspace'
import './folio.css'

const tabs = [
  ['library', '文件庫', FolderOpen],
  ['questions', '文件問答', MessageSquareText],
  ['reader', '核對原文', FileText],
  ['compare', '比較報價', ListChecks],
] as const
const singlePrompts = ['含稅總價是多少？', '交期多久？', ...prompts.slice(2)]

function Mark() {
  return (
    <svg aria-hidden="true" width="25" height="28" viewBox="0 0 25 28" fill="currentColor">
      <path d="M1 4 11 8v19L1 22ZM13 8l5-2v5l6-2v13l-11 5Z" />
      <path d="m20 3 4 4-4 1.3ZM3 1l9 4 6-3v2l-6 2.5-9-4Z" opacity=".75"/>
      <path d="m15 17 2.5 2.5 4.5-6" stroke="white" strokeWidth="1.7" fill="none" />
    </svg>
  )
}

type ReaderProps = Workspace & { route: Route }
function Reader({ project, work, change, go, route }: ReaderProps) {
  const { quote, page, key, view, from } = route
  const [zoom, setZoom] = useState(100)
  const viewport = useRef<HTMLDivElement>(null)
  const current = key ? work.marks[markId(quote, key)] : undefined
  const options = topics.filter((k) => pageOf(k) === page)
  useLayoutEffect(() => {
    const pane = viewport.current!
    const target = pane.querySelector<HTMLElement>('.fl-marked')
    if (target) {
      const box = target.getBoundingClientRect(),
        reader = pane.getBoundingClientRect()
      pane.scrollTop += box.top - reader.top - (reader.height - box.height) / 2
      pane.scrollLeft += box.left - reader.left - (reader.width - box.width) / 2
    } else {
      pane.scrollTop = 0
      pane.scrollLeft = 0
    }
  }, [quote, page, key, view, zoom])
  const mark = (status?: Status) => {
    if (key) change(markUpdate(work, { quote, key }, status))
  }
  return (
    <section className="fl-reader" aria-label="報價文件">
      <div className="fl-toolbar">
        <label>
          <FileText size={16} />
          <select
            aria-label="閱讀文件來源"
            value={quote.id}
            onChange={(e) =>
              go(
                view,
                projects[project].docs.find((q) => q.id === e.target.value)!,
                1,
              )
            }
          >
            {projects[project].docs.map((q) => (
              <option key={q.id} value={q.id}>
                {q.id}　{q.name}
              </option>
            ))}
          </select>
          <ChevronDown size={15} />
        </label>
        <div>
          <button aria-label="上一頁" onClick={() => go(view, quote, page - 1)} disabled={page === 1}>
            <ChevronLeft size={17} />
          </button>
          <span>{page} / 2</span>
          <button aria-label="下一頁" onClick={() => go(view, quote, page + 1)} disabled={page === 2}>
            <ChevronRight size={17} />
          </button>
        </div>
        <div>
          <button aria-label="縮小文件" onClick={() => setZoom(zoom - 25)} disabled={zoom <= 75}>
            <Minus size={15} />
          </button>
          <button aria-label={zoom + '%，重設文件大小'} onClick={() => setZoom(100)}>
            {zoom}%
          </button>
          <button aria-label="放大文件" onClick={() => setZoom(zoom + 25)} disabled={zoom >= 200}>
            <Plus size={15} />
          </button>
        </div>
      </div>
      <div ref={viewport} className="fl-paper-space" role="region" tabIndex={0} aria-label="文件閱讀區">
        <Document quote={quote} page={page} highlight={key} zoom={zoom} />
      </div>
      <div className="fl-verify">
        <label>
          <select
            aria-label="選擇核對條款"
            value={key || ''}
            onChange={(e) => go(view, quote, page, e.target.value as Topic)}
          >
            <option value="">選擇條款</option>
            {options.map((k) => (
              <option value={k} key={k}>
                {topic[k]}
              </option>
            ))}
          </select>
          <ChevronDown size={15} />
        </label>
        {key ? (
          <>
            <label className="fl-issue" data-flagged={pending(current)}>
              <select
                aria-label="標記存疑"
                value={pending(current) ? current : ''}
                onChange={(e) => mark(e.target.value as Status)}
              >
                <option value="">{pending(current) ? '解除存疑' : '標記存疑'}</option>
                {doubts.map((d) => (
                  <option key={d}>{d}</option>
                ))}
              </select>
              <ChevronDown size={15} />
            </label>
            <button
              className="fl-solid"
              data-done={current === '已核對'}
              onClick={() => mark(current === '已核對' ? undefined : '已核對')}
            >
              <Check size={16} />
              {current === '已核對' ? '撤銷核對' : '確認核對'}
            </button>
          </>
        ) : (
          <small>點頁碼可定位原文</small>
        )}
      </div>
      {view === 'reader' && (
        <button className="fl-back" onClick={() => go(from || 'questions', quote, page, key)}>
          <ChevronLeft size={16} />
          返回{tabs.find((t) => t[0] === from)?.[1] || '文件問答'}
        </button>
      )}
    </section>
  )
}
function Index({ project, work, go, route }: ReaderProps) {
  const { quote, key } = route
  return (
    <section className="fl-index">
      <small>
        {projects[project].name}　/　{quote.code}
      </small>
      <h2>{quote.name}報價單</h2>
      {topics.map((k) => {
        const mark = work.marks[markId(quote, k)]
        return (
          <button
            key={k}
            aria-current={k === key ? 'true' : undefined}
            onClick={() => go('reader', quote, pageOf(k), k)}
          >
            <span>p.{pageOf(k)}</span>
            {topic[k]}
            <small data-kind={pending(mark) ? 'warn' : mark ? 'ok' : ''}>{statusText(mark)}</small>
          </button>
        )
      })}
      <button className="fl-open-compare" onClick={() => go('compare')}>
        比較兩家條款
        <ArrowUpRight size={16} />
      </button>
    </section>
  )
}
function Chat({ project, work, go, route, change }: ReaderProps) {
  const { quote, key, view } = route
  const { scope, messages } = work
  const docs = projects[project].docs
  const [question, setQuestion] = useState('')
  const [listOpen, setListOpen] = useState(false)
  const log = useRef<HTMLDivElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const oldCount = useRef(-1)
  function submit(text: string) {
    const query = text.trim()
    if (!query) return
    change({ messages: [...messages, { question: query, scope }] })
    setQuestion('')
    setListOpen(false)
    const cite = answer(query, scope, project).refs[0]
    if (cite) go('questions', cite.quote, pageOf(cite.key), cite.key)
    else go('questions', quote, route.page)
  }
  useLayoutEffect(() => {
    const node = log.current
    if (view !== 'questions' || oldCount.current === messages.length) return
    oldCount.current = messages.length
    if (node?.lastElementChild) node.scrollTop = (node.lastElementChild as HTMLElement).offsetTop
  }, [messages, view])
  const suggestions = scope === 'all' ? prompts : singlePrompts
  return (
    <section className="fl-chat" aria-label="文件問答">
      <div className="fl-sources">
        <label>
          <FileText size={16} />
          <select
            aria-label="提問範圍"
            value={scope}
            onChange={(e) => {
              const next = e.target.value as Scope
              setListOpen(false)
              change({ scope: next })
              go('questions', allowed(project, next)[0], 1)
            }}
          >
            <option value="all">兩份報價</option>
            {docs.map((q) => (
              <option value={q.id} key={q.id}>
                {q.name}
              </option>
            ))}
          </select>
          <ChevronDown size={14} />
        </label>
        <small>靜態文件問答　模擬回覆</small>
      </div>
      <div ref={log} className="fl-history" role="log" aria-label="問答紀錄">
        {messages.map((message, i) => {
          const { title, refs } = answer(message.question, message.scope, project)
          const stale = message.scope !== scope
          const label =
            message.scope === 'all' ? '兩份報價' : docs.find((q) => q.id === message.scope)!.name
          return (
            <article className="fl-exchange" key={i}>
              <div className="fl-prompt">{message.question}</div>
              <div className="fl-response">
                <div>
                  <Mark />
                  <b>逐頁</b>
                  <small>{label}</small>
                  <button
                    aria-label="編輯原問題"
                    title="編輯原問題"
                    onClick={() => {
                      setQuestion(message.question)
                      setListOpen(false)
                      input.current?.focus()
                    }}
                  >
                    <RotateCcw size={15} />
                  </button>
                </div>
                {stale && (
                  <div className="fl-old">
                    來源已變更，保留先前回答
                    <button onClick={() => submit(message.question)}>依目前文件重問</button>
                  </div>
                )}
                <h2>{title}</h2>
                {refs.map((cite) => {
                  const mark = work.marks[markId(cite.quote, cite.key)]
                  const active = quote === cite.quote && key === cite.key
                  return (
                    <div className="fl-source" key={cite.key + cite.quote.id}>
                      <div>
                        <h3>{cite.quote.name}</h3>
                        <Reference
                          q={cite.quote}
                          k={cite.key}
                          current={active}
                          status={mark}
                          click={() => {
                            const panel = window.matchMedia?.('(max-width: 850px)').matches
                              ? 'reader'
                              : 'questions'
                            go(panel, cite.quote, pageOf(cite.key), cite.key)
                          }}
                        />
                      </div>
                      <p>{excerpt(cite.quote, cite.key)}</p>
                      {mark && (
                        <small data-kind={pending(mark) ? 'warn' : 'ok'}>{statusText(mark)}</small>
                      )}
                    </div>
                  )
                })}
                {i === messages.length - 1 && (
                  <button className="fl-open-compare" onClick={() => go('compare')}>
                    比較全部條款 <ArrowUpRight size={15} />
                  </button>
                )}
              </div>
            </article>
          )
        })}
      </div>
      <form
        className="fl-composer"
        onSubmit={(e) => {
          e.preventDefault()
          submit(question)
        }}
        onKeyDown={(e) => {
          if (e.key === 'Escape') setListOpen(false)
        }}
      >
        <div className="fl-quick">
          <button type="button" aria-expanded={listOpen} onClick={() => setListOpen(!listOpen)}>
            常見問題 <ChevronDown size={14} />
          </button>
          {['交期', '訂金', '保固'].map((label, i) => (
            <button type="button" key={label} onClick={() => submit(suggestions[i + 1])}>
              {label}
            </button>
          ))}
        </div>
        {listOpen && (
          <div className="fl-questions">
            <header>
              常見問題
              <button type="button" aria-label="關閉常見問題" onClick={() => setListOpen(false)}>
                <X size={15} />
              </button>
            </header>
            {suggestions.map((p) => (
              <button type="button" key={p} onClick={() => submit(p)}>
                {p}
                <ArrowUpRight size={14} />
              </button>
            ))}
          </div>
        )}
        <div className="fl-write">
          <input
            ref={input}
            aria-label="輸入文件問題"
            value={question}
            maxLength={150}
            placeholder="詢問報價、時程或合約條款…"
            onChange={(e) => setQuestion(e.target.value)}
            onFocus={() => setListOpen(false)}
          />
          <button disabled={!question.trim()} aria-label="送出問題">
            <ArrowUp size={19} />
          </button>
        </div>
      </form>
    </section>
  )
}

function Confirm({ close, reset }: { close: () => void; reset: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const d = dialog.current!
    if (d.showModal) d.showModal()
    else d.open = true
    return () => d.close?.()
  }, [])
  return (
    <dialog ref={dialog} aria-label="重設展示" className="fl-reset" onCancel={close}>
      <h2>重設所有專案？</h2>
      <p>兩個採購案的問答、核對結果及簽約清單將回復為範例資料。</p>
      <div>
        <button onClick={close}>取消</button>
        <button className="fl-solid" onClick={reset}>
          確認重設
        </button>
      </div>
    </dialog>
  )
}
export default function Folio() {
  const [url, navigate] = useSearchParams()
  const action = useNavigationType()
  // Router transitions can commit after a fast second interaction. Apply the selected project,
  // document and clause as a unit immediately and retain the browser's back/forward behavior.
  const [pendingRoute, preview] = useState<URLSearchParams>()
  const params = pendingRoute || url
  const setParams = (next: Record<string, string>) => {
    preview(new URLSearchParams(next))
    navigate(next,{state:location.state})
  }
  const location = useLocation()
  useLayoutEffect(()=>{
    if(action==='POP'||url.toString()===pendingRoute?.toString())preview(undefined)
  },[location.key])
  const [saved, store] = useState(restore)
  const [dialog, confirm] = useState(false)
  const [rev, bump] = useState(0)
  const project: Project = params.get('project') === 'print' ? 'print' : 'signs'
  const work = saved.desk[project]
  const view = tabs.find((t) => t[0] === params.get('view'))?.[0] || 'questions'
  const from = tabs.find((t) => t[0] === params.get('from') && t[0] !== 'reader')?.[0] || 'questions'
  const docs = projects[project].docs
  const quote = docs.find((q) => q.id === params.get('doc')) || allowed(project, work.scope)[0]
  const key = topics.find((t) => t === params.get('topic'))
  const page = key ? pageOf(key) : params.get('page') === '2' ? 2 : 1
  const route: Route = { view, from, quote, key, page }
  function save(desk: Desk) {
    let error = ''
    try {
      sessionStorage.setItem(storageKey, JSON.stringify(desk))
    } catch {
      error = '瀏覽器無法儲存，重新整理會遺失這次變更。'
    }
    store({ desk, error })
  }
  const go: Navigate = (next, q = quote, p = page, k) => {
    setParams(
      {
        project,
        view: next,
        doc: q.id,
        page: String(p),
        ...(k ? { topic: k } : {}),
        ...(next === 'reader' ? { from: view === 'reader' ? from : view } : {}),
      },
    )
  }
  const props: ReaderProps = {
    project,
    work,
    route,
    go,
    change: (patch) => save({ ...saved.desk, [project]: { ...work, ...patch } }),
  }
  const jump = (next: Project, view: Panel) =>
    setParams({project: next, view})
  return (
    <main className="fl-app" data-panel={view}>
      <header className="fl-header">
        <h1>
          <Mark /> Folio <span>逐頁</span>
        </h1>
        <label>
          <FolderOpen size={17} />
          <select
            aria-label="切換專案"
            value={project}
            onChange={(e) => jump(e.target.value as Project, view === 'reader' ? 'questions' : view)}
          >
            {Object.entries(projects).map(([id, p]) => (
              <option key={id} value={id}>
                {p.name}
              </option>
            ))}
          </select>
          <ChevronDown size={15} />
        </label>
        <small>採購文件助手</small>
        <button onClick={() => confirm(true)} aria-label="重設展示">
          <RotateCcw size={15} />
          <span>重設</span>
        </button>
      </header>
      <nav className="fl-tabs" aria-label="工作區">
        {tabs.map(([id, label, Icon]) => (
          <button key={id} aria-pressed={id === view} onClick={() => go(id, quote, page, key)}>
            <Icon size={16} />
            {label}
          </button>
        ))}
      </nav>
      {saved.error && (
        <div className="fl-error" role="alert">
          {saved.error}
          <button onClick={() => store({ ...saved, error: '' })}>
            <X size={16} />
            關閉
          </button>
        </div>
      )}
      <div className="fl-desk" key={project + rev}>
        <Library {...props} />
        <Reader {...props} />
        <Chat {...props} />
        <Comparison {...props} />
        {view === 'reader' && <Index {...props} />}
      </div>
      {dialog && (
        <Confirm
          close={() => confirm(false)}
          reset={() => {
            confirm(false)
            save(initialDesk())
            bump(rev + 1)
            jump('signs', 'questions')
          }}
        />
      )}
    </main>
  )
}
