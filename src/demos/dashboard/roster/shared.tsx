import { useEffect, useRef, type ReactNode } from 'react'
import { ChevronDown, ChevronLeft, ChevronRight, X } from 'lucide-react'
import { date, hours, clock, nameOf, roles, team, unfilled, weekDays, type State } from './model'
import { type Action } from './actions'

export const managerViews = ['week', 'inbox', 'attendance', 'report'] as const
export const staffViews = ['today', 'personal', 'requests'] as const
export type View = (typeof managerViews)[number] | (typeof staffViews)[number]
export const labels: Record<View, string> = {
  week: '週班表',
  inbox: '簽核',
  attendance: '出勤紀錄',
  report: '工時報表',
  today: '今日打卡',
  personal: '我的班表',
  requests: '我的申請',
}
export const panels = [
  'rules',
  'clock',
  'reset',
  'plan',
  'publish',
  'discard',
  'request',
  'leave',
  'offer',
  'amend',
  'history',
] as const
export type Panel = (typeof panels)[number]
export type Params = Record<string, string | number | undefined>
export type Controls = {
  s: State
  person: number
  day: number
  week: number
  view: View
  staff: boolean
  id: number
  params: URLSearchParams
  go: (view: View, patch?: Params) => void
  set: (patch: Params) => void
  show: (panel: Panel, id?: number, patch?: Params) => void
  close: () => void
  commit: (action: Action, note: string) => boolean
}
export const isStaff = (v: View) => staffViews.some((k) => k === v)
export function Face({ p }: { p: number }) {
  return (
    <span aria-hidden className="rota-face" data-tone={p % 5}>
      {p === unfilled ? '＋' : nameOf(p).slice(-2)}
    </span>
  )
}
export function Worker({ p, detail }: { p: number; detail?: string }) {
  return (
    <span className="rota-worker">
      <Face p={p} />
      <span>
        <b>{nameOf(p)}</b>
        <small>{detail ?? (p === unfilled ? '待人接手' : team[p].skills.map((i) => roles[i]).join('、'))}</small>
      </span>
    </span>
  )
}
export function Role({ role }: { role: number }) {
  return (
    <span className="rota-role" data-job={role}>
      <i aria-hidden />
      {roles[role]}
    </span>
  )
}
export function WeekPick({ week, set }: Controls) {
  const days = weekDays(week)
  return (
    <div className="rota-week-pick">
      <button aria-label="上一週" disabled={!week} onClick={() => set({ week: 0, day: 2 })}>
        <ChevronLeft size={18} />
      </button>
      <span>
        {date(days[0])} – {date(days[6])}
        <small>{week ? '下週' : '本週'}</small>
      </span>
      <button aria-label="下一週" disabled={!!week} onClick={() => set({ week: 1, day: 7 })}>
        <ChevronRight size={18} />
      </button>
    </div>
  )
}
type ChooseProps = {
  label: string
  value: number
  choices: { id: number; text: string; disabled?: boolean }[]
  onChange: (id: number) => void
}
export function Select({ label, value, choices, onChange }: ChooseProps) {
  return (
    <label className="rota-select">
      <span>{label}</span>
      <span>
        <select value={value} onChange={(e) => onChange(+e.target.value)}>
          {choices.map((v) => (
            <option key={v.id} value={v.id} disabled={v.disabled}>
              {v.text}
            </option>
          ))}
        </select>
        <ChevronDown size={16} />
      </span>
    </label>
  )
}
export const options = (labels: string[], prompt: string) => [
  { id: -1, text: prompt, disabled: true },
  ...labels.map((text, id) => ({ text, id })),
]
export function ChangePerson({ person, set }: Controls) {
  return (
    <label className="rota-person">
      <Face p={person} />
      <select aria-label="體驗員工" value={person} onChange={(e) => set({ person: +e.target.value })}>
        {team.map((p, i) => (
          <option value={i} key={i}>
            {p.name}
          </option>
        ))}
      </select>
      <ChevronDown size={17} />
    </label>
  )
}
export function Modal({
  close,
  title,
  eyebrow,
  children,
  error,
}: {
  close: () => void
  title: string
  eyebrow?: string
  children: ReactNode
  error?: string
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const d = ref.current!
    if (d.showModal) d.showModal()
    else d.setAttribute('open', '')
    d.querySelector('h2')?.focus()
    return () => d.close?.()
  }, [])
  return (
    <dialog
      ref={ref}
      aria-labelledby="rota-dialog-title"
      className="rota-modal"
      onCancel={(e) => {
        e.preventDefault()
        close()
      }}
      onClick={(e) => {
        if (e.currentTarget === e.target) close()
      }}
    >
      <div>
        <header>
          <div>
            {eyebrow && <span>{eyebrow}</span>}
            <h2 tabIndex={-1} id="rota-dialog-title">
              {title}
            </h2>
          </div>
          <button aria-label="關閉" onClick={close}>
            <X size={21} />
          </button>
        </header>
        {children}
        {error && (
          <p className="rota-error" role="alert">
            {error}
          </p>
        )}
      </div>
    </dialog>
  )
}

export function Rules() {
  return (
    <section className="rota-rules">
      <p>2027 年 6 月 7 日至 20 日，海棠麵包工房。店長與九位店員共用同一份展示紀錄。</p>
      <h3>每天 6 段班，最多每週 40 小時</h3>
      <p>
        {hours.map((h) => h.map(clock).join('–')).join('、')}
        。每個時段各需一位烘焙、咖啡與門市人員。一人同一時段只值一個職務，兩段可不同。中午 12:00–13:00
        休息，僅扣除實際重疊的分鐘。
      </p>
      <h3>草稿不影響當班同事</h3>
      <p>
        店長只能編排明天起的班次，當週補齊後才能公告。代班須經同事與店長兩方確認。特休要先排好支援人員再核准，每段 4
        小時。簽核生效時雙方公告班表同步更新，其他草稿不會一起發布。
      </p>
      <h3>打卡與補登分開記錄</h3>
      <p>
        上班前半小時起可以打卡，模擬時鐘只會前進。漏刷須申請補登並經核准，未成對的打卡不計入工時。當日實際工時高於排班時數的部分列為超時。跨日和夜班不在本店示範範圍內。
      </p>
      <p>資料只存於這個頁籤。員工、店舖及工時規則均為虛構，不作實際出勤、法規或薪資判定。</p>
    </section>
  )
}
