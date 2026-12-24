import { useState } from 'react'
import {
  ArrowUpRight,
  Bookmark,
  Check,
  ChevronRight,
  Download,
  FileText,
  MessageSquareText,
  Search,
} from 'lucide-react'
import {
  projects,
  topic,
  topics,
  money,
  pageOf,
  total,
  excerpt,
  type Quote,
  type Project,
  type Topic,
  type Scope,
} from './quotes'
import {
  allowed,
  checks,
  progress,
  report,
  markId,
  pending,
  type Work,
  type Change,
  type Navigate,
  type Status,
} from './workspace'

export type Workspace = { project: Project; work: Work; change: Change; go: Navigate }
export function statusText(status?: Status) {
  return !status ? '待核對' : pending(status) ? '存疑・' + status : status
}
export function Reference({
  q,
  k,
  current,
  click,
  status,
}: {
  q: Quote
  k: Topic
  current?: boolean
  click: () => void
  status?: Status
}) {
  const label = q.id + ' · 第 ' + pageOf(k) + ' 頁'
  return (
    <button
      className="fl-cite"
      aria-pressed={current}
      aria-label={label + '，查看' + q.name + topic[k] + '，' + statusText(status)}
      onClick={click}
    >
      <Bookmark size={13} fill={current ? 'currentColor' : 'none'} />
      {label}
      <ArrowUpRight size={13} />
    </button>
  )
}
export function Library({ project, work, change, go }: Workspace) {
  const [query, search] = useState('')
  const p = projects[project]
  const visible = p.docs.filter((q) =>
    [q.name, q.code, q.en].join(' ').toLowerCase().includes(query.trim().toLowerCase()),
  )
  const docs = allowed(project, work.scope)
  const choose = (q: Quote) => {
    const next = docs.includes(q) ? p.docs.filter((target) => target !== q) : p.docs
    change({ scope: next.length === 2 ? 'all' : (next[0].id as Scope) })
  }
  return (
    <section className="fl-register">
      <header>
        <div>
          <small>
            {p.client}　/　{p.subject}
          </small>
          <h2>{p.name}文件庫</h2>
        </div>
        <label>
          <Search size={17} />
          <input
            aria-label="搜尋文件"
            placeholder="廠商或報價編號"
            value={query}
            onChange={(e) => search(e.target.value)}
          />
        </label>
      </header>
      <div className="fl-files">
        <div className="fl-file-head">
          <span>採用</span>
          <span>文件名稱與編號</span>
          <span>報價日</span>
          <span>有效期限</span>
          <span>核對進度</span>
          <span>預覽</span>
        </div>
        {visible.map((q) => {
          const { checked, flagged } = progress(work, q)
          const chosen = docs.includes(q)
          return (
            <div key={q.code}>
              <input
                type="checkbox"
                aria-label={'採用' + q.name}
                checked={chosen}
                disabled={chosen && docs.length === 1}
                onChange={() => choose(q)}
              />
              <div>
                <h3>{q.name}報價單</h3>
                <small>{q.code}　2 頁</small>
              </div>
              <span>
                <small>報價日</small>
                {q.date}
              </span>
              <span>
                <small>有效至</small>
                {q.until}
              </span>
              <span>
                {checked} / 8 已核對<small>{flagged} 項存疑</small>
              </span>
              <button onClick={() => go('reader', q, 1)}>
                <FileText size={16} />
                閱讀
                <ChevronRight size={15} />
              </button>
            </div>
          )
        })}
        {!visible.length && (
          <p>
            沒有符合的文件。<button onClick={() => search('')}>清除搜尋</button>
          </p>
        )}
      </div>
      <div className="fl-file-actions">
        <span>
          已選用 {docs.length} 份報價<small>至少選用一份。更改來源後，可依新範圍重問。</small>
        </span>
        <button onClick={() => go('compare', docs[0], 1)}>
          比較報價
          <ChevronRight size={16} />
        </button>
        <button className="fl-solid" onClick={() => go('questions', docs[0], 1)}>
          <MessageSquareText size={17} />
          就所選文件提問
        </button>
      </div>
    </section>
  )
}
export function Comparison({ project, work, change, go }: Workspace) {
  const [issues, filter] = useState(false)
  const [downloaded, saved] = useState('')
  const docs = allowed(project, work.scope)
  const rows = topics.filter((k) => !issues || docs.some((q) => pending(work.marks[markId(q, k)])))
  const todo = docs.reduce((sum, q) => sum + progress(work, q).flagged, 0)
  const review = docs.reduce((sum, q) => sum + progress(work, q).checked, 0)
  const csv = report(project, work)
  function download() {
    const file = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
    const link = document.createElement('a')
    link.download = projects[project].name + '-報價核對.csv'
    link.href = file
    link.click()
    window.setTimeout(() => URL.revokeObjectURL(file), 1000)
    saved(csv)
  }
  return (
    <section className="fl-register fl-review" aria-label="比較報價">
      <header>
        <div>
          <small>
            {projects[project].name}　/　{projects[project].subject}
          </small>
          <h2>報價核對表</h2>
        </div>
        <button className="fl-solid" onClick={download}>
          {downloaded === csv ? <Check size={16} /> : <Download size={16} />}匯出 CSV
        </button>
      </header>
      {docs.length === 1 && (
        <div className="fl-single">
          僅採用{docs[0].name}，缺少另一份報價。
          <button onClick={() => change({ scope: 'all' })}>納入兩份報價</button>
        </div>
      )}
      <div className="fl-review-tools">
        <button aria-pressed={!issues} onClick={() => filter(false)}>
          所有條款
        </button>
        <button aria-pressed={issues} onClick={() => filter(true)}>
          存疑 {todo}
        </button>
        <span>
          {review} / {docs.length * topics.length} 已核對
        </span>
      </div>
      <div className="fl-matrix" data-count={docs.length}>
        <div className="fl-matrix-head">
          <span>比對項目</span>
          {docs.map((q) => (
            <b key={q.id}>
              {q.name}
              <small>{q.code}</small>
            </b>
          ))}
        </div>
        {rows.map((k) => (
          <section key={k} data-price={k === 'total'}>
            <h3>{topic[k]}</h3>
            {docs.map((q) => {
              const mark = work.marks[markId(q, k)]
              return (
                <div key={q.id}>
                  <b>{q.name}</b>
                  <p>{k === 'total' ? money(total(q)) : excerpt(q, k)}</p>
                  <div>
                    <Reference q={q} k={k} status={mark} click={() => go('reader', q, pageOf(k), k)} />
                    <small data-kind={pending(mark) ? 'warn' : mark ? 'ok' : ''}>
                      {statusText(mark)}
                    </small>
                  </div>
                </div>
              )
            })}
          </section>
        ))}
        {!rows.length && (
          <p>
            目前沒有存疑的條款。<button onClick={() => filter(false)}>顯示所有條款</button>
          </p>
        )}
      </div>
      {docs.length === 2 && (
        <fieldset>
          <legend>
            簽約前核對　{work.checked.length} / {checks.length}
          </legend>
          {checks.map((item) => (
            <label key={item}>
              <input
                type="checkbox"
                checked={work.checked.includes(item)}
                onChange={(e) =>
                  change({
                    checked: e.target.checked
                      ? [...work.checked, item]
                      : work.checked.filter((c) => c !== item),
                  })
                }
              />
              {item}
            </label>
          ))}
        </fieldset>
      )}
    </section>
  )
}
