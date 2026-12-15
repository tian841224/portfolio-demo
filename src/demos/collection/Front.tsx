import { useState } from 'react'
import { scrollTo } from '../shared.tsx'
import { photo, type Brand } from './catalog.ts'
import { Wordmark } from './Preview.tsx'
import { stories } from './stories.ts'
import { readings } from './reading.ts'

type Props = { brand: Brand }

function Cover({ brand: { slug } }: Props) {
  const [detail, showDetail] = useState(false)
  const scene = detail ? 'detail' : 'cover'
  const gallery = slug === 'helios' || slug === 'form' || slug === 'reel'
  return (
    <figure className="ed-visual">
      <img key={scene} alt={stories[slug][scene]} src={photo(slug, scene)} fetchPriority="high" />
      {gallery && <button aria-label="切換情境照" onClick={() => showDetail(!detail)}>
        {detail ? '02' : '01'} / 02　→
      </button>}
    </figure>
  )
}

// 首頁索引與正文取自同一組資料，點擊可直接閱讀指定的一段。
function Index({ brand: { slug } }: Props) {
  return <ul className="ed-shortcuts">
    {readings[slug].entries.map(([label, title], i) => (
      <li key={title}><button onClick={() => scrollTo('entry-' + i)}>
        <b>{label}</b><span>{title}</span><i aria-hidden>↘</i>
      </button></li>
    ))}
  </ul>
}

