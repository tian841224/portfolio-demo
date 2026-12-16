import { useState } from 'react'
import { Reveal, useShowroom, Site, Wordmark, photo, scrollTo } from './shared.tsx'
import './arc.css'

const cars = [
  {
    make: 'Porsche',
    name: 'Panamera',
    file: 'panamera',
    type: '豪華跑旅',
    seats: 4,
    drive: '四輪驅動',
    alt: '黑色四門跑車在公路上行駛',
    line: '一筆延伸到車尾',
    copy: '從引擎蓋前端一路看到後擋風玻璃，車頂的最高點落在前後座之間。為了容納第二排，弧線往後多走了一段，最後才落向短短的車尾。',
  },
  {
    make: 'Audi',
    name: 'R8',
    file: 'audi',
    type: '中置跑車',
    seats: 2,
    drive: '四輪驅動',
    alt: '酒紅色雙門跑車與遠山',
    line: '車門後方的切面',
    copy: '座艙往前，側窗在座椅後方收尖。車門後的大面積進氣口把車身側面分成兩段，從這個角度能看出中置引擎留在後軸前方的空間。',
  },
  {
    make: 'Lamborghini',
    name: 'Huracán',
    file: 'lambo',
    type: '雙座超跑',
    seats: 2,
    drive: '後輪驅動',
    alt: '白色超跑停在山路旁',
    line: '低矮的楔形',
    copy: '由車鼻到前擋風玻璃，兩段斜線幾乎連成一條。沿著側裙向後看，車門下緣的折角一路往上，視線自然落到寬闊的後輪拱。',
  },
]

