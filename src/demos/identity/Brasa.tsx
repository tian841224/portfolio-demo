import { useState } from 'react'
import { Choices, Reveal, Select, Site, Wordmark, photo, price, scrollTo, useDays, useDemoDialog } from './shared.tsx'
import './brasa.css'

const menus = [
  { name: '炭火晚餐', fee: 2280, art: 'chef', alt: '主廚在開放式廚房為晚餐擺盤',
    courses: ['番茄清湯・羅勒油', '炭烤小卷・白豆泥', '熟成肋眼・黑蒜肉汁', '煙燻海鹽焦糖布丁'] },
  { name: '田園晚餐', fee: 1680, art: 'table', alt: '餐桌上的季節料理與搭餐葡萄酒',
    courses: ['青豆冷湯・薄荷', '直火茭白筍・檸檬皮', '爐烤牛肝菌・薏仁燉飯', '炙燒鳳梨與椰子雪酪'] },
]
const seats = ['1 位', '2 位', '3 位', '4 位', '5 位', '6 位']
const times = ['17:30', '18:30', '20:00']

export default function Brasa() {
  const days = useDays(1)
  const [menu, setMenu] = useState(0)
  const [day, setDay] = useState(0)
  const [party, setParty] = useState(1)
  const [time, setTime] = useState(1)
  const { openDialog, dialogElement } = useDemoDialog('bg-[#59231e] text-white', 'text-[#59231e]')
  const selected = menus[menu]
  const total = price(selected.fee * (party + 1))
  return (
    <Site brand="brasa" note="炭室台北店　週二至週日 17:30 – 22:30">
      <header>
        <nav aria-label="炭室導覽">
          <Wordmark brand="brasa" />
          <button onClick={() => scrollTo('brasa-menu')}>當季菜單</button>
          <button onClick={() => scrollTo('brasa-book')}>線上訂位 ↗</button>
        </nav>
        <div className="brasa-hero">
          <div>
            <small>TAIPEI　✦　WOOD FIRE KITCHEN</small>
            <h1>炭室<em>Brasa</em></h1>
            <p>一爐龍眼木，慢烤今晚的山海。</p>
            <button onClick={() => scrollTo('brasa-menu')}>翻開菜單　↓</button>
          </div>
          <figure><img src={photo('brasa','fire')} alt="炭烤後切片的熟成牛排" fetchPriority="high" /></figure>
        </div>
      </header>
      <main>
        <section id="brasa-menu">
          <img key={selected.art} className="id-switch" loading="lazy" src={photo('brasa', selected.art)} alt={selected.alt} />
          <Reveal>
            <small>THE TASTING MENU</small>
            <h2>今晚的四道菜</h2>
            <Choices label="選擇套餐" value={menu} onChange={setMenu} options={menus.map(m => m.name)} />
            <ol key={menu} className="id-switch">
              {selected.courses.map((dish, i) => <li key={dish}><i>0{i+1}</i>{dish}</li>)}
            </ol>
            <button className="brasa-action" onClick={() => scrollTo('brasa-book')}>預訂此套餐　{price(selected.fee)} / 位</button>
          </Reveal>
        </section>
        <section id="brasa-book">
          <img loading="lazy" src={photo('brasa','cellar')} alt="炭室內的木桌與長窗" />
          <div>
            <small>RESERVATIONS</small>
            <h2>留一桌給你</h2>
            <p>每週一店休，用餐時間兩小時。以下為示範席次。</p>
            <div className="brasa-fields">
              <Select label="用餐日期" value={day} onChange={setDay} options={days.map(d => d.label)} />
              <Select label="用餐人數" value={party} onChange={setParty} options={seats} />
              <Select label="入席時間" value={time} onChange={setTime} options={times} />
            </div>
            <p aria-live="polite">{selected.name}　×　{seats[party]}　／　{total}</p>
            <button className="brasa-action" onClick={e => openDialog(e,
              `${days[day].label} ${times[time]}，${seats[party]}。已選${selected.name}，合計 ${total}。此為模擬，未保留座位。`, '訂位預覽')}>確認訂位　↗</button>
          </div>
        </section>
      </main>
      {dialogElement}
    </Site>
  )
}
