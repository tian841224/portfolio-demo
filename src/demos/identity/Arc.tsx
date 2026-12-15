import { useState } from 'react'
import { Choices, Reveal, Select, Site, Wordmark, photo, price, scrollTo, useDays, useDemoDialog } from './shared.tsx'
import './arc.css'

const cars = [
  { make: 'Porsche', name: 'Panamera', file: 'panamera', type: '豪華跑旅', seats: 4, drive: '四輪驅動', rate: 12800, alt: '黑色四門跑車在公路上行駛' },
  { make: 'Audi', name: 'R8', file: 'audi', type: '中置跑車', seats: 2, drive: '四輪驅動', rate: 19800, alt: '酒紅色雙門跑車與遠山' },
  { make: 'Lamborghini', name: 'Huracán', file: 'lambo', type: '雙座超跑', seats: 2, drive: '後輪驅動', rate: 26800, alt: '白色超跑停在山路旁' },
]
const rentals = ['1 天','2 天','3 天','4 天','5 天','6 天','7 天']

export default function Arc() {
  const [index, setIndex] = useState(0)
  const [date, setDate] = useState(0)
  const [duration, setDuration] = useState(0)
  const [location, setLocation] = useState(0)
  const days = useDays()
  const { openDialog, dialogElement } = useDemoDialog('bg-[#202020] text-white', 'text-[#202020]')
  const vehicle = cars[index]
  const locations = ['台北展間', '台中展間']
  const total = price(vehicle.rate * (duration + 1))
  const changeCar = (step: number) => setIndex(i => (i + step + cars.length) % cars.length)
  return (
    <Site brand="arc" note="弧線跑車租賃　車款規格與租金均為示範資料">
      <header id="arc-showroom">
        <nav aria-label="弧線導覽">
          <Wordmark brand="arc" />
          <button onClick={() => scrollTo('arc-compare')}>車款比較</button>
          <button onClick={() => scrollTo('arc-rental')}>租金試算　↗</button>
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
          <strong>{price(vehicle.rate)} / 天</strong>
          <button onClick={() => scrollTo('arc-rental')}>選擇此車　↘</button>
        </div>
      </header>
      <main>
        <section id="arc-compare">
          <h2>車款比較</h2>
          {cars.map((car,i) => <button key={car.name} aria-pressed={i === index} onClick={() => { setIndex(i); scrollTo('arc-showroom') }}>
            <img src={photo('arc',car.file)} loading="lazy" alt="" />
            <b>{car.name}</b><span>{car.seats} 座　/　{car.drive}</span><span>{price(car.rate)} 起</span><span>↗</span>
          </button>)}
        </section>
        <section id="arc-rental">
          <img alt="暮色下的跑車尾燈" loading="lazy" src={photo('arc','lights')} />
          <div>
            <h2>租金試算</h2>
            <Choices label="租用車款" options={cars.map(c => c.name)} value={index} onChange={setIndex} />
            <div className="arc-fields">
              <Select label="取車據點" value={location} onChange={setLocation} options={locations} />
              <Select label="取車日期" value={date} onChange={setDate} options={days.slice(0,7).map(d => d.label)} />
              <Select label="租期" value={duration} onChange={setDuration} options={rentals} />
            </div>
            <p>取還車時間均為上午十點，請於 {days[date+duration+1].label} 原地還車。</p>
            <strong aria-live="polite">{total}</strong>
            <button className="arc-confirm" onClick={e => openDialog(e, `${vehicle.name}，${locations[location]}。從 ${days[date].label} 至 ${days[date+duration+1].label}，${rentals[duration]}合計 ${total}。此為試算，未扣款或保留車輛。`, '租車預覽')}>預覽租車單　↗</button>
          </div>
        </section>
        <Reveal><img className="arc-street" src={photo('arc','drive')} loading="lazy" alt="夜色與細雨中的城市街景" /></Reveal>
      </main>
      {dialogElement}
    </Site>
  )
}
