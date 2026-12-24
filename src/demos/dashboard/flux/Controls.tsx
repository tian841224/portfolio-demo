import { ArrowRight, ChevronDown, Check, Clock3 } from 'lucide-react'
import {
  chargeStart,
  choices,
  day,
  initial,
  schedule,
  schedules,
  ends,
  needs,
  horizon,
  preferredHour,
  span,
  standard,
  statement,
  cents,
  type Device,
  type Reading,
  type Settings,
} from './energy'
import { kw, names, time } from './House'

export const reference = statement(day(initial))
const dollars = (v: number) => Math.abs(v).toFixed(2)
export const balance = (v: number) => (v < -0.005 ? '淨收入' : '電費')
export const period = (start: number, s: Settings = initial) => {
  const end = ends(s, start)
  return time(start) + '–' + (start >= 24 ? end.replace('翌日 ', '') : end)
}
export const delta = (n: number) => (Math.abs(n) < 0.005 ? '相同' : (n < 0 ? '少 ' : '多 ') + dollars(n) + ' 元')

type Props = {
  current: Device
  settings: Settings
  now: Reading
  summary: typeof reference
  change: (s: Settings) => void
}

function Charging({ settings, change, summary }: Props) {
  const start = chargeStart(settings)
  const { plans, best } = schedules(settings)
  const save = summary.cost - cents(best.cost) / 100
  const { car, wanted, missing, achievable, latest } = needs(settings)
  if (!wanted) return <p>目前電量 {car.from}%，已達目標，今天不用充電。</p>
  return (
    <>
      <div role="group" className="fl-modes" aria-label="充電排程">
        {[preferredHour(11, settings), preferredHour(1, settings), null].map((h, i) => (
          <button
            key={i}
            disabled={h !== null && (h < car.plug || h > latest)}
            aria-pressed={start === h}
            onClick={() => change(h === null ? { ...settings, ev: 2 } : schedule(settings, h))}
          >
            {choices.ev[i]}
            <small>{h === null ? '不充電' : h < car.plug || h > latest ? '時段不符' : period(h, settings)}</small>
          </button>
        ))}
      </div>
      <label className="fl-custom">
        <Clock3 size={16} />
        自訂開始
        <span>
          <select value={start ?? ''} onChange={(e) => change(schedule(settings, Number(e.target.value)))}>
            <option disabled value="">
              選時間
            </option>
            {plans.map((v) => (
              <option value={v.start} key={v.start}>
                {time(v.start)}
              </option>
            ))}
          </select>
          <ChevronDown size={15} />
        </span>
        <small>
          連充 {Number((achievable / car.power).toFixed(2))} 小時，共 {Number(kw(achievable))} 度
        </small>
      </label>
      {start === null ? (
        <p>本日暫停充電。需要用車時，可指定充電時段。</p>
      ) : missing > 0 ? (
        <p className="fl-short">距目標仍差 {kw(missing)} 度，請延後出發或調整充電功率。</p>
      ) : save >= 0.005 ? (
        <button className="fl-recommend" onClick={() => change(schedule(settings, best.start))}>
          改成 {period(best.start, settings)}，{horizon(settings) === 48 ? '兩日' : '一天'}省 {dollars(save)} 元{' '}
          <ArrowRight size={16} />
        </button>
      ) : (
        <p className="fl-saved">
          <Check size={17} />
          已選最省時段，預計 {ends(settings, start)} 充完。
        </p>
      )}
    </>
  )
}

export function Control(props: Props) {
  const { current, settings, change, summary, now } = props
  const prices = settings.prices ?? standard
  const peak = prices.begin + '–' + prices.end + ' 時'
  const hints = {
    solar: '優先供家裡使用，多餘的電充進電池或賣回電網。',
    home: '節能可減少 25% 用電。待機仍保留 0.16 kW 基本用電。',
    pump: '節能可減少 30% 冷氣用電，關閉會停用整天。',
    battery: '自用優先可隨時供電。尖峰放電只在 ' + peak + '供電，至少保留 ' + (settings.reserve ?? 10) + '% 電量。',
    grid: '目前每度買 ' + now.price + ' 元，賣 ' + prices.sell + ' 元。尖峰時段為 ' + peak + '。',
  }
  return (
    <section className="fl-control" aria-label={names[current] + '設定'}>
      <h3>
        {current === 'ev' ? '電動車充電時段' : names[current] + (current === 'grid' ? '計費方式' : '設定')}
        <small>{current === 'ev' ? '切換時段看試算' : '下方金額為' + span(settings) + '差額'}</small>
      </h3>
      {current === 'ev' ? (
        <Charging {...props} />
      ) : (
        <>
          <div className="fl-modes" role="group" aria-label={names[current] + '模式'}>
            {choices[current].map((name, i) => {
              const option = { ...settings, [current]: i }
              return (
                <button key={name} aria-pressed={settings[current] === i} onClick={() => change(option)}>
                  {name}
                  <small>
                    {settings[current] === i ? '使用中' : delta(statement(day(option)).cost - summary.cost)}
                  </small>
                </button>
              )
            })}
          </div>
          <p>{hints[current]}</p>
        </>
      )}
    </section>
  )
}

export function Comparison({ summary, settings }: { summary: typeof reference; settings: Settings }) {
  const across = horizon(settings) === 48
  const baseline = across ? statement(day(initial, 24, 48)) : reference
  const diff = baseline.cost - summary.cost
  const fields = {
    load: '全屋用電',
    ev: '充電度數',
    solar: '太陽能發電',
    bought: '買電',
    sold: '賣電',
    purchases: '買電費用',
    income: '賣電收入',
    cost: '淨支出',
  }
  const start = chargeStart(settings)
  return (
    <section className="fl-compare">
      <h2>{span(settings)}電費比較</h2>
      <div className="fl-result">
        <span>
          {Math.abs(diff) < 0.005 ? '與原設定相同' : (across ? '兩日' : '一天') + (diff > 0 ? '省下' : '增加')}
        </span>
        <strong>NT$ {dollars(diff)}</strong>
      </div>
      <table>
        <thead>
          <tr>
            <th>項目</th>
            <th>原設定</th>
            <th>目前</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <th>車位充電</th>
            <td>{period(11)}</td>
            <td>{start === null ? (needs(settings).wanted ? '暫停' : '已達標') : period(start, settings)}</td>
          </tr>
          {(Object.keys(fields) as (keyof typeof fields)[]).map((k) => {
            const price = k === 'purchases' || k === 'income' || k === 'cost'
            const number = (v: number) => (price ? v.toFixed(2) : kw(v))
            return (
              <tr key={k}>
                <th>
                  {fields[k]} <small>（{price ? '元' : '度'}）</small>
                </th>
                <td>{number(baseline[k])}</td>
                <td>{number(summary[k])}</td>
              </tr>
            )
          })}
        </tbody>
      </table>
      <p>
        買電費用扣掉賣電收入就是淨支出。負數表示當天有淨收入。兩組家用儲能皆從 40% 電量開始，以相同日照試算。
        {across && '每組只充一趟，儲能跨午夜延續。'}
      </p>
    </section>
  )
}
