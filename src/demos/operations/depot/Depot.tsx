import { useEffect, useRef, useState } from 'react'
import { useLocation, useSearchParams } from 'react-router'
import { RotateCcw, X } from 'lucide-react'
import { apply, start, feedback, type Command } from './warehouse'
import { Counting, Packing, Picking, Receiving, Stock } from './Flow'
import type { Work, View } from './Scanner'
import './lane.css'

export const storage = 'lane.wms.1'
const selectionKey = 'lane.selection.1'
function savedSelection() {
  try {
    const ids = JSON.parse(sessionStorage.getItem(selectionKey) ?? 'null')
    return Array.isArray(ids) && ids.every((id) => typeof id === 'string')
      ? [...new Set<string>(ids)]
      : undefined
  } catch {
    return undefined
  }
}
const views = {
  receive: { label: '收貨上架', Body: Receiving },
  pick: { label: '批次揀貨', Body: Picking },
  pack: { label: '分箱出貨', Body: Packing },
  count: { label: '盤點複核', Body: Counting },
  stock: { label: '庫存履歷', Body: Stock },
}
type Confirmation = { title: string; message: string; accept: () => void }
function Confirm({ dialog, close }: { dialog: Confirmation; close: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const el = ref.current!
    if (el.showModal) el.showModal()
    else el.open = true
    return () => el.close?.()
  }, [])
  return (
    <dialog
      className="ln-dialog"
      aria-label={dialog.title}
      ref={ref}
      onCancel={close}
      onClick={(e) => {
        if (e.target === e.currentTarget) close()
      }}
    >
      <section>
        <h2>{dialog.title}</h2>
        <p>{dialog.message}</p>
        <button
          className="ln-primary"
          onClick={() => {
            close()
            dialog.accept()
          }}
        >
          確認{dialog.title}
        </button>
        <button className="ln-link" onClick={close}>
          返回
        </button>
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
function load() {
  const revision = read()
  try {
    const log: Command[] = JSON.parse(revision ?? '[]')
    return { state: log.reduce(apply, start()), log, revision, error: '' }
  } catch {
    return {
      state: start(),
      log: [] as Command[],
      revision,
      error: '分頁紀錄無法讀取，已回到期初庫存。',
    }
  }
}
export default function Depot() {
  const [query, set] = useSearchParams()
  const location = useLocation()
  const [data, save] = useState(load)
  const s = data.state
  const [draft, pick] = useState(savedSelection)
  function selectOrders(ids?: string[]) {
    pick(ids)
    try {
      if (ids) sessionStorage.setItem(selectionKey, JSON.stringify(ids))
      else sessionStorage.removeItem(selectionKey)
    } catch {
      /* 改用本頁暫存勾選 */
    }
  }
  const [modal, ask] = useState<Confirmation>()
  const [message, say] = useState(data.error)
  const [problem, flag] = useState(!!data.error)
  const view = (Object.keys(views) as View[]).find((v) => v === query.get('view')) ?? 'receive'
  const target = query.get('ref') ?? ''
  const { Body } = views[view]
  useEffect(() => {
    const restore = () => {
      ask(undefined)
      say('')
    }
    window.addEventListener('popstate', restore)
    return () => window.removeEventListener('popstate', restore)
  }, [])
  function go(view: View, target?: string, replace = false) {
    ask(undefined)
    say('')
    flag(false)
    set({ view, ...(target ? { ref: target } : {}) }, { state: location.state, replace })
    document.documentElement.scrollTop = 0
  }
  function commit(command: Command | 'reset', next?: View, ref?: string) {
    try {
      if (read() !== data.revision) {
        save(load())
        throw new Error('紀錄已更新，請核對最新數量後重試。')
      }
      const state = command === 'reset' ? start() : apply(s, command)
      const log = command === 'reset' ? [] : [...data.log, command]
      const revision = JSON.stringify(log)
      let error = ''
      try {
        sessionStorage.setItem(storage, revision)
      } catch {
        error = '本次紀錄僅保留至重整前。'
      }
      save({ state, log, revision: error ? data.revision : revision, error })
      if (command === 'reset' || command.op === 'wave') selectOrders()
      if (command !== 'reset' && command.op === 'release')
        selectOrders(s.waves.find((w) => w.id === command.wave)?.orders)
      if (next)
        go(
          next,
          ref ?? (command !== 'reset' && command.op === 'wave' ? state.waves.at(-1)?.id : undefined),
          next === view && (!target || target === ref),
        )
      say(
        (command === 'reset' ? '已還原期初庫存' : feedback(state, command)) +
          (error ? '　' + error : ''),
      )
      flag(false)
    } catch (e) {
      say(e instanceof Error ? e.message : '操作失敗，請重試。')
      flag(true)
    }
  }
  const props: Work = {
    draft,
    selectOrders,
    s,
    target,
    go,
    act: commit,
    ask: (title, message, accept) => ask({ title, message, accept }),
  }
  return (
    <div className="lane">
      <header className="ln-top">
        <div className="ln-brand">
          <svg viewBox="0 0 48 44" width="43" height="40" fill="currentColor" aria-hidden="true">
            <path d="M2 12L21 2l7 4L9 16v21l-7-4zM13 18L32 8l7 4-19 10v21l-7-4zM24 24l20-10v7L24 31zm0 11 20-10v7L24 42z" />
          </svg>
          <b>
            倉廊<small>LANE</small>
          </b>
        </div>
        <span className="ln-plant">
          觀音物流倉<small>倉儲管理 · 示範班次</small>
        </span>
        <nav aria-label="倉務作業">
          {(Object.keys(views) as View[]).map((key) => (
            <button key={key} aria-current={key === view ? 'page' : undefined} onClick={() => go(key)}>
              {views[key].label}
            </button>
          ))}
        </nav>
        <button
          className="ln-reset"
          onClick={() =>
            ask({
              title: '重設示範',
              message: '清除本分頁的收貨、揀貨、出貨與盤點異動，還原期初庫存。',
              accept: () => commit('reset', 'receive'),
            })
          }
        >
          <RotateCcw size={15} />
          重設
        </button>
      </header>
      <main>
        {message && (
          <div role={problem ? 'alert' : 'status'} className={'ln-notice' + (problem ? ' is-bad' : '')}>
            {message}
            <button aria-label="關閉訊息" onClick={() => say('')}>
              <X size={16} />
            </button>
          </div>
        )}
        <Body key={view + target + '-' + s.log.length} {...props} />
      </main>
      {modal && <Confirm dialog={modal} close={() => ask(undefined)} />}
    </div>
  )
}
