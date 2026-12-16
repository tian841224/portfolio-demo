import { useContents } from '../shared.tsx'
import { jump } from '../WideView.tsx'
import { useState } from 'react'
import { Reveal, useShowroom, Site, photo, scrollTo } from './shared.tsx'
import './brasa.css'

const menus = [
  {
    name: '炭火晚餐',
    art: 'chef',
    alt: '主廚在開放式廚房為晚餐擺盤',
    note: '小卷來自東北角，離火後才淋上檸檬汁。接著換一盤厚切肋眼，配慢慢熬到濃稠的黑蒜肉汁，留半塊麵包剛好能把盤底抹乾淨。',
    courses: ['番茄清湯・羅勒油', '炭烤小卷・白豆泥', '熟成肋眼・黑蒜肉汁', '煙燻海鹽焦糖布丁'],
  },
  {
    name: '田園晚餐',
    art: 'table',
    alt: '餐桌上的季節料理與搭餐葡萄酒',
    note: '茭白筍連殼埋進餘燼，剝開時才聞得到藏在裡頭的甜。主菜把牛肝菌切成厚片炙烤，底下墊著吸飽菇汁的薏仁。',
    courses: ['青豆冷湯・薄荷', '直火茭白筍・檸檬皮', '爐烤牛肝菌・薏仁燉飯', '炙燒鳳梨與椰子雪酪'],
  },
]

const chapters = [
  ['site-top', '今晚的菜單', '17:30 — 22:30'],
  ['chapter', '從午後生火', '龍眼木與炭火'],
  ['dining-room', '長窗邊的晚餐', '走進炭室'],
  ['pairing', '配茶與食材', '金萱與炭焙烏龍'],
  ['contact', '晚餐時間與店址', '台北・大安'],
] as const

function Contents() {
  const { expanded, setExpanded, rail, trigger } = useContents()
  const go = (id: string) => {
    setExpanded(false)
    jump(id)
  }
  return (
    <nav className="brasa-rail" aria-label="炭室導覽" ref={rail}>
      <button
        className="rail-toggle"
        aria-controls="brasa-contents"
        aria-expanded={expanded}
        ref={trigger}
        onClick={() => setExpanded(!expanded)}
      >
        <svg width="24" height="12" stroke="currentColor" aria-hidden="true">
          <path d="M0 1H24 M0 11H17" />
        </svg>
        目錄
      </button>
      <div id="brasa-contents" hidden={!expanded}>
        <p>炭室　 /　 Taipei</p>
        {chapters.map(([id, title, hint], index) => (
          <button key={id} onClick={() => go(id)}>
            <i>0{index + 1}</i>
            {title}
            <small>{hint}</small>
          </button>
        ))}
      </div>
      <button className="rail-name" onClick={() => go('site-top')}>
        Brasa
      </button>
      <button className="rail-visit open-visit" onClick={() => go('contact')}>
        晚餐時間與店址　↓
      </button>
    </nav>
  )
}

