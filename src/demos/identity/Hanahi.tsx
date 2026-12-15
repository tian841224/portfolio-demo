import { useState } from 'react'
import { Choices, Reveal, Select, Site, Wordmark, photo, price, scrollTo, useDays, useDemoDialog } from './shared.tsx'
import './hanahi.css'

const collection = [
  { title: '暮粉', en: 'Rosé', art: 'rose', hue: '#bf7377', detail: '豆沙玫瑰、蜜桃康乃馨，搭一條柔軟的裸粉緞帶。' },
  { title: '朝陽', en: 'Soleil', art: 'sun', hue: '#eeaf50', detail: '香檳橘與淡黃交錯，留幾片清新的綠葉在花束邊緣。' },
  { title: '莓果', en: 'Cassis', art: 'berry', hue: '#6a2947', detail: '深紫與酒紅花朵之間，點綴小朵奶白與霧綠枝葉。' },
]
const sizes = [{ name: '小束', fee: 980 }, { name: '經典', fee: 1680 }, { name: '豐盛', fee: 2480 }]
const notes = ['生日快樂，願你日日有花。', '謝謝你，陪我度過這段日子。', '想把路上看見的春天送給你。']

export default function Hanahi() {
  const [style, setStyle] = useState(0)
  const [size, setSize] = useState(1)
  const [note, setNote] = useState(0)
  const [date, setDate] = useState(0)
  const days = useDays(2).slice(1)
  const bouquet = collection[style]
  const { openDialog, dialogElement } = useDemoDialog('bg-[#713044] text-white', 'text-[#713044]')
  return (
    <Site brand="hanahi" note="枝日花室　台南中西區　週二休息">
      <header>
        <nav aria-label="枝日導覽">
          <Wordmark brand="hanahi" />
          <button onClick={() => scrollTo('hanahi-story')}>關於花室</button>
          <button onClick={() => scrollTo('hanahi-card')}>挑選花禮　↗</button>
        </nav>
        <div className="hanahi-cover">
          <img src={photo('hanahi','rose')} alt="粉色玫瑰與柔軟緞帶" fetchPriority="high" />
          <div>
            <small>枝 日 花 室　·　TAINAN</small>
            <h1>Flowers<br /><i>for you</i></h1>
            <p>把沒說出口的話，紮成一束。</p>
            <button onClick={() => scrollTo('hanahi-card')}>設計一束花　↓</button>
          </div>
          <img src={photo('hanahi','petals')} alt="淺粉色花瓣層層綻開" />
        </div>
      </header>
      <main>
        <section id="hanahi-card">
          <div className="hanahi-preview">
            <img key={style} className="id-switch" src={photo('hanahi',bouquet.art)} alt={bouquet.title + '花束'} loading="lazy" />
            <div aria-live="polite"><i>To you,</i><p>{notes[note]}</p><i>Hanahi</i></div>
          </div>
          <div>
            <small>BUILD YOUR BOUQUET</small>
            <h2>花禮選製</h2>
            <h3>01　花色　/　{bouquet.title} {bouquet.en}</h3>
            <div className="hanahi-hues" role="group" aria-label="花束色系">
              {collection.map((item,i) => <button key={item.art} aria-label={item.title} aria-pressed={style === i}
                style={{ background: item.hue }} onClick={() => setStyle(i)} />)}
            </div>
            <p>{bouquet.detail}</p>
            <h3>02　花束尺寸</h3>
            <Choices label="花束尺寸" options={sizes.map(s => s.name)} value={size} onChange={setSize} />
            <Select label="03　挑一句卡片祝福" value={note} options={notes} onChange={setNote} />
            <Select label="04　到店取花日" value={date} options={days.map(d => d.label)} onChange={setDate} />
            <button className="hanahi-order" onClick={e => openDialog(e,
              `${bouquet.title}・${sizes[size].name}，${price(sizes[size].fee)}。${days[date].label} 到店取花。卡片寫著「${notes[note]}」僅供預覽，未送單。`, '花禮預覽')}>
              預覽取花單　/　{price(sizes[size].fee)}
            </button>
          </div>
        </section>
        <Reveal>
          <section id="hanahi-story">
            <div><small>THE FLOWER ROOM</small><h2>在巷裡，等花醒來。</h2>
              <p>早上六點去花市，回來剪枝、換水，等每一枝花舒展。我們照著你挑的色調，用當天最有精神的花材紮束。</p>
              <p>花室開放取件時間　12:00 – 18:00</p>
            </div>
            <img loading="lazy" src={photo('hanahi','florist')} alt="花藝師在窗邊整理花材" />
          </section>
        </Reveal>
      </main>
      {dialogElement}
    </Site>
  )
}
