import { useState } from 'react'
import { ArrowRight } from 'lucide-react'
import {
  available,
  date,
  external,
  file,
  final,
  jobFiles,
  listed,
  money,
  opening,
  openings,
  portfolios,
  profile,
  scheduled,
  slotDay,
} from './hiring'
import { History, Meeting, Resume, type Props } from './Elements'
import { Letter } from './People'
export function Jobs({ s, confirm, go }: Props) {
  return (
    <main>
      <div className="hs-section-top hs-title">
        <h1>招募職缺</h1>
        <button className="hs-link" onClick={() => go('apply')}>
          對外職缺頁 <ArrowRight size={15} />
        </button>
      </div>
      {openings.map((j) => {
        const rows = jobFiles(s, j.id)
        const paused = s.paused.includes(j.id)
        return (
          <article key={j.id} className="hs-job">
            <section>
              <small>
                {j.team}　·　{paused ? '暫停刊登' : listed(s, j.id) ? '刊登中' : '暫無名額'}
              </small>
              <h2>{j.title}</h2>
              <p>{j.scope}</p>
              <h3>應徵材料</h3>
              <p>{j.request}</p>
            </section>
            <aside>
              <b>
                {money(j.from)} – {money(j.to)} / 月
              </b>
              <p>
                可用 {available(s, j.id)}　·　聘書待覆 {rows.filter((r) => r.stage === 'offer').length}
                　·　已錄取 {rows.filter((r) => r.stage === 'hired').length}
              </p>
              <div className="hs-actions">
                <button className="hs-primary" onClick={() => go('people', rows[0].id)}>
                  履歷 {rows.length} 份
                </button>
                <button
                  className="hs-link"
                  onClick={() =>
                    confirm(
                      (paused ? '恢復' : '暫停') + '刊登',
                      <p>{j.title} 的既有應徵流程會保留。只有刊登中且尚有名額的職缺能收新履歷。</p>,
                      '確認' + (paused ? '恢復' : '暫停'),
                      { op: 'publish', job: j.id, listed: paused },
                    )
                  }
                >
                  {paused ? '恢復刊登' : '暫停刊登'}
                </button>
              </div>
            </aside>
          </article>
        )
      })}
    </main>
  )
}
export function Apply({ s, job, confirm, go }: Props) {
  const j = opening(job),
    sample = portfolios.find((p) => p.job === j.id && ['D-21', 'M-14'].includes(p.id))!
  const current = file(s, sample.id)
  return (
    <main className="hs-external">
      <section>
        <small>合席設計家具　·　台中工作室</small>
        <h1>加入我們</h1>
        <div className="hs-options">
          {openings.map((j) => (
            <button key={j.id} aria-pressed={j.id === job} onClick={() => go('apply', undefined, j.id)}>
              {j.title}
              <small>{listed(s, j.id) ? '開放應徵' : '暫停收件'}</small>
            </button>
          ))}
        </div>
        <h2>{j.title}</h2>
        <p>
          台中　全職　·　月薪 {money(j.from)} – {money(j.to)}
        </p>
        <p>{j.scope}</p>
        <h3>作品準備</h3>
        <p>{j.request}</p>
      </section>
      <aside>
        <div className="hs-section-top">
          <h3>示範履歷</h3>
          <small>不需填入個資</small>
        </div>
        <Resume id={sample.id} brief />
        {current ? (
          <button className="hs-primary" onClick={() => go('portal', sample.id)}>
            查看已投遞資料
          </button>
        ) : listed(s, job) ? (
          <button
            className="hs-primary"
            onClick={() =>
              confirm(
                '確認投遞',
                <p>
                  以 {sample.name} 的虛構資料應徵 {j.title}，僅限本分頁展示。
                </p>,
                '送出應徵',
                { op: 'apply', id: sample.id },
                'portal',
              )
            }
          >
            用這份履歷應徵
          </button>
        ) : (
          <p>目前暫停收件。</p>
        )}
      </aside>
    </main>
  )
}
export function Applicant({ f, go, confirm }: Props) {
  const p = profile(f.id)
  const [day, change] = useState('')
  const offer = f.stage === 'offer'
  return (
    <main className="hs-external">
      <section>
        <small>
          應徵者　·　{p.name}　／　{p.id}
        </small>
        <h1>{opening(p.job).title}</h1>
        <h2>{external(f)}</h2>
        {scheduled(f) && (
          <>
            <Meeting f={f} />
            {f.stage === 'invited' && (
              <button
                className="hs-primary"
                onClick={() =>
                  confirm('確認出席面試', <Meeting f={f} />, '回覆出席', { op: 'accept', id: f.id })
                }
              >
                接受面試邀請
              </button>
            )}
            <details className="hs-change">
              <summary>我想改期</summary>
              <label>
                希望改至
                <select value={day} onChange={(e) => change(e.target.value)}>
                  <option value="">選擇其他日期</option>
                  {p.days
                    .filter((d) => d !== slotDay(f.meeting!.slot))
                    .map((d) => (
                      <option value={d} key={d}>
                        {date(d)}
                      </option>
                    ))}
                </select>
              </label>
              <button
                className="hs-secondary"
                disabled={!day}
                onClick={() =>
                  confirm(
                    '確認改期要求',
                    <p>取消原時段並告知希望改至 {date(+day)}，由招募方重新邀請。</p>,
                    '提出改期',
                    { op: 'change', id: f.id, day: +day },
                  )
                }
              >
                提出改期
              </button>
            </details>
          </>
        )}
        {f.preference !== undefined && f.stage === 'ready' && <p>已提出改期，等待招募方另約時間。</p>}
        {f.offer && <Letter f={f} />}
        {offer && (
          <button
            className="hs-primary"
            onClick={() =>
              confirm('確認接受聘書', <Letter f={f} />, '接受聘用', { op: 'hire', id: f.id })
            }
          >
            接受聘書
          </button>
        )}
        {!final(f) && (
          <button
            className="hs-link"
            onClick={() =>
              confirm(
                offer ? '婉拒聘書' : '退出應徵',
                <p>這將結束本次應徵，釋出待處理的時段與名額。此步驟無法還原。</p>,
                offer ? '確認婉拒聘書' : '確認退出',
                { op: 'withdraw', id: f.id },
              )
            }
          >
            {offer ? '婉拒聘書' : '退出應徵'}
          </button>
        )}
        <History f={f} />
        <button className="hs-link" onClick={() => go('apply')}>
          公司職缺 <ArrowRight size={14} />
        </button>
      </section>
      <aside>
        <h3>我的應徵資料</h3>
        <Resume id={p.id} brief />
        <button
          className="hs-secondary"
          onClick={() => go(scheduled(f) || f.stage === 'ready' ? 'week' : 'people', p.id)}
        >
          切換招募方查看
        </button>
      </aside>
    </main>
  )
}
