import { useState } from 'react'
import { scrollTo } from '../shared.tsx'
import { imagePath } from './catalog.tsx'
import { money } from './commerce.ts'
import { Icon, ProductDetail } from './Controls.tsx'
import type { ShopProps } from './useShop.ts'

function Hiyori({ s }: ShopProps) {
  return (
    <section className="hy-feature">
      <div className="hy-image">
        <img alt="早餐的藍白亞麻巾、咖啡組、陶杯與藍邊餐盤" fetchPriority="high" src={imagePath('hiyori', 'cover')} />
        {[[0,69,35],[1,57,76],[2,86,86],[3,28,67]].map(([i,x,y]) =>
          <button key={i} style={{ left: x + '%', top: y + '%' }} onClick={() => s.view(s.items[i])}
            aria-label={'選購 ' + s.items[i].name} title={s.items[i].name}><Icon name="plus" size={17} /></button>)}
      </div>
      <div className="hy-text">
        <small>生活特集　/　VOL. 01</small>
        <h1>早晨，<br />從餐桌開始。</h1>
        <p>為自己磨一杯咖啡，烤一片厚吐司。<br />在日光移過桌面之前，慢慢吃頓早餐。</p>
        <button className="sh-link" onClick={() => s.browse('餐桌')}>逛逛餐桌器物 <Icon name="arrow" /></button>
      </div>
      <p className="hy-caption">圖中選物　<span>點選 ＋ 查看單品</span></p>
    </section>
  )
}

function Eclat({ s }: ShopProps) {
  const [index, setIndex] = useState(0)
  const series = [
    { title: 'Perle', label: '珍珠系列', text: '一顆珍珠，沿著銀弧落在耳際。', photo: 'cover', alt: '佩戴銀色珍珠耳環的模特兒', item: 0 },
    { title: 'Vague', label: '潮汐系列', text: '以一圈純銀，記下潮水的起伏。', photo: '5', alt: '純銀波紋戒', item: 4 },
    { title: 'Lune', label: '月相系列', text: '細小的珠光，繞過鎖骨之間。', photo: '6', alt: '細珍珠短鍊', item: 5 },
  ]
  const current = series[index]
  return (
    <section className="ec-feature">
      <img key={index} fetchPriority="high" src={imagePath('eclat', current.photo)} alt={current.alt} />
      <div className="ec-letter">
        <div key={index} aria-live="polite">
          <small>COLLECTION　/　0{index + 1}</small>
          <h1>{current.title}</h1>
          <p>{current.label}　｜　{current.text}</p>
          <button className="sh-link" onClick={() => s.view(s.items[current.item])}>探索作品 <Icon name="arrow" /></button>
        </div>
        <div className="ec-index">
          <button aria-label="上一個系列" onClick={() => setIndex((index + 2) % 3)}><Icon name="back" /></button>
          <span>0{index+1}　/　03</span>
          <button aria-label="下一個系列" onClick={() => setIndex((index + 1) % 3)}><Icon name="arrow" /></button>
        </div>
      </div>
    </section>
  )
}

function Shift({ s }: ShopProps) {
  const [look, setLook] = useState(0)
  const piece = s.items[look]
  return (
    <section className="sf-feature">
      <div className="sf-cover">
        <img fetchPriority="high" src={imagePath('shift','cover')} alt="身穿電光藍滾邊風衣與短版黑色夾克的兩位模特兒" />
        <div>
          <h1>OFF<br />TRACK<span>.</span></h1>
          <button onClick={() => s.browse('外套')}>新季外套 <Icon name="arrow" /></button>
        </div>
      </div>
      <div className="sf-pick">
        <div><span>SHOP THE LOOK</span><span>0{look + 1} / 02</span></div>
        <button className="sf-item" onClick={() => s.view(piece)}>
          <img key={piece.id} src={imagePath('shift',piece.id)} alt={piece.name} />
          <strong>{piece.en}</strong><span>{piece.name}　{money(piece.variants[0].price)}</span>
        </button>
        <div className="sf-switch">
          <button aria-pressed={look === 0} onClick={() => setLook(0)}>LOOK 01</button>
          <button aria-pressed={look === 1} onClick={() => setLook(1)}>LOOK 02</button>
        </div>
      </div>
    </section>
  )
}

function Grid({ s }: ShopProps) {
  const [slide, setSlide] = useState(0)
  const features = [
    { item: s.items[0], copy: '無刻鍵帽・三模連線・75% 配列', label: '桌面裝備', model: 'K75', photo: 'cover', alt: '藍色桌面上的無刻機械鍵盤與無線滑鼠' },
    { item: s.items[2], copy: '旋轉耳罩・雙模聆聽・可選降噪版', label: '個人音訊', model: 'H8', photo: '3', alt: '霧黑無線耳罩耳機' },
    { item: s.items[4], copy: 'HDMI 輸出・讀卡・USB 資料傳輸', label: '移動辦公', model: 'LINK', photo: '5', alt: '銀色 USB-C 多功能擴充座' },
  ]
  const { item, copy, model, photo, alt } = features[slide]
  const range = s.priceRange(item)
  return (
    <section className="gd-feature" aria-label="本期主打">
      <div className={'gd-banner gd-slide-' + slide}>
        <img key={photo} alt={alt} src={imagePath('grid', photo)} fetchPriority="high" />
        <div aria-live="polite">
          <small>GRID　 /　 PRODUCT 0{slide + 1}</small>
          <h1>{model}<span>{item.name.slice(model.length)}</span></h1>
          <p>{copy}</p>
          <button onClick={() => s.view(item)}>
            {range ? money(range.min) + (range.min !== range.max ? ' 起' : '') : '已售完'}　查看商品 <Icon name="arrow" size={18} />
          </button>
        </div>
      </div>
      <div className="gd-switch" role="group" aria-label="切換主打商品">
        {features.map(({ item, label, model }, i) => (
          <button key={item.id} aria-pressed={slide === i} onClick={() => setSlide(i)}>
            <b>0{i+1}</b>{label}<span>{model}</span>
          </button>
        ))}
      </div>
    </section>
  )
}

function Rove({ s }: ShopProps) {
  const item = s.caseColor
  return (
    <>
      <section className="rv-feature">
        <img src={imagePath('rove','cover')} fetchPriority="high" alt="站在海邊白牆前的深松綠旅行箱" />
        <div>
          <small>ROVE　/　TRANSIT 01</small>
          <h1>Pack less.<br />Go further.</h1>
          <p>輕裝上路，走得更遠。</p>
          <button className="sh-primary" onClick={() => scrollTo('rv-buy')}>選擇旅行箱 <Icon name="arrow" /></button>
        </div>
      </section>
      <section className="rv-buy" id="rv-buy">
        <img key={item.id} loading="lazy" src={imagePath('rove',item.id)} alt={item.name} />
        <ProductDetail inline item={item} s={s} />
      </section>
      <section className="rv-detail">
        <img loading="lazy" src={imagePath('rove','detail')} alt="箱體直紋、提把與拉鍊的近照" />
        <div>
          <small>DESIGN NOTES　/　01</small>
          <h2>為轉身的瞬間設計。</h2>
          <p>從月台到石板街，四組雙輪隨著腳步轉向。把手收進箱頂的凹槽，放上行李架時，兩側都留有好握的位置。</p>
        </div>
      </section>
    </>
  )
}

export const campaigns = { hiyori: Hiyori, eclat: Eclat, shift: Shift, grid: Grid, rove: Rove }
