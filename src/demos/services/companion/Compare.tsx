import { ArrowLeft, ArrowRight, Check, ChevronDown, Pencil, TriangleAlert } from 'lucide-react'
import { amount, careOf, concerns, moneyLabel, monthly } from './care'
import { type Family } from './family'
import { baseHome, friends, imageOf, type Pet } from './friends'

type Props = {
  family: Family
  pair: [Pet, Pet]
  change: (next: [Pet, Pet]) => void
  budget: (n: number) => void
  show: (p: Pet) => void
  match: () => void
  exit: () => void
}

export function Compare({ family, pair, change, budget, show, match, exit }: Props) {
  const home = family.home ?? baseHome
  const limit = family.budget
  const max = Math.max(...friends.map(monthly), limit)
  const bars = ['food', 'supplies', 'reserve'] as const
  return (
    <section className="cp-compare">
      <button className="cp-back" onClick={exit}>
        <ArrowLeft size={17} />
        回到相簿
      </button>
      <div className="cp-comparison-body">
        <aside>
          <h2>一起生活的開銷</h2>
          <p>看看哪位夥伴適合你現在的作息，也替牠預留一筆照顧費。</p>
          <div className="cp-slider">
            <label htmlFor="cp-limit">
              每月可用預算<b>{amount(limit)}</b>
            </label>
            <input
              type="range"
              id="cp-limit"
              min={1000}
              max={6000}
              step={100}
              value={limit}
              aria-valuetext={moneyLabel(limit)}
              onChange={(e) => budget(+e.target.value)}
            />
            <div>
              <span>1,000 元</span>
              <span>6,000 元</span>
            </div>
          </div>
          <div className="cp-model">
            <button onClick={match}>
              {family.home ? '我的作息' : '範例作息'}
              <Pencil size={15} />
              <span>調整</span>
            </button>
            <p>
              陪伴 {home.daily} 分鐘 · 獨處 {home.away} 小時 ·{' '}
              {home.other === '沒有' ? '無其他動物' : '家有' + home.other}
            </p>
          </div>
          <small>
            以新台幣估算。每月包含食物、日用品及預留醫療費，初次添購用品另列。金額為模擬情境，未含突發開銷。
          </small>
        </aside>
        <table aria-label="兩位夥伴的照顧條件與開銷">
          <thead>
            <tr>
              <td>
                選擇
                <br />
                夥伴
              </td>
              {pair.map((pet, i) => (
                <th scope="col" key={i}>
                  <img key={pet.id} src={imageOf(pet.id)} alt="" />
                  <label>
                    <select
                      aria-label={i ? '右邊的夥伴' : '左邊的夥伴'}
                      value={pet.id}
                      onChange={(e) => {
                        const chosen = friends.find((p) => p.id === e.target.value)!
                        change(i ? [pair[0], chosen] : [chosen, pair[1]])
                      }}
                    >
                      {friends.map((p) => (
                        <option key={p.id} value={p.id} disabled={p === pair[1 - i]}>
                          {p.name}
                        </option>
                      ))}
                    </select>
                    <ChevronDown size={19} />
                  </label>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            <tr className="cp-subtotal">
              <th scope="row">
                每月
                <br />
                小計
              </th>
              {pair.map((p) => {
                const n = monthly(p),
                  rest = limit - n
                return (
                  <td key={p.id}>
                    <strong>{moneyLabel(n)}</strong>
                    <div className="cp-expense" aria-hidden="true">
                      {bars.map((k) => (
                        <i key={k} className={'cp-' + k} style={{ width: (100 * careOf(p)[k]) / max + '%' }} />
                      ))}
                      <span style={{ left: (100 * limit) / max + '%' }} />
                    </div>
                    <span data-tight={rest < 0} aria-live="polite">
                      {rest < 0 ? '差 ' + moneyLabel(-rest) : rest === 0 ? '剛好足夠' : '餘 ' + moneyLabel(rest)}
                    </span>
                  </td>
                )
              })}
            </tr>
            {bars.map((k, i) => (
              <tr key={k} className="cp-fees">
                <th scope="row">
                  <i className={'cp-' + k} aria-hidden="true" />
                  {['食物', '日用品', '醫療金'][i]}
                </th>
                {pair.map((p) => (
                  <td key={p.id}>{moneyLabel(careOf(p)[k])}</td>
                ))}
              </tr>
            ))}
            <tr>
              <th scope="row">
                初次
                <br />
                添購
              </th>
              {pair.map((p) => (
                <td key={p.id}>
                  <b>{moneyLabel(careOf(p).gear)}</b>
                  <br />
                  {careOf(p).equipment}
                </td>
              ))}
            </tr>
            <tr>
              <th scope="row">作息</th>
              {pair.map((p) => {
                const notes = concerns(p, home)
                return (
                  <td key={p.id}>
                    <b className="cp-fit" data-tight={!!notes.length}>
                      {notes.length ? <TriangleAlert size={15} /> : <Check size={16} />}
                      {notes.length ? '需調整' : '符合'}
                    </b>
                    {notes.length ? notes.join('。') + '。' : p.habit}
                  </td>
                )
              })}
            </tr>
            <tr>
              <th scope="row">同住</th>
              {pair.map((p) => (
                <td key={p.id}>{p.home}</td>
              ))}
            </tr>
            <tr>
              <th scope="row">照顧</th>
              {pair.map((p) => (
                <td key={p.id}>{p.care}</td>
              ))}
            </tr>
          </tbody>
          <tfoot>
            <tr>
              <td />
              {pair.map((p) => (
                <td key={p.id}>
                  <button onClick={() => show(p)}>
                    看{p.name}
                    <ArrowRight size={17} />
                  </button>
                </td>
              ))}
            </tr>
          </tfoot>
        </table>
      </div>
    </section>
  )
}
