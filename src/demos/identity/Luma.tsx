import { useState } from 'react'
import { Reveal, Select, Site, Wordmark, photo, price, scrollTo, useDays, useDemoDialog } from './shared.tsx'
import './luma.css'

const rooms = [
  { name: '潮聲雙人房', art: 'ocean', area: 14, max: 2, rate: 6800, detail: '落地弧窗正對海面。拉開窗簾，就能從床邊看清晨的第一道光。' },
  { name: '樹影雙人房', art: 'garden', area: 11, max: 2, rate: 4800, detail: '木窗外是棕櫚樹與中庭，適合讀書、午睡，或是安靜工作一陣。' },
  { name: '暖木家庭套房', art: 'suite', area: 22, max: 4, rate: 9200, detail: '臥房外另有獨立起居空間，可加兩床。房價已包含全體住客的早餐與加床。' },
]
const nights = ['1 晚', '2 晚', '3 晚', '4 晚', '5 晚']

export default function Luma() {
  const days = useDays()
  const [start, setStart] = useState(0)
  const [n, setN] = useState(1)
  const [guests, setGuests] = useState(1)
  const [room, setRoom] = useState(0)
  const selected = rooms[room]
  const total = price(selected.rate * (n + 1))
  const { openDialog, dialogElement } = useDemoDialog('bg-[#164846] text-white', 'text-[#164846]')
  const period = days[start].label + ' 至 ' + days[start + n + 1].label
  return (
    <Site brand="luma" note="澄隅海岸旅宿　入住 15:00　退房 11:00">
      <header>
        <img src={photo('luma', 'terrace')} alt="面向大海的露台、泳池與棕櫚樹" fetchPriority="high" />
        <nav aria-label="澄隅導覽">
          <Wordmark brand="luma" />
          <button onClick={() => scrollTo('luma-rooms')}>海岸客房</button>
          <button onClick={() => scrollTo('luma-day')}>島上日常</button>
          <button onClick={() => scrollTo('luma-search')}>預訂住宿</button>
        </nav>
        <div className="luma-title">
          <p>LUMA　/　ISLAND RETREAT</p>
          <h1>醒來，海就在這裡。</h1>
          <button onClick={() => scrollTo('luma-search')}>探索澄隅　↓</button>
        </div>
      </header>
      <main>
        <div id="luma-search">
          <Select label="入住日期" options={days.slice(0, 9).map(d => d.label)} value={start} onChange={setStart} />
          <Select label="住宿晚數" options={nights} value={n} onChange={setN} />
          <Select label="入住人數" options={['1 人','2 人','3 人','4 人']} value={guests} onChange={value => {
            setGuests(value)
            if (value >= selected.max) setRoom(rooms.findIndex(item => item.max > value))
          }} />
          <button className="luma-book" onClick={() => scrollTo('luma-rooms')}>查看房價　↘</button>
        </div>
        <section id="luma-rooms">
          <div>
            <p>01　/　THE ROOMS</p>
            <h2>在海邊住幾晚</h2>
            {rooms.map((r,i) => <button key={r.art} disabled={r.max <= guests} aria-pressed={i === room} onClick={() => setRoom(i)}>
              {r.name}<small>{r.max <= guests ? '限 2 人' : price(r.rate) + ' / 晚'}</small>
            </button>)}
            <p className="luma-note">{period}，共 {guests + 1} 人。房價含早餐與服務費。</p>
            <button onClick={() => scrollTo('luma-search')}>修改日期與人數 ↑</button>
          </div>
          <div aria-live="polite">
            <img className="id-switch" key={room} src={photo('luma',selected.art)} alt={selected.name} loading="lazy" />
            <h3>{selected.name}　·　{selected.area} 坪</h3>
            <p>{selected.detail}</p>
            <button className="luma-book" onClick={e => openDialog(e,
              `${selected.name}，${period}。共 ${guests+1} 人，${n+1} 晚 ${total}。僅供體驗，不會保留房間或收費。`, '住宿預覽')}>預訂 {n+1} 晚　{total}</button>
          </div>
        </section>
        <Reveal>
          <section id="luma-day">
            <img src={photo('luma','shore')} loading="lazy" alt="清晨海邊的浪花" />
            <div><p>02　/　SLOW MORNINGS</p><h2>日出前的沙灘</h2>
              <p>早上六點，在露台取一壺冰茶。沿著木棧道走三分鐘，就能赤腳走進潮間帶。回程的早餐桌上，已準備好當季水果與熱麵包。</p>
            </div>
          </section>
        </Reveal>
      </main>
      {dialogElement}
    </Site>
  )
}
