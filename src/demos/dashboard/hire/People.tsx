import { useState } from 'react'
import { ArrowRight, Lock } from 'lucide-react'
import {
  available,
  evaluated,
  final,
  jobFiles,
  member,
  money,
  opening,
  profile,
  reasons,
  reviewers,
  scheduled,
  skills,
  stageText,
  starts,
  type File,
} from './hiring'
import { History, Meeting, Resume, ToApplicant, type Props } from './Elements'
import { Next } from './Week'

const hint = '僅招募方可見。請勿輸入真實個資。'
export function Letter({ f }: { f: File }) {
  if (!f.offer) return null
  return (
    <section className="hs-letter">
      <small>合席設計家具　／　聘用邀請</small>
      <h3>{profile(f.id).name} 您好，</h3>
      <p>誠摯邀請您加入台中工作室。職務及待遇如下。</p>
      <dl>
        <div>
          <dt>全職職務</dt>
          <dd>{opening(profile(f.id).job).title}</dd>
        </div>
        <div>
          <dt>每月本薪</dt>
          <dd>{money(f.offer.salary)}</dd>
        </div>
        <div>
          <dt>報到日期</dt>
          <dd>{f.offer.start}</dd>
        </div>
      </dl>
      <small>虛構文件，僅供模擬回覆。</small>
    </section>
  )
}
function Assess({ f, save }: Props) {
  const ids = reviewers(f)
  const open = ids.filter((by) => !f.feedback.some((r) => r.by === by))
  const [by, set] = useState(open[0])
  const [skill, choose] = useState(skills[0])
  const [note, write] = useState('')
  return (
    <section>
      <h3>面試評核　{f.feedback.length} / 2</h3>
      {f.feedback.map((r) => (
        <div className="hs-info" key={r.by}>
          <b>
            {member(r.by).name}　·　{r.skill}
          </b>
          <p>{r.note}</p>
        </div>
      ))}
      {f.stage === 'review' && open.length > 0 && (
        <>
          <label>
            面試官
            <select value={by} onChange={(e) => set(e.target.value)}>
              {open.map((id) => (
                <option key={id} value={id}>
                  {member(id).name}　{member(id).title}
                </option>
              ))}
            </select>
          </label>
          <label>
            觀察項目
            <select value={skill} onChange={(e) => choose(e.target.value)}>
              {skills.map((v) => (
                <option key={v}>{v}</option>
              ))}
            </select>
          </label>
          <label>
            面談觀察
            <textarea
              value={note}
              maxLength={360}
              onChange={(e) => write(e.target.value)}
              placeholder="記錄案例中的做法與待確認之處"
            />
          </label>
          <small>{hint}</small>
          <button
            className="hs-primary"
            disabled={note.trim().length < 2}
            onClick={() => save({ op: 'feedback', id: f.id, data: { by, skill, note } })}
          >
            記錄 {member(by).name} 的意見
          </button>
          <p>兩位面試官都提交後，由招募方決定是否提出聘書。</p>
        </>
      )}
    </section>
  )
}
function Decide({ f, s, confirm }: Props) {
  const j = opening(profile(f.id).job)
  const [value, set] = useState(String(j.from))
  const [start, pick] = useState(starts[0])
  const salary = Number(value)
  const ok = salary >= j.from && salary <= j.to && Number.isInteger(salary)
  const terms = { start, salary }
  if (available(s, j.id) === 0) return <p>此職缺已有聘書待覆或額滿，暫無名額。</p>
  return (
    <section>
      <h3>擬定聘書</h3>
      <label>
        每月本薪
        <input
          value={value}
          inputMode="numeric"
          onChange={(e) => {
            if (/^\d{0,6}$/.test(e.target.value)) set(e.target.value)
          }}
        />
      </label>
      <small className={ok ? '' : 'hs-error'}>
        職缺範圍 {money(j.from)} – {money(j.to)}
      </small>
      <label>
        報到日期
        <select value={start} onChange={(e) => pick(e.target.value)}>
          {starts.map((v) => (
            <option key={v}>{v}</option>
          ))}
        </select>
      </label>
      <button
        disabled={!ok}
        className="hs-primary"
        onClick={() =>
          confirm(
            '確認聘用邀請',
            <>
              <Letter f={{ ...f, offer: terms }} />
              <p>送出後會保留一個名額，等待應徵者回覆。</p>
            </>,
            '送出聘書',
            { op: 'offer', id: f.id, terms },
          )
        }
      >
        預覽聘書
      </button>
    </section>
  )
}
function Review(props: Props) {
  const { f, s, save, go, confirm } = props
  const [note, write] = useState('')
  const [reason, choose] = useState('')
  const p = profile(f.id)
  const first = f.stage === 'inbox'
  const availableNow = available(s, p.job) > 0
  return (
    <aside className="hs-private" id="hs-assess" tabIndex={-1}>
      <div className="hs-section-top">
        <h3>
          <Lock size={14} />
          招募方
        </h3>
        <b>{stageText[f.stage]}</b>
      </div>
      <ToApplicant {...props} />
      {f.stage === 'ready' &&
        (availableNow ? (
          <button className="hs-primary" onClick={() => go('week', f.id)}>
            安排面試 <ArrowRight size={16} />
          </button>
        ) : (
          <p>本職缺暫無名額。</p>
        ))}
      {scheduled(f) && <Next {...props} />}
      {!scheduled(f) && f.meeting && <Meeting f={f} />}
      {f.stage === 'review' && <Assess {...props} key={f.feedback.length} />}
      {f.stage === 'review' && evaluated(f) && <Decide {...props} />}
      {f.offer && <Letter f={f} />}
      {f.stage !== 'review' && f.feedback.length > 0 && <Assess {...props} />}
      {!final(f) && (
        <>
          <label>
            {first ? '主管初審意見' : '內部筆記'}
            <textarea
              value={note}
              onChange={(e) => write(e.target.value)}
              maxLength={360}
              placeholder="想深入了解的作品細節…"
            />
          </label>
          <small>{hint}</small>
          <button
            className={first ? 'hs-primary' : 'hs-secondary'}
            disabled={note.trim().length < 2}
            onClick={() => {
              save({ op: first ? 'screen' : 'note', id: f.id, note }, first ? 'week' : undefined)
              write('')
            }}
          >
            {first ? '通過初審並安排面試' : '儲存筆記'}
          </button>
        </>
      )}
      <History f={f} privateNotes />
      {!final(f) && f.stage !== 'offer' && (
        <details className="hs-refuse">
          <summary>婉拒應徵</summary>
          <label>
            內部原因
            <select value={reason} onChange={(e) => choose(e.target.value)}>
              <option value="">請選擇</option>
              {reasons.map((v) => (
                <option key={v}>{v}</option>
              ))}
            </select>
          </label>
          <button
            className="hs-link"
            disabled={!reason}
            onClick={() =>
              confirm(
                '婉拒 ' + p.name,
                <>
                  <p>內部原因　{reason}</p>
                  <p>對外通知　感謝你分享作品。這次未能繼續安排後續流程，祝求職順利。</p>
                  {scheduled(f) && <p>尚未進行的面試會一併取消。</p>}
                </>,
                '確認婉拒',
                { op: 'reject', id: f.id, reason },
              )
            }
          >
            預覽婉拒通知
          </button>
        </details>
      )}
    </aside>
  )
}
export default function People(props: Props) {
  const { s, job, f, go } = props
  const [compare, choose] = useState('')
  const rows = jobFiles(s, job)
  return (
    <main>
      <div className="hs-section-top hs-title">
        <div className="hs-section-top">
          <h1>履歷與評核</h1>
          {!compare && (
            <button
              className="hs-jump"
              onClick={() => {
                const el = document.getElementById('hs-assess')
                el?.focus({ preventScroll: true })
                el?.scrollIntoView({ block: 'start' })
              }}
            >
              前往{f.stage === 'inbox' ? '初審' : '評核'} ↓
            </button>
          )}
        </div>
        <label>
          並排比較
          <select value={compare} onChange={(e) => choose(e.target.value)}>
            <option value="">選擇同職缺履歷</option>
            {rows
              .filter((r) => r.id !== f.id)
              .map((r) => (
                <option value={r.id} key={r.id}>
                  {profile(r.id).name}
                </option>
              ))}
          </select>
        </label>
      </div>
      <div className={'hs-reading ' + (compare ? 'hs-compare' : '')}>
        <div className="hs-roster">
          {rows.map((r) => (
            <button key={r.id} aria-pressed={r.id === f.id} onClick={() => go('people', r.id)}>
              <b>{profile(r.id).name}</b>
              <small>{stageText[r.stage]}</small>
            </button>
          ))}
        </div>
        <Resume id={f.id} />
        {compare ? <Resume id={compare} /> : <Review {...props} />}
      </div>
      {compare && (
        <div className="hs-actions">
          <button className="hs-primary" onClick={() => choose('')}>
            回到 {profile(f.id).name} 的評核
          </button>
          <button className="hs-link" onClick={() => go('people', compare)}>
            查看 {profile(compare).name} 的評核
          </button>
        </div>
      )}
    </main>
  )
}
