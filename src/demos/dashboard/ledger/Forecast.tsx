import { ChevronRight } from 'lucide-react'
import { dealTarget, findClient, Symbol, type Workspace } from './kit'
import { forecast, income, live, money, owners, stage } from './model'

export default function Forecast({ w }: { w: Workspace }) {
  const { data, params, patch, go } = w
  const owner = params.get('owner')
  const lines = forecast(data.deals.filter((d) => !owner || owner === d.owner))
  const current =
    lines.find((l) => l.month === params.get('month')) ||
    lines.find((l) => l.month === w.day.slice(0, 7)) ||
    lines[0]
  const max = Math.max(1, ...lines.map((l) => l.open + l.won))
  const totals = lines.reduce((v, l) => ({ weighted: v.weighted + l.weighted, won: v.won + l.won }), {
    weighted: 0,
    won: 0,
  })
  return (
    <main className="ld-directory ld-report">
      <div className="ld-head ld-spread">
        <h1>營收預測</h1>
        <select
          aria-label="篩選負責人"
          value={owner || ''}
          onChange={(e) => patch({ owner: e.target.value, month: '' })}
        >
          <option value="">全部負責人</option>
          {owners.map((o) => (
            <option key={o}>{o}</option>
          ))}
        </select>
      </div>
      <p>未稅金額按成交月彙總。洽談中的商機依最近送出的報價或初估金額，逐案乘上成交機率。</p>
      <div className="ld-equation">
        <span>
          已簽回 <strong>{money(totals.won)}</strong>
        </span>
        <i>＋</i>
        <span>
          加權預估 <strong>{money(totals.weighted)}</strong>
        </span>
        <i>＝</i>
        <span>
          預估合計 <strong>{money(totals.won + totals.weighted)}</strong>
        </span>
      </div>
      <div className="ld-months">
        <div>
          <span>月份</span>
          <span className="ld-key">
            <i />
            已簽回
            <i />
            加權預估
            <i />
            未加權餘額
          </span>
          <span>洽談中</span>
          <span>已簽回</span>
          <span>加權預估</span>
          <span>未成交</span>
        </div>
        {lines.map((l) => (
          <button key={l.month} aria-pressed={current === l} onClick={() => patch({ month: l.month })}>
            <b>{l.month.replace('-', ' / ')}</b>
            <span className="ld-bars" aria-hidden="true">
              <i style={{ width: (l.won / max) * 100 + '%' }} />
              <i style={{ width: (l.weighted / max) * 100 + '%' }} />
              <i style={{ width: ((l.open - l.weighted) / max) * 100 + '%' }} />
            </span>
            <span>
              <small>洽談中</small>
              {money(l.open)}
            </span>
            <span>
              <small>已簽回</small>
              {money(l.won)}
            </span>
            <span>
              <small>加權預估</small>
              {money(l.weighted)}
            </span>
            <span>
              <small>未成交</small>
              {money(l.lost)}
            </span>
          </button>
        ))}
      </div>
      {current && (
        <section key={current.month}>
          <h2>{current.month.replace('-', ' / ')}　商機明細</h2>
          {current.rows.map((d) => (
            <button key={d.id} className="ld-document" onClick={() => go(dealTarget(d))}>
              <Symbol id={d.client} />
              <span>
                {d.id} · {d.owner}
              </span>
              <span>
                <b>{d.title}</b>
                <small>{findClient(data, d).name}</small>
              </span>
              <span className="ld-state" data-phase={stage(d)}>
                {stage(d)}
              </span>
              <span>
                {money(income(d))}
                {live(d) ? ' × ' + d.probability + '%' : ''}
              </span>
              <b>
                {money(
                  live(d) ? Math.round((income(d) * d.probability) / 100) : d.order ? income(d) : 0,
                )}
              </b>
              <ChevronRight size={15} />
            </button>
          ))}
        </section>
      )}
    </main>
  )
}
