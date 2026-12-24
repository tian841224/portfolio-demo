import type { ReactNode } from 'react'
import { ChevronRight } from 'lucide-react'
import { member, opening, profile, timeline, when, type Action, type File, type State } from './hiring'
export type View = 'week' | 'people' | 'jobs' | 'apply' | 'portal'
export type Props = {
  s: State
  view: View
  f: File
  job: string
  go: (view: View, id?: string, job?: string, replace?: boolean) => void
  save: (action: Action, view?: View) => void
  confirm: (title: string, body: ReactNode, label: string, action: Action, view?: View) => void
}
export function Wordmark() {
  return (
    <div className="hs-word">
      <svg
        viewBox="0 0 40 40"
        width="36"
        height="36"
        fill="none"
        stroke="currentColor"
        strokeWidth="3.3"
        aria-hidden="true"
      >
        <path d="M4 5V35M4 19H17V35M4 25L17 19M36 5V35M36 19H23V35M36 25L23 19" />
      </svg>
      <b>
        合席<span>設計家具</span>
      </b>
    </div>
  )
}
export function Drawing({ id }: { id: string }) {
  const p = profile(id)
  const table = p.kind === 'table',
    chair = p.kind === 'chair'
  const legs = table
    ? [
        [96, 81],
        [145, 106],
        [61, 112],
      ]
    : [
        [64, 91],
        [152, 121],
        [29, 114],
        [118, 143],
      ]
  return (
    <svg className="hs-drawing" viewBox="0 0 190 190" role="img" aria-label={p.case + ' 構造示意圖'}>
      <g fill="none" stroke="currentColor" opacity=".46" strokeWidth=".7" strokeDasharray="3 4">
        <path d="M8 151L177 77M9 129L171 183M24 178L178 105M9 63L177 122M65 12V171M166 42V168" />
      </g>
      <g fill="var(--blueprint)" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round">
        {legs.map(([x, y], i) => (
          <path key={i} d={'M' + x + ' ' + (y - 12) + 'l-3 55 5 2 5-2 2-51Z'} />
        ))}
        {table ? (
          <>
            <path d="M24 84v8a70 28 0 0 0 140 0v-8Z" />
            <ellipse cx="94" cy="84" rx="70" ry="28" />
            <path d="M39 66l92 40M59 61l89 40M92 57l70 31" strokeWidth=".7" />
          </>
        ) : (
          <>
            {chair && <path d="M60 103L57 29L64 31L67 101ZM152 129L147 55L154 56L160 122Z" />}
            <path d="M25 105l44-23 93 32-44 23-93-31Z" transform="translate(0 -9)" />
            <path d="M25 96v8l93 32 44-23v-8l-44 23Z" />
            <path d="M118 128v8M38 90l92 32M52 83l92 32" fill="none" strokeWidth=".8" />
            {chair && (
              <>
                <path d="M51 23q47-3 106 27l3 30q-55-29-106-26Z" />
                <path d="M51 23l5-3q59 1 106 28l2 29-4 3-3-30 5-2" fill="none" />
                <path d="M58 32q47-3 91 23M59 37q42-3 91 22" fill="none" strokeWidth=".7" />
              </>
            )}
          </>
        )}
      </g>
      <g fill="none" stroke="currentColor" strokeWidth=".9">
        <path d="M12 98v56m-4-56h8m-8 56h8M46 157L103 178m-59-17l4-8m53 29 4-8" />
      </g>
    </svg>
  )
}
export function Resume({ id, brief = false }: { id: string; brief?: boolean }) {
  const p = profile(id)
  return (
    <section className={'hs-resume ' + (brief ? 'hs-brief' : '')}>
      <small>
        {p.id}　／　{opening(p.job).title}
      </small>
      <h2>{p.name}</h2>
      <p>{p.title}</p>
      <div className="hs-print">
        <Drawing id={id} />
        <div>
          <small>作品節選</small>
          <strong>{p.case}</strong>
          <span>{p.field}</span>
          <small>{p.size}</small>
        </div>
      </div>
      {!brief && (
        <>
          <h3>經歷簡介</h3>
          <p>{p.intro}</p>
          <h3>設計與驗證</h3>
        </>
      )}
      <p>{p.story}</p>
    </section>
  )
}
export function History({ f, privateNotes = false }: { f: File; privateNotes?: boolean }) {
  return (
    <section className="hs-history">
      <h3>{privateNotes ? '案件紀錄' : '應徵紀錄'}</h3>
      {timeline(f, privateNotes)
        .reverse()
        .map((e, i) => (
          <p key={i}>
            {e.private && <b>內部</b>}
            {e.text}
          </p>
        ))}
    </section>
  )
}
export function Meeting({ f }: { f: File }) {
  const meeting = f.meeting
  if (!meeting) return null
  return (
    <section className="hs-info">
      <strong>{when(meeting.slot)}　·　60 分鐘</strong>
      <p>
        {meeting.venue}　／　{member(opening(profile(f.id).job).owner).name}、
        {member(meeting.peer).name}
      </p>
    </section>
  )
}
export function ToApplicant({ f, go }: Props) {
  return (
    <button className="hs-link" onClick={() => go('portal', f.id)}>
      查看應徵者端 <ChevronRight size={15} />
    </button>
  )
}
