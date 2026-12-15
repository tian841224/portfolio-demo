import { useState } from 'react'
import { Reveal, Site, Wordmark, photo, scrollTo } from './shared.tsx'
import './arc.css'

const cars = [
  { make: 'Porsche', name: 'Panamera', file: 'panamera', type: '豪華跑旅', seats: 4, drive: '四輪驅動', alt: '黑色四門跑車在公路上行駛' },
  { make: 'Audi', name: 'R8', file: 'audi', type: '中置跑車', seats: 2, drive: '四輪驅動', alt: '酒紅色雙門跑車與遠山' },
  { make: 'Lamborghini', name: 'Huracán', file: 'lambo', type: '雙座超跑', seats: 2, drive: '後輪驅動', alt: '白色超跑停在山路旁' },
]

export default function Arc() {
  const [index, setIndex] = useState(0)
  const vehicle = cars[index]
  const changeCar = (step: number) => setIndex(i => (i + step + cars.length) % cars.length)
  return (
    <Site brand="arc" note="弧線跑車展間　週二至週日 10:00 – 19:00">
      <header id="arc-showroom">
        <nav aria-label="弧線導覽">
          <Wordmark brand="arc" />
          <button onClick={() => scrollTo('arc-compare')}>車款比較</button>
          <button onClick={() => scrollTo('contact')}>展間資訊</button>
        </nav>
        <div className="arc-scene">
          <img src={photo('arc',vehicle.file)} key={vehicle.file} alt={vehicle.alt} fetchPriority="high" />
          <div className="arc-model" aria-live="polite">
            <p>0{index+1} / 03　　{vehicle.make}</p>
            <h1>{vehicle.name}</h1>
          </div>
          <div className="arc-arrows">
            <button aria-label="上一款車" onClick={() => changeCar(-1)}>←</button>
            <button aria-label="下一款車" onClick={() => changeCar(1)}>→</button>
          </div>
        </div>
        <div className="arc-bar">
          <span>{vehicle.type}　/　{vehicle.seats} 座</span>
          <span>{vehicle.drive}</span>
          <button onClick={() => scrollTo('arc-compare')}>完整車系　↘</button>
        </div>
      </header>
      <main>
        <section id="arc-compare">
          <h2>車款比較</h2>
          {cars.map((car,i) => <button key={car.name} aria-pressed={i === index} onClick={() => { setIndex(i); scrollTo('arc-showroom') }}>
            <img src={photo('arc',car.file)} loading="lazy" alt="" />
            <b>{car.name}</b><span>{car.seats} 座　/　{car.drive}</span><span>{car.make}</span><span>↗</span>
          </button>)}
        </section>
        <section id="arc-design">
          <img alt="暮色下的跑車尾燈" loading="lazy" src={photo('arc','lights')} />
          <Reveal>
            <h2>入夜，看見輪廓。</h2>
            <p>日光下，車頂和肩線勾出每一款車的姿態。等街燈亮起，從後方看過去，只剩一道尾燈的弧線，就能認出它。</p>
          </Reveal>
        </section>
        <Reveal><img className="arc-street" src={photo('arc','drive')} loading="lazy" alt="夜色與細雨中的城市街景" /></Reveal>
      </main>
    </Site>
  )
}