function Stage({ brand }: Props) {
  const { slug, mark } = brand
  const { title, subject, place, series, detail, chapters } = stories[slug]
  const picture = <Cover brand={brand} />
  const inset = <img className="ed-inset" alt={detail} src={photo(slug, 'detail')} />
  const index = <Index brand={brand} />
  const headline = <h1>{title}</h1>
  const issue = <p className="ed-issue">{series}</p>
  const signature = <p className="ed-signature">{subject}</p>
  const mast = <div aria-hidden="true" className="ed-mast">{mark}</div>
  const byline = <div className="ed-byline">{issue}{headline}{signature}</div>
  const read = (text: string, section = 'story') =>
    <button className="ed-read" onClick={() => scrollTo(section)}>{text}<span aria-hidden>↘</span></button>

  switch (slug) {
    case 'rill':
      return <div className="ed-stage cafe-spread">
        <div>{byline}{read('認識我們的豆子', 'guide')}</div>
        {picture}<small>柳川畔的烘豆室　／　{place}</small>
      </div>
    case 'levain':
      return <div className="ed-stage bakery">
        {mast}{picture}<div>{issue}{headline}{index}<small>週三至週日　／　{place}</small></div>
      </div>
    case 'nagi':
      return <div className="ed-stage counter">{picture}{byline}<small>一ノ席　17:30　　二ノ席　20:00</small></div>
    case 'rouge':
      return <div className="ed-stage nightclub">
        {issue}{picture}<div>{headline}<small>{place}　／　WED – SUN　19:00</small>{read('翻開酒單', 'guide')}</div>
      </div>
    case 'soma':
      return <div className="ed-stage practice">{byline}{picture}{index}</div>
    case 'crux':
      return <div className="ed-stage walls">{picture}<div>{byline}{read('第一次上牆', 'info')}</div>{index}</div>
    case 'velo':
      return <div className="ed-stage peloton">{picture}<div>{issue}{headline}<p>{place}　／　週末 05:45 集合</p></div>{index}</div>
    case 'tide':
      return <div className="ed-stage wave">
        {picture}<div>{issue}{headline}</div><p>{place}　／　小班衝浪課　120 min</p>{read('從岸上開始', 'guide')}
      </div>
    case 'axis':
      return <div className="ed-stage chambers">
        <div>{issue}{headline}</div><div>{signature}<p>合約、授權與日常營運</p>{read('服務範圍', 'guide')}</div>{picture}
      </div>
    case 'helios':
      return <div className="ed-stage energy">{picture}{byline}{index}</div>
    case 'relay':
      return <div className="ed-stage ports">
        {byline}{picture}<div className="ed-network"><b>KHH　高雄港</b>{index}</div>
      </div>
    case 'desk':
      return <div className="ed-stage office">
        <div>{issue}{headline}{read('逛逛二樓', 'guide')}</div>{picture}{inset}<small>{place}　／　長桌・安靜席・會議室</small>
      </div>
    case 'hours':
      return <div className="ed-stage dial">
        {picture}<div>{issue}{headline}{read('走進機芯', 'guide')}</div><small>36 mm　 /　 AUTOMATIC　 /　 42 h</small>
      </div>
    case 'form':
      return <div className="ed-stage furniture">
        {picture}<div>{byline}<p>W 56　D 53　H 76 cm</p>{read('尺寸與保養', 'info')}</div>
      </div>
    case 'scent':
      return <div className="ed-stage perfume">{picture}<div>{byline}{index}</div></div>
    case 'layer':
      return <div className="ed-stage fashion">{picture}{inset}{mast}<div>{headline}{read(series, 'guide')}</div></div>
    case 'muse':
      return <div className="ed-stage exhibition">
        {mast}<div>{issue}{headline}{read('每日 14:00　中庭導覽', 'info')}</div>{picture}{index}
      </div>
    case 'blue':
      return <div className="ed-stage jazz">
        {picture}<div><small>LIVE　／　{place}　／　19:15 開門</small>{issue}{headline}{index}</div>
      </div>
    case 'folio':
      return <div className="ed-stage bookshop">{byline}{picture}<div className="bookplate">{inset}<p>{place}<br />週三至週日<br />13:00 – 20:00</p></div></div>
    case 'clay':
      return <div className="ed-stage pottery">{picture}{byline}{inset}<small>{place}　／　手心裡的一件器物</small></div>
    case 'reel':
      return <div className="ed-stage screenings">
        <div>{issue}{headline}</div>
        {picture}
        <div className="showtimes">{chapters.map(([name], i) =>
          <button key={name} onClick={() => scrollTo('chapter-' + i)}>
            <b>{i ? '19:00' : '14:00'}</b><span>{name}</span><small>{i ? '112' : '96'} min　↘</small>
          </button>)}</div>
      </div>
    case 'ridge':
      return <div className="ed-stage summit">{picture}{byline}<div className="trail-index"><small>南投・仁愛　／　路線與時長</small>{index}</div></div>
    case 'sail':
      return <div className="ed-stage sailing">
        {picture}<div>{byline}{read('15:00　從馬公出發', 'guide')}</div>
      </div>
    case 'dawn':
      return <div className="ed-stage postcard"><div>{issue}{headline}{signature}</div>{picture}<small>LUYE　／　{place}　・　日出前半小時</small></div>
    case 'snow':
      return <div className="ed-stage piste">
        <div>{issue}{headline}</div>{picture}<div className="lift-hours"><small>首班纜車</small><b>08:30</b>{read('山腳資訊', 'info')}</div>{index}
      </div>
    case 'paws':
      return <div className="ed-stage puppy"><div>{byline}{read('依毛型看洗護', 'guide')}</div>{picture}{inset}</div>
    case 'vow':
      return <div className="ed-stage invitation"><div>{issue}{headline}<p>苗栗・三義　　花園證婚</p></div>{picture}</div>
    case 'still':
      return <div className="ed-stage contact-sheet">
        {picture}<div>{mast}{headline}<p>35 mm　／　{place}</p>{index}</div>
      </div>
    case 'note':
      return <div className="ed-stage piano">
        {signature}{picture}<div>{issue}{headline}{read('找到適合的第一堂課', 'guide')}</div>
      </div>
    case 'tea':
      return <div className="ed-stage mountain-tea">{byline}{picture}<p>{place}　／　茶席　十時・十四時</p></div>
  }
}

export function Front({ brand }: Props) {
  const { name, slug, features, guideTitle } = brand
  const { place } = stories[slug]
  return <header className="ed-hero">
    <nav aria-label={name}>
      <Wordmark brand={brand} />
      <span className="ed-location">{place}</span>
      <button className="ed-story-link" onClick={() => scrollTo('story')}>{features[0]}</button>
      <button onClick={() => scrollTo('guide')}>{guideTitle}</button>
      <button onClick={() => scrollTo('contact')}>聯絡資訊</button>
    </nav>
    <Stage brand={brand} />
  </header>
}
