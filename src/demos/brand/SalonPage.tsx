import { MotionConfig } from 'motion/react'
import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router'
import { Showcase, Team } from './effects.tsx'
import { Journal, Reviews, Values } from './sections.tsx'
import { Contact, Reveal, scrollTo } from '../shared.tsx'
import { Arrow, atelier, photo, SectionTitle, Signature } from './shared.tsx'
import '@fontsource/noto-serif-tc/400.css'
import './atelier.css'
import './refine.css'

const categories = [
  { name: '髮型', en: 'Hair', note: '依髮流調整層次，保留自然好整理的弧度。含諮詢、洗護、剪裁與居家整理教學。', price: '90 分鐘 ｜ NT$ 1,800 起', photo: 'hair.webp', alt: '深棕色長髮披在肩後，髮尾帶著柔和的波浪' },
  { name: '護膚', en: 'Skin', note: '先了解最近的膚況，再選擇溫和清潔、濕敷和保濕護理。', price: '75 分鐘 ｜ NT$ 2,600 起', photo: 'cleanse.webp', alt: '美容師以化妝棉輕拭客人臉頰' },
  { name: '身體', en: 'Body', note: '從喜歡的香氣開始，選擇溫熱的植物油或熱石，依你的感受調整力道。', price: '90 分鐘 ｜ NT$ 3,200 起', photo: 'body.webp', alt: '芳療師從白毛巾上拿起一顆濕潤的黑色熱石' },
]

const slides = [
  { art: 'muse', alt: '設計師用白色細齒梳整理顧客後頸微濕的黑色短髮', label: 'Hair  ·  Skin  ·  Body', first: '留一點白，', second: '給自己。', target: 'care', action: '探索護理項目' },
  { art: 'space', alt: '枝葉的光影落在鏡台和深棕色沙龍椅上', label: 'Our private salon', first: '光影之間，', second: '自在停留。', target: 'intro', action: '走進霧白' },
  { art: 'oil', alt: '琥珀色瓶口上方的玻璃滴管，尖端凝著金色精華油', label: 'The ritual', first: '從一滴油，', second: '慢慢放鬆。', target: 'contact', action: '探訪霧白' },
]

const links = [['intro', '關於霧白'], ['care', '護理項目'], ['team', '專業團隊'], ['journal', '美學專欄']]
const footerLinks = [['intro', '介紹'], ['team', '團隊'], ['reviews', '顧客回饋'], ['journal', '美學專欄'], ['contact', '聯絡方式']]

function Cover() {
  const [index, setIndex] = useState(0)
  const [menu, setMenu] = useState(false)
  const slide = slides[index]
  const visit = (target: string) => {
    setMenu(false)
    scrollTo(target)
  }

  return (
    <header className="atelier-hero" onKeyDown={e => { if (e.key === 'Escape') setMenu(false) }}>
      <div className="atelier-window">
      {slides.map(({ art, alt }, i) =>
        <img key={art} data-art={art} src={atelier(art)} alt={alt} aria-hidden={index !== i} fetchPriority={i ? 'low' : 'high'}
          className={'atelier-backdrop ' + (index === i ? 'is-visible' : '')} />)}
      </div>
      <div className="atelier-bar">
        <Signature />
        <nav aria-label="主選單" id="atelier-menu" className={menu ? 'is-open' : ''}>
          {links.map(([id, text]) => <button key={id} onClick={() => visit(id)}>{text}</button>)}
        </nav>
        <button className="atelier-visit" onClick={() => visit('contact')}>聯絡我們 <Arrow angle={-40} /></button>
        <button className="atelier-menu-toggle" aria-controls="atelier-menu" aria-expanded={menu} aria-label="切換選單" onClick={() => setMenu(!menu)}>
          <svg width="24" height="24" aria-hidden="true" stroke="currentColor"><path d={menu ? 'M4 4L20 20M4 20L20 4' : 'M0 8H24M0 16H24'} /></svg>
        </button>
      </div>
      <div className="atelier-caption" aria-live="polite">
        <div key={index}>
          <p className="atelier-label">{slide.label}</p>
          <h1>{slide.first}<br />{slide.second}</h1>
        </div>
        <p className="atelier-local">台北大安　／　私人護理空間</p>
        <button className="atelier-line" onClick={() => visit(slide.target)}>{slide.action} <Arrow /></button>
      </div>
      <div className="atelier-pages">
        <button className="atelier-scroll" aria-label="往下看介紹" onClick={() => visit('intro')}><Arrow angle={90} />Scroll</button>
        <span>0{index + 1}</span>
        <div className="atelier-progress"><i style={{ transform: 'translateX(' + index * 100 + '%)' }} /></div>
        <span>03</span>
        <button className="atelier-circle" aria-label="上一張主視覺" onClick={() => setIndex((index + slides.length - 1) % slides.length)}><Arrow angle={180} /></button>
        <button className="atelier-circle" aria-label="下一張主視覺" onClick={() => setIndex((index + 1) % slides.length)}><Arrow /></button>
      </div>
    </header>
  )
}