export default function Brasa() {
  const [course, setCourse] = useState(0)
  const hours = '炭室台北店　週二至週日 17:30 – 22:30'
  const { wide, page } = useShowroom('brasa', hours)
  const origin = (
    <>
      <div>
        <small>FROM THE HEARTH</small>
        <h2>晚餐從午後三點生火</h2>
      </div>
      <div>
        <p>
          第一批龍眼木在下午送進爐裡。明火最旺的時候，我們先把番茄和洋蔥烤出焦邊，讓它們在湯鍋裡待上兩小時。傍晚客人抵達時，爐床已經鋪滿紅炭。
        </p>
        <p>炭室的兩份晚餐共用這一爐火。靠近火心的位置給海鮮和肉，外圈慢慢烘蔬菜，最後一點餘溫留給鳳梨和焦糖。</p>
      </div>
    </>
  )
  const room = (
    <>
      <img loading="lazy" src={photo('brasa', 'cellar')} alt="炭室內的木桌與長窗" />
      <Reveal>
        <small>THE DINING ROOM</small>
        <h2>長窗邊的晚餐</h2>
        <p>廚房與餐桌只隔著一道矮牆。從窗邊望進去，能看見主廚把龍眼木撥開，將火候最柔和的位置留給最後一道甜點。</p>
      </Reveal>
    </>
  )
  const tea = (
    <>
      <div>
        <small>AT THE TABLE</small>
        <h2>餐桌上的兩壺茶</h2>
      </div>
      <div>
        <p>
          開席先倒一杯冰鎮金萱，搭配番茄的酸和青豆的清甜。主菜上桌時換成溫熱的炭焙烏龍，焙火的香氣與爐邊的木頭味正好接得上。
        </p>
        <p>完整用餐約兩小時。菜色會依當日漁獲與農園採收更換。兩份菜單共用爐台，料理可能含有海鮮、乳製品與堅果。</p>
      </div>
    </>
  )

  const menu = menus[course]
  if (wide)
    return page(
      <>
        <div className="hearth">
          <img src={photo('brasa', menu.art)} alt={menu.alt} key={menu.art} />
          <h1>Brasa</h1>
          <p>一爐龍眼木，慢烤今晚的山海。</p>
          <button className="open-journal" onClick={() => jump('chapter')}>
            從午後生火　↓
          </button>
        </div>
        <article>
          <nav>
            {menus.map(({ name }, i) => (
              <button key={name} aria-pressed={course === i} onClick={() => setCourse(i)}>
                {name}
              </button>
            ))}
          </nav>
          <div key={course}>
            <ol>
              {menu.courses.map((dish, i) => (
                <li key={dish}>
                  <i>0{i + 1}</i>
                  {dish}
                </li>
              ))}
            </ol>
            <h2>主廚的菜單筆記</h2>
            <p>{menu.note}</p>
          </div>
        </article>
      </>,
      <>
        <section id="chapter" tabIndex={-1} className="brasa-flame">
          <img loading="lazy" src={photo('brasa', 'fire')} alt="爐間的炭火" />
          <div>
            <em>15:00</em>
            {origin}
          </div>
        </section>
        <section id="dining-room" tabIndex={-1} className="brasa-window">
          {room}
        </section>
        <section id="pairing" tabIndex={-1} className="brasa-tea">
          {tea}
          <img loading="lazy" src={photo('brasa', 'table')} alt="餐桌上的季節料理與搭餐飲品" />
        </section>
      </>,
      <Contents />,
    )
  return (
    <Site brand="brasa" note={hours}>
      <header>
        <img src={photo('brasa', 'cellar')} alt="炭室內的長窗與餐桌" fetchPriority="high" />
        <div className="brasa-evening">
          <small>炭 室　／　TAIPEI</small>
          <h1>Brasa</h1>
          <p>一爐龍眼木，慢烤今晚的山海。</p>
          <button onClick={() => scrollTo('contact')}>週二至週日　17:30 – 22:30　↘</button>
        </div>
        <div className="brasa-card">
          <div>
            {menus.map(({ name }, i) => (
              <button key={name} aria-current={i === course} onClick={() => setCourse(i)}>
                {name}
              </button>
            ))}
          </div>
          <ol key={course}>
            {menus[course].courses.map((dish, i) => (
              <li key={dish}>
                <i>0{i + 1}</i>
                {dish}
              </li>
            ))}
          </ol>
          <button onClick={() => scrollTo('brasa-menu')}>讀主廚的菜單筆記　↓</button>
        </div>
      </header>
      <main>
        <section className="brasa-origin">{origin}</section>
        <div id="brasa-menu">
          {menus.map((menu, index) => (
            <section key={menu.art} className="brasa-course">
              <img loading="lazy" src={photo('brasa', menu.art)} alt={menu.alt} />
              <Reveal>
                <small>0{index + 1}　/　THE TASTING MENU</small>
                <h2>{menu.name}</h2>
                <ol>
                  {menu.courses.map((dish, i) => (
                    <li key={dish}>
                      <i>0{i + 1}</i>
                      {dish}
                    </li>
                  ))}
                </ol>
                <p>{menu.note}</p>
              </Reveal>
            </section>
          ))}
        </div>
        <section className="brasa-room">{room}</section>
        <section className="brasa-pairing">{tea}</section>
      </main>
    </Site>
  )
}
