import { Reveal, Site, Wordmark, photo, scrollTo } from './shared.tsx'
import './brasa.css'

const menus = [
  { name: '炭火晚餐', art: 'chef', alt: '主廚在開放式廚房為晚餐擺盤',
    courses: ['番茄清湯・羅勒油', '炭烤小卷・白豆泥', '熟成肋眼・黑蒜肉汁', '煙燻海鹽焦糖布丁'] },
  { name: '田園晚餐', art: 'table', alt: '餐桌上的季節料理與搭餐葡萄酒',
    courses: ['青豆冷湯・薄荷', '直火茭白筍・檸檬皮', '爐烤牛肝菌・薏仁燉飯', '炙燒鳳梨與椰子雪酪'] },
]

export default function Brasa() {
  return (
    <Site brand="brasa" note="炭室台北店　週二至週日 17:30 – 22:30">
      <header>
        <nav aria-label="炭室導覽">
          <Wordmark brand="brasa" />
          <button onClick={() => scrollTo('brasa-menu')}>當季菜單</button>
          <button onClick={() => scrollTo('contact')}>餐廳資訊</button>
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
        <div id="brasa-menu">
          {menus.map((menu, index) => (
            <section key={menu.art} className="brasa-course">
              <img loading="lazy" src={photo('brasa', menu.art)} alt={menu.alt} />
              <Reveal>
                <small>0{index + 1}　/　THE TASTING MENU</small>
                <h2>{menu.name}</h2>
                <ol>{menu.courses.map((dish, i) => <li key={dish}><i>0{i+1}</i>{dish}</li>)}</ol>
              </Reveal>
            </section>
          ))}
        </div>
        <section className="brasa-room">
          <img loading="lazy" src={photo('brasa','cellar')} alt="炭室內的木桌與長窗" />
          <Reveal>
            <small>THE DINING ROOM</small>
            <h2>長窗邊的晚餐</h2>
            <p>廚房與餐桌只隔著一道矮牆。從窗邊望進去，能看見主廚把龍眼木撥開，將火候最柔和的位置留給最後一道甜點。</p>
          </Reveal>
        </section>
      </main>
    </Site>
  )
}
