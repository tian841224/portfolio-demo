import { useState } from 'react'
import { price, Select, useDays } from '../identity/shared.tsx'
import { Counter, Pick, Result } from './controls.tsx'

type Product = [name: string, cost: number]
interface Schedule {
  label: string
  options: Product[]
  times: string[]
  closed: number
  group?: boolean
}

const schedules = {
  nagi: { label: '板前套餐', options: [['季節握壽司', 1800], ['旬味割烹', 2800]], times: ['12:00', '18:00', '19:45'], closed: 1, group: true },
  soma: { label: '練習主題', options: [['伸展入門', 450], ['晨間流動', 550], ['深層放鬆', 500]], times: ['07:30', '09:00', '11:00'], closed: 2 },
  tide: { label: '衝浪程度', options: [['初次下水', 1600], ['進階轉向', 2200]], times: ['06:00', '09:30', '14:00'], closed: 3, group: true },
  clay: { label: '製作方式', options: [['捏一只小碗', 950], ['輪製花器', 1350]], times: ['10:30', '13:00', '15:30'], closed: 1, group: true },
  dawn: { label: '飛行方式', options: [['繫留體驗', 600], ['自由飛行', 9200]], times: ['05:00', '05:30', '06:00'], closed: 2, group: true },
  note: { label: '試聽內容', options: [['初階讀譜', 380], ['流行伴奏', 450], ['古典演奏', 500]], times: ['14:00', '17:00', '19:30'], closed: 0 },
} satisfies Record<string, Schedule>

export function Booking({ slug }: { slug: keyof typeof schedules }) {
  const { label, options, times, closed, group }: Schedule = schedules[slug]
  const days = useDays(closed)
  const [date, setDate] = useState(0)
  const [option, setOption] = useState(0)
  const [people, setPeople] = useState(0)
  const [slot, setSlot] = useState<number>()
  const sold = (date + option + people + 1) % times.length
  const active = slot ?? (sold === 0 ? 1 : 0)
  const [name, rate] = options[option]
  const total = price(rate * (people + 1))

  return <>
    <Pick label={label} options={options.map(([text, cost]) => text + ' ' + price(cost))} value={option}
      onChange={i => { setOption(i); setSlot(undefined) }} />
    <div className="ed-pair">
      <Select label="日期" options={days.map(day => day.label)} value={date} onChange={i => { setDate(i); setSlot(undefined) }} />
      {group && <Select label="人數" options={['1 人', '2 人', '3 人']} value={people} onChange={i => { setPeople(i); setSlot(undefined) }} />}
    </div>
    <div role="group" aria-label="可選時段" className="id-choices">
      {times.map((time, i) => <button key={time} aria-pressed={active === i} disabled={i === sold}
        onClick={() => setSlot(i)}>{time}{i === sold && ' 額滿'}</button>)}
    </div>
    <Result label={name + ' × ' + (people + 1)} value={total} submit="預覽預約"
      message={days[date].label + ' ' + times[active] + '，' + name + '，共 ' + (people + 1) + ' 人，' + total + '。未實際保留名額。'} />
  </>
}

export function Basket({ museum = false }: { museum?: boolean }) {
  const items: Product[] = museum ? [['全票', 360], ['學生票', 220], ['敬老票', 180]] :
    [['奶油可頌', 80], ['核桃酸種', 220], ['鹽之花奶油捲', 55]]
  const days = useDays(1)
  const [date, setDate] = useState(0)
  const [period, setPeriod] = useState(0)
  const [counts, setCounts] = useState([0, 0, 0])
  const count = counts.reduce((a, b) => a + b)
  const total = price(items.reduce((sum, [, cost], i) => sum + counts[i] * cost, 0))
  const summary = items.flatMap(([name], i) => counts[i] ? [name + ' × ' + counts[i]] : []).join('、')
  const periods = museum ? ['10:00 – 13:00', '13:00 – 17:00'] : ['08:00 – 11:00', '14:00 – 17:00']
  return <>
    <div className="ed-pair">
      <Select label={museum ? '參觀日' : '取貨日'} options={days.map(d => d.label)} value={date} onChange={setDate} />
      <Select label={museum ? '入場時間' : '取貨時間'} options={periods} value={period} onChange={setPeriod} />
    </div>
    <div>{items.map(([name, cost], index) => <div className="ed-row" key={name}>
      <div>{name} <small>{price(cost)}</small></div>
      <Counter label={name} value={counts[index]} max={6} onChange={value => setCounts(counts.map((n, i) => i === index ? value : n))} />
    </div>)}</div>
    <Result disabled={count === 0} label={count ? '合計 ' + count + (museum ? ' 張' : ' 件') : '請按 ＋ 選擇數量'}
      value={total} submit={museum ? '預覽入場券' : '預覽取貨單'}
      message={days[date].label + ' ' + periods[period] + '，' + summary + '，共 ' + total + '。'} />
  </>
}

export function Seats({ jazz = false }: { jazz?: boolean }) {
  const shows = jazz ? ['19:30 首場', '21:30 夜場'] : ['14:00 最後一班渡輪', '19:00 巷口燈還亮']
  const [show, setShow] = useState(0)
  const [chosen, setChosen] = useState<string[]>([])
  const unavailable = show === 0 ? ['A2', 'B3', 'C5'] : ['A4', 'B1', 'B5', 'C2']
  const total = price(chosen.length * (jazz ? 850 : 280))
  return <>
    <Pick label="演出場次" options={shows} value={show} onChange={i => { if (i !== show) setChosen([]); setShow(i) }} />
    <div className="ed-plan" role="group" aria-label="座位表">
      <div>{jazz ? '舞　台' : '銀　幕'}</div>
      {['A', 'B', 'C'].flatMap(row => [1, 2, 3, 4, 5].map(number => {
        const seat = row + number
        const active = chosen.includes(seat)
        const taken = unavailable.includes(seat)
        return <button key={seat} disabled={taken || (!active && chosen.length === 4)} aria-pressed={active}
          aria-label={seat + (taken ? ' 已售出' : '')}
          onClick={() => setChosen(active ? chosen.filter(s => s !== seat) : [...chosen, seat])}>{taken ? '×' : seat}</button>
      }))}
    </div>
    <small>× 已售出　每張 {price(jazz ? 850 : 280)}　每場最多 4 席</small>
    <Result disabled={!chosen.length} label={chosen.join('、') || '請點選座位'} value={total} submit="預覽票根"
      message={shows[show] + '，座位 ' + chosen.join('、') + '，共 ' + total + '。未實際購票。'} />
  </>
}