export default function SalonPage() {
  const { state } = useLocation()
  const home = { pathname: '/', search: state?.portalSearch }
  const [map, setMap] = useState(false)
  useEffect(() => { document.documentElement.scrollTop = 0 }, [])

  return (
    <MotionConfig reducedMotion="user">
      <div className="atelier">
        <Cover />
        <main className="atelier-paper">
          <section id="intro" className="atelier-wrap atelier-split">
            <Reveal className="atelier-space">
              <img src={photo('room.webp')} alt="透過半開的木門，日光照在護理床和摺好的白毛巾上" loading="lazy" />
              <em>Taipei, Da’an</em>
            </Reveal>
            <Reveal>
              <SectionTitle en="The atelier">服務介紹</SectionTitle>
              <p className="atelier-quote">坐下來，先喝一杯茶。</p>
              <p className="atelier-text">在台北大安一隅，我們為髮型、肌膚與身體護理留出安靜的空間。每個時段只接待少數客人，從第一次對話到最後的整理，都由同一位夥伴陪你。</p>
              <button className="atelier-line" onClick={() => scrollTo('care')}>了解更多 <Arrow /></button>
            </Reveal>
          </section>

          <section id="care" className="atelier-wrap">
            <SectionTitle en="Our rituals">護理項目</SectionTitle>
            <div className="atelier-services">
              {categories.map((category, index) => (
                <Reveal key={category.name} delay={index * .1}>
                  <div className="atelier-service">
                    <span className="atelier-index" aria-hidden="true">0{index + 1}</span>
                    <div><img data-art={category.en} src={photo(category.photo)} alt={category.alt} loading="lazy" /></div>
                    <h3>{category.name} <em>{category.en}</em></h3>
                    <p>{category.price}</p>
                    <p className="atelier-note">{category.note}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </section>
          <Showcase />
          <Team />
          <Reviews />
          <Values />
          <Journal />

          <section id="contact" className="atelier-wrap atelier-split">
            <Reveal>
              <SectionTitle en="Visit us">聯絡我們</SectionTitle>
              <p className="atelier-quote">留一段時間給自己。</p>
              <Contact brand="atelier" address="台北市大安區示範路 18 號" note="週二至週日 11:00–20:00" />
              <button className="atelier-line" aria-expanded={map} onClick={() => setMap(!map)}>{map ? '收起地圖' : '查看區域地圖'} <Arrow /></button>
            </Reveal>
            {map ? (
              <iframe title="店家位置地圖" referrerPolicy="no-referrer-when-downgrade"
                src={'https://www.google.com/maps?q=' + encodeURIComponent('台北市大安區') + '&z=15&output=embed'} />
            ) : <img src={atelier('space')} alt="霧白沙龍靠窗的座位與木質鏡台" loading="lazy" />}
          </section>
          <footer>
            <Signature />
            <nav aria-label="頁尾選單">
              {footerLinks.map(([id, label]) => <button key={id} onClick={() => scrollTo(id)}>{label}</button>)}
            </nav>
            <Link to={home} state={state?.portalSearch !== undefined ? { focusDemo: "salon-01" } : null}>返回展示中心</Link>
            <small>霧白 ATELIER（示範品牌）</small>
          </footer>
        </main>
      </div>
    </MotionConfig>
  )
}
