import { useRef, useState, type KeyboardEvent } from 'react'
import { Reveal, scrollTo } from '../shared.tsx'
import { teaPhoto } from './Brand.tsx'

const teas = [
  {
    name: '山霧烏龍', season: '春摘', tone: '淺金', aroma: '梔子花、嫩葉',
    note: '春雨後採下的嫩葉帶著清細的花香。等杯底涼下來，還能聞到一點梔子花。',
    temperature: 90, infusions: [50, 40, 60],
    tip: '第一泡沿壺壁慢慢注水。茶湯倒乾淨後，趁壺還熱，揭蓋聞一聞葉底的花香。',
  },
  {
    name: '霜前青心', season: '冬摘', tone: '蜜黃', aroma: '熟梨、甘蔗',
    note: '入冬前茶芽長得慢，葉片厚實。第二道茶湯入口柔和，尾段有熟梨和甘蔗的甜。',
    temperature: 95, infusions: [60, 45, 65],
    tip: '先用熱水把小壺溫透。冬茶的葉片展開得慢，第一泡稍待片刻，第二泡就能喝到飽滿的甜味。',
  },
  {
    name: '炭焙熟香', season: '慢焙', tone: '琥珀', aroma: '栗子、乾果',
    note: '分幾次慢慢焙火，中間留時間讓茶葉靜置。溫熱時像烤過的栗子，稍涼則帶一點乾果香。',
    temperature: 100, infusions: [45, 35, 55],
    tip: '水滾就入壺，讓焙火的香氣先透出來。留半盞茶湯放涼，和下一道熱茶交替喝，試試甜味的變化。',
  },
]

export function TeaFlight() {
  const [index, choose] = useState(0)
  const tabs = useRef<HTMLDivElement>(null)
  const tea = teas[index]

  function navigate(event: KeyboardEvent) {
    let next = index
    switch (event.key) {
      case 'ArrowLeft': next = (index + teas.length - 1) % teas.length; break
      case 'ArrowRight': next = (index + 1) % teas.length; break
      case 'Home': next = 0; break
      case 'End': next = teas.length - 1; break
      default: return
    }
    event.preventDefault()
    choose(next)
    tabs.current?.querySelectorAll('button')[next].focus()
  }

  return <>
    <section id="flight" tabIndex={-1} className="san-flight" aria-labelledby="san-flight-title">
      <div className="san-flight-title">
        <h2 id="san-flight-title">四時茶譜</h2>
        <p>點一盞茶，細看湯色與香氣。</p>
      </div>
      <div ref={tabs} role="tablist" aria-label="品茶" className="san-cups" onKeyDown={navigate}>
        {teas.map(({ name, season }, i) =>
          <button role="tab" aria-selected={i === index} tabIndex={i === index ? 0 : -1}
            id={'san-cup-' + i} aria-controls="san-tasting" key={name} onClick={() => choose(i)}>
            <span className="san-sample">
              <img loading="lazy" src={teaPhoto('flight')} alt="" style={{ objectPosition: (i * 50) + '% center' }} />
            </span>
            <span className="san-mini">{season}</span>
            <span className="san-name">{name}</span>
          </button>)}
      </div>
      <div id="san-tasting" role="tabpanel" aria-labelledby={'san-cup-' + index} tabIndex={0}>
        <div className="san-tasting" key={tea.name}>
          <dl>
            <div><dt>湯色</dt><dd>{tea.tone}</dd></div>
            <div><dt>香氣</dt><dd>{tea.aroma}</dd></div>
          </dl>
          <p>{tea.note}</p>
          <button onClick={() => scrollTo('brewing')}>這款怎麼泡<span aria-hidden="true">↓</span></button>
        </div>
      </div>
    </section>

    <section id="brewing" tabIndex={-1} className="san-brew" aria-label="沖泡指南">
      <Reveal className="san-steep">
        <img src={teaPhoto('detail')} alt="青瓷茶杯、小壺與揉成球狀的茶葉" loading="lazy" />
      </Reveal>
      <div className="san-recipe">
        <p className="san-mini">沖泡指南</p>
        <h2>一壺，三道茶湯</h2>
        <div key={tea.name} className="san-method">
          <h3>{tea.name}</h3>
          <p>取茶 5 克，放入 150 毫升的小壺，注入 {tea.temperature}°C 的水。</p>
          <ol>
            {tea.infusions.map((seconds, i) => <li key={i}>
              <span>第{'一二三'[i]}泡</span>
              <span><b>{seconds}</b> 秒</span>
            </li>)}
          </ol>
          <p>{tea.tip}</p>
        </div>
        <button onClick={() => scrollTo('flight')}>回到茶譜，換一款茶 <span aria-hidden="true">↑</span></button>
        <aside className="san-storage"><b>茶葉保存</b>開封後把袋口捲緊，放回茶罐，避開日照、水氣與廚房裡的氣味。</aside>
      </div>
    </section>
  </>
}