export default function Arc() {
  const [index, setIndex] = useState(0)
  const vehicle = cars[index]
  const changeCar = (step: number) => setIndex((i) => (i + step + cars.length) % cars.length)

  const hours = '弧線跑車展間　週二至週日 10:00 – 19:00'
  const { wide, page, link, contact } = useShowroom('arc', hours)
  const lights = (
    <>
      <img alt="暮色下的跑車尾燈" loading="lazy" src={photo('arc', 'lights')} />
      <Reveal>
        <h2>入夜，看見輪廓。</h2>
        <p>日光下，車頂和肩線勾出每一款車的姿態。等街燈亮起，從後方看過去，只剩一道尾燈的弧線，就能認出它。</p>
      </Reveal>
    </>
  )
  const exhibit = (
    <>
      <h2>城市裡的夜間攝影</h2>
      <div>
        <p>
          展間最裡面有一面長牆，掛著攝影師連續三個雨夜拍下的街景。同一個路口，車漆映著號誌、商店和高架橋下的燈，原本筆直的光帶在輪拱上彎了起來。
        </p>
        <p>
          弧線每季邀請一位攝影師記錄車輛和城市。現場另有三款車的側面比例圖，依同一軸線並排，可以近看座艙位置和前後懸長度的差異。
        </p>
      </div>
    </>
  )

  const [compare, setCompare] = useState(false)
  if (wide)
    return page(
      <>
        <nav>
          <Wordmark brand="arc" />
          <button aria-pressed={compare} onClick={() => setCompare(!compare)}>
            {compare ? '返回展車' : '車款比較'}
          </button>
          {link('夜間攝影')}
          {contact('展間資訊')}
        </nav>
        {compare ? (
          <div className="car-matrix">
            {cars.map((c, i) => (
              <button
                key={c.name}
                onClick={() => {
                  setIndex(i)
                  setCompare(false)
                }}
              >
                <small>{c.make}</small>
                <h2>{c.name}</h2>
                <img alt={c.alt} src={photo('arc', c.file)} />
                <p>
                  {c.type}　 /　{c.seats} 座　/　{c.drive}
                </p>
                <h3>{c.line}　↗</h3>
                <p>{c.copy}</p>
              </button>
            ))}
          </div>
        ) : (
          <>
            <img className="car-photo" key={vehicle.file} src={photo('arc', vehicle.file)} alt={vehicle.alt} />
            <div className="car-title" key={vehicle.name}>
              <small>{vehicle.make}</small>
              <h1>{vehicle.name}</h1>
              <p>
                {vehicle.type}　 /　{vehicle.seats} 座　 /　{vehicle.drive}
              </p>
            </div>
            <aside>
              <h2>{vehicle.line}</h2>
              <p>{vehicle.copy}</p>
            </aside>
            <div className="gear">
              <button aria-label="上一款車" onClick={() => changeCar(-1)}>
                ←
              </button>
              {cars.map((c, i) => (
                <button key={c.name} aria-pressed={i === index} onClick={() => setIndex(i)}>
                  {c.name}
                </button>
              ))}
              <button aria-label="下一款車" onClick={() => changeCar(1)}>
                →
              </button>
            </div>
          </>
        )}
      </>,
      <section className="arc-after" tabIndex={-1} id="chapter">
        {lights}
        <img src={photo('arc', 'drive')} loading="lazy" alt="夜色與細雨中的城市街景" />
        <article>{exhibit}</article>
      </section>,
    )
  return (
    <Site brand="arc" note={hours}>
      <header id="arc-showroom">
        <nav>
          <Wordmark brand="arc" />
          <button onClick={() => scrollTo('arc-compare')}>車款比較</button>
          <button onClick={() => scrollTo('contact')}>展間資訊</button>
        </nav>
        <div className="arc-garage">
          <div className="arc-selector">
            {cars.map((c, i) => (
              <button key={c.name} aria-current={i === index} onClick={() => setIndex(i)}>
                <small>0{i + 1}</small>
                {c.name}
              </button>
            ))}
          </div>
          <div className="arc-scene">
            <img key={vehicle.file} src={photo('arc', vehicle.file)} alt={vehicle.alt} fetchPriority="high" />
            <div>
              <span>{vehicle.make}</span>
              <h1 key={vehicle.file}>{vehicle.name}</h1>
            </div>
          </div>
        </div>
        <div className="arc-specs">
          <b>{vehicle.type}</b>
          <span>{vehicle.seats} 座</span>
          <span>{vehicle.drive}</span>
          <div className="arc-arrows">
            <button aria-label="上一款車" onClick={() => changeCar(-1)}>
              ←
            </button>
            <button aria-label="下一款車" onClick={() => changeCar(1)}>
              →
            </button>
          </div>
        </div>
      </header>
      <main>
        <section id="arc-compare">
          <h2>車款比較</h2>
          {cars.map((car, i) => (
            <button
              key={car.name}
              aria-pressed={i === index}
              onClick={() => {
                setIndex(i)
                scrollTo('arc-showroom')
              }}
            >
              <img src={photo('arc', car.file)} loading="lazy" alt="" />
              <b>{car.name}</b>
              <span>
                {car.seats} 座　/　{car.drive}
              </span>
              <span>{car.make}</span>
              <span>↗</span>
            </button>
          ))}
        </section>
        <section id="arc-design">{lights}</section>
        <section className="arc-lines">
          <div className="arc-index">
            <small>DESIGN STUDIES　/　01 – 03</small>
            <h2>從側面讀一輛車</h2>
          </div>
          <div>
            {cars.map((car) => (
              <Reveal key={car.file}>
                <img src={photo('arc', car.file)} alt={car.alt} loading="lazy" />
                <small>
                  {car.make}　/　{car.name}
                </small>
                <h3>{car.line}</h3>
                <p>{car.copy}</p>
              </Reveal>
            ))}
          </div>
        </section>
        <Reveal>
          <img className="arc-street" src={photo('arc', 'drive')} loading="lazy" alt="夜色與細雨中的城市街景" />
        </Reveal>
        <section className="arc-exhibit">{exhibit}</section>
      </main>
    </Site>
  )
}
