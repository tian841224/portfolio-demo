import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useLocation, useSearchParams } from 'react-router'
import { ArrowRightLeft, BookText, CalendarClock, History, RotateCcw, X } from 'lucide-react'
import { change, open, transfers, type Command } from './accounts'
import { Bank, draftKey } from './Bank'
import { Claims } from './Claims'
import { Follow, Journal } from './Follow'
import type { Page, Props } from './shared'
import './books.css'

const pages = {
  bank: { text: '銀行對帳', glyph: ArrowRightLeft, View: Bank },
  claims: { text: '請款明細', glyph: BookText, View: Claims },
  follow: { text: '逾期追蹤', glyph: CalendarClock, View: Follow },
  journal: { text: '作業日誌', glyph: History, View: Journal },
}
export const storage = 'studio.books.v1'
type Modal = { title: string; body: ReactNode; command: Command | 'reset' }
function Confirmation({
  panel,
  close,
  commit,
}: {
  panel: Modal
  close: () => void
  commit: () => void
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const el = ref.current!
    if (el.showModal) el.showModal()
    else el.open = true
    el.scrollTop = 0
    el.querySelector('h2')?.focus({ preventScroll: true })
    return () => el.close?.()
  }, [])
  return (
    <dialog
      className="kb-modal"
      aria-label={panel.title}
      ref={ref}
      onCancel={close}
      onClick={(e) => {
        if (e.target === e.currentTarget) close()
      }}
    >
      <section>
        <h2 tabIndex={-1}>{panel.title}</h2>
        {panel.body}
        <div className="kb-actions">
          <button className="kb-link" onClick={close}>
            返回
          </button>
          <button className="kb-solid" onClick={commit}>
            {panel.command === 'reset' ? '確認重設' : '確認登記'}
          </button>
        </div>
      </section>
    </dialog>
  )
}
function read() {
  try {
    return sessionStorage.getItem(storage) ?? '[]'
  } catch {
    return null
  }
}
function init() {
  const revision = read()
  try {
    const log: Command[] = JSON.parse(revision ?? '[]')
    return { s: log.reduce((s, c) => change(s, c), open()), log, revision, notice: '' }
  } catch {
    return { s: open(), log: [] as Command[], revision, notice: '紀錄無法讀取，已還原初始帳簿。' }
  }
}
export default function Books() {
  const [params, setParams] = useSearchParams()
  const location = useLocation()
  const [data, save] = useState(init)
  const [panel, toggle] = useState<Modal>()
  const [notice, say] = useState(data.notice)
  const [problem, warn] = useState(!!data.notice)
  const view = (Object.keys(pages) as Page[]).find((v) => v === params.get('view')) ?? 'bank'
  const refId = params.get('ref') ?? ''
  const tab = params.get('tab') ?? ''
  function close() {
    toggle(undefined)
  }
  useEffect(() => {
    const restore = () => {
      close()
      say('')
    }
    window.addEventListener('popstate', restore)
    return () => window.removeEventListener('popstate', restore)
  }, [])
  function go(v: Page, id?: string, tab?: string, replace = false) {
    close()
    say('')
    setParams(
      { view: v, ...(id ? { ref: id } : {}), ...(tab ? { tab } : {}) },
      { state: location.state, replace },
    )
    document.documentElement.scrollTop = 0
  }
  function commit() {
    if (!panel) return
    const c = panel.command
    try {
      if (read() !== data.revision) {
        save(init())
        throw new Error('帳務資料已更新，請核對最新餘額再操作。')
      }
      const s = c === 'reset' ? open() : change(data.s, c)
      const log = c === 'reset' ? [] : [...data.log, c]
      const raw = JSON.stringify(log)
      let revision = data.revision,
        error = ''
      try {
        sessionStorage.setItem(storage, raw)
        revision = raw
        for (const t of transfers) sessionStorage.removeItem(draftKey + t.id)
      } catch {
        error = '　瀏覽器無法保存紀錄，重新整理後會遺失。'
      }
      save({ s, log, revision, notice: '' })
      const j = s.journal.at(-1)!
      if (c === 'reset') go('bank', undefined, undefined, true)
      else go(j.view, j.ref, j.view === 'bank' ? 'all' : '', c.op === 'issue' || refId === j.ref)
      warn(false)
      say((c === 'reset' ? '已重設示範帳簿' : j.id + '　' + j.kind + '已完成。') + error)
    } catch (e) {
      close()
      warn(true)
      say(e instanceof Error ? e.message : '尚未入帳，請再核對。')
      document.documentElement.scrollTop = 0
    }
  }
  const { View } = pages[view]
  const props: Props = {
    s: data.s,
    go,
    refId,
    tab,
    confirm: (title, body, command) => toggle({ title, body, command }),
  }
  return (
    <div className="kb">
      <aside className="kb-rail">
        <div className="kb-word">
          <svg
            viewBox="0 0 46 46"
            aria-hidden="true"
            width="43"
            height="43"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
          >
            <path d="M3 3H43V43H3ZM13 20V10H20M9 25H20M15 25V36M27 10V36L37 29M27 17H37M27 23H35M8 15H19M20 30L25 35M20 31V10" />
          </svg>
          <b>
            核帳所<small>ACCOUNTS</small>
          </b>
        </div>
        <nav aria-label="會計工作區">
          {(Object.keys(pages) as Page[]).map((v) => {
            const { glyph: Icon, text } = pages[v]
            return (
              <button key={v} aria-current={v === view ? 'page' : undefined} onClick={() => go(v)}>
                <Icon size={18} />
                {text}
              </button>
            )
          })}
        </nav>
        <div className="kb-owner">
          嶼間室內設計<small>帳務組　／　陳郁婷</small>
        </div>
      </aside>
      <div className="kb-work">
        <header className="kb-date">
          <span>2026 年 11 月 25 日　週三</span>
          <span>工作室帳簿　·　示範資料</span>
          <button
            onClick={() =>
              toggle({
                title: '重設示範帳簿',
                body: <p>清除本分頁所有新增請款、配對、折讓、追蹤和草稿。原始示範流水會保留。</p>,
                command: 'reset',
              })
            }
          >
            <RotateCcw size={15} />
            重設
          </button>
        </header>
        <main>
          {notice && (
            <div role={problem ? 'alert' : 'status'} className={problem ? 'kb-alert' : 'kb-success'}>
              {notice}
              <button aria-label="關閉訊息" onClick={() => say('')}>
                <X size={16} />
              </button>
            </div>
          )}
          <View {...props} key={view + refId + '-' + data.s.journal.length} />
        </main>
      </div>
      {panel && <Confirmation panel={panel} close={close} commit={commit} />}
    </div>
  )
}
