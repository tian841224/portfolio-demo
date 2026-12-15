import { useState } from 'react'
import { price } from '../identity/shared.tsx'
import { Counter, Pick, Range, Result } from './controls.tsx'

type Package = {
  label: string
  plans: [name: string, amount: number][]
  extra: [name: string, amount: number]
  quantity?: [label: string, unit: string, max: number]
  fixed?: boolean
}

const packages = {
  crux: { label: '入場票種', plans: [['平日', 350], ['週末', 450]], extra: ['租借岩鞋', 100], quantity: ['同行人數', '人', 6] },
  snow: { label: '雪場通行證', plans: [['半日券', 1200], ['全日券', 1850]], extra: ['雙板組', 1000], quantity: ['滑雪人數', '人', 6] },
  desk: { label: '單日方案', plans: [['自由座', 380], ['安靜席', 520]], extra: ['會議室 1 小時', 450], quantity: ['使用天數', '天', 10] },
  sail: { label: '包船航程', plans: [['夕照 2 小時', 6500], ['巡島 4 小時', 11500]], extra: ['船上輕食', 350], quantity: ['上船人數', '人', 6], fixed: true },
  paws: { label: '狗狗體重', plans: [['5 kg 以下', 650], ['超過 5 至 12 kg', 900], ['超過 12 至 20 kg', 1250]], extra: ['修剪腳底毛', 150] },
} satisfies Record<string, Package>

export function Quote({ slug }: { slug: keyof typeof packages }) {
  const { label, plans, extra, quantity, fixed }: Package = packages[slug]
  const [index, setIndex] = useState(0)
  const [count, setCount] = useState(1)
  const [added, setAdded] = useState(false)
  const [name, base] = plans[index]
  const total = price(base * (fixed ? 1 : count) + (added ? extra[1] * count : 0))
  const per = quantity ? '／' + quantity[1] : ''
  return <>
    <Pick label={label} options={plans.map(([text, rate]) => text + ' ' + price(rate))} value={index} onChange={setIndex} />
    {quantity && <Range label={quantity[0]} unit={quantity[1]} min={1} max={quantity[2]} value={count} onChange={setCount} />}
    <label className="ed-row"><input type="checkbox" checked={added} onChange={e => setAdded(e.target.checked)} />
      {extra[0]} <small>+ {price(extra[1])}{per}</small></label>
    <Result label={fixed ? '整船費用' : '預估費用'} value={total} message={name + (quantity ? '，' + count + ' ' + quantity[1] : '') +
      (added ? '，加購' + extra[0] : '') + '，總計 ' + total + '。'} />
  </>
}

export function Materials({ watch = false }: { watch?: boolean }) {
  const finishes: [string, string, number][] = watch ?
    [['墨黑皮革', '#151515', 0], ['栗棕皮革', '#8a4428', 800], ['松綠皮革', '#285648', 1200]] :
    [['白橡木', '#dbb887', 0], ['櫻桃木', '#ba7854', 2400], ['胡桃木', '#654335', 3800]]
  const [index, setIndex] = useState(0)
  const [size, setSize] = useState(0)
  const sizes = watch ? ['15 cm', '17 cm', '19 cm'] : ['48 cm', '54 cm']
  const [name, color, add] = finishes[index]
  const total = price((watch ? 32800 : 16800 + 1500 * size) + add)
  const spec = watch ? '腕圍 ' + sizes[size] : '座寬 ' + sizes[size] + '，含扶手寬 ' + (58 + size * 6) + ' cm'
  return <>
    <div role="group" className="ed-finishes" aria-label={watch ? '錶帶' : '木材'}>
      {finishes.map(([material, hex, cost], i) =>
        <button key={material} aria-pressed={index === i} onClick={() => setIndex(i)}>
          <i style={{ background: hex }} />{material}<small>{cost ? '+ ' + price(cost) : '標準款'}</small>
        </button>)}
    </div>
    <Pick label={watch ? '腕圍' : '座寬（54 cm 加價 NT$ 1,500）'} options={sizes} value={size} onChange={setSize} />
    <div className="ed-swatch" style={{ backgroundColor: color }} />
    <Result label={name + '・' + spec} value={total} submit="預覽訂製單" message={name + '，' + spec + '，訂製價 ' + total + '。'} />
  </>
}

export function Solar() {
  const [area, setArea] = useState(120)
  const [hours, setHours] = useState(4)
  const power = area / 6
  const units = Math.round(power * hours * 365 * .8).toLocaleString('en-US')
  return <>
    <Range label="可鋪設面積" min={6} max={600} step={6} unit="m²" value={area} onChange={setArea} />
    <Range label="每日等效日照" min={2} max={6} step={.5} unit="小時" value={hours} onChange={setHours} />
    <p>裝置容量 {power} kW　系統效率 80%</p>
    <Result label="預估年發電量" value={units + ' 度'} submit="查看計算方式"
      message={power + ' kW × ' + hours + ' 小時 × 365 天 × 80% ≈ ' + units + ' 度電。此為模擬值，實際發電依場址而異。'} />
  </>
}

export function Freight() {
  const [destination, setDest] = useState(0)
  const [volume, setVolume] = useState(2)
  const [mass, setMass] = useState(500)
  const ports = ['香港', '大阪', '新加坡']
  const units = Math.max(1, volume, mass / 1000)
  const rate = [1800, 3200, 2600][destination]
  const total = price(Math.round(rate * units))
  return <>
    <Pick label="高雄出發，運往" value={destination} options={ports} onChange={setDest} />
    <Range label="總體積" min={.5} max={10} step={.5} unit="m³" value={volume} onChange={setVolume} />
    <Range label="總毛重" min={100} max={5000} step={100} unit="kg" value={mass} onChange={setMass} />
    <Result label={units + ' × ' + price(rate)} value={total}
      message={'高雄 → ' + ports[destination] + '，航程約 ' + [2, 5, 7][destination] + ' 天，海運費 ' + total + '，不含報關及陸運。'} />
  </>
}

export function Ride() {
  const [route, setRoute] = useState(0)
  const [pace, setPace] = useState(24)
  const [rest, setRest] = useState(20)
  const routes = ['溪畔 24 km', '茶山 48 km', '雙峰 82 km']
  const minutes = Math.round([24, 48, 82][route] / pace * 60) + rest
  const duration = Math.floor(minutes / 60) + ' 小時 ' + minutes % 60 + ' 分'
  const arrival = [6 + Math.floor(minutes / 60), minutes % 60].map(n => String(n).padStart(2, '0')).join(':')
  return <>
    <Pick label="路線" value={route} options={routes} onChange={setRoute} />
    <Range label="移動均速" min={12} max={36} unit="km/h" value={pace} onChange={setPace} />
    <Range label="補給時間" min={0} max={60} step={5} unit="分鐘" value={rest} onChange={setRest} />
    <Result label={'06:00 出發・' + duration} value={arrival + ' 抵達'} submit="查看騎乘計畫"
      message={routes[route] + '，均速 ' + pace + ' km/h，含休息 ' + rest + ' 分鐘，預計 ' + arrival + ' 回到橋下。'} />
  </>
}

export function Portrait() {
  const [packageIndex, setPackage] = useState(0)
  const [added, setAdded] = useState(0)
  const options = ['個人 45 分鐘', '雙人 90 分鐘']
  const total = price([3600, 5600][packageIndex] + added * 450)
  return <>
    <Pick label="棚拍方案" options={options} value={packageIndex} onChange={setPackage} />
    <div className="ed-row"><div>額外精修 <small>每張 NT$ 450</small></div>
      <Counter label="精修" max={12} value={added} onChange={setAdded} /></div>
    <Result label={'共 ' + (added + 2) + ' 張精修'} value={total}
      message={options[packageIndex] + '，含兩張精修，另加 ' + added + ' 張，合計 ' + total + '。'} />
  </>
}

export function Fit() {
  const [width, setWidth] = useState(50)
  const [fit, setFit] = useState(0)
  const target = width + fit * 3
  const index = Math.ceil((target - 46) / 4)
  const size = ['XS', 'S', 'M', 'L', 'XL'][index]
  const measurement = (46 + 4 * index) + ' cm'
  return <>
    <Range label="自己的外套平量胸寬" value={width} onChange={setWidth} min={46} max={59} unit="cm" />
    <Pick label="穿著偏好" options={['接近原尺寸', '寬鬆疊穿 +3 cm']} value={fit} onChange={setFit} />
    <Result label={'建議胸寬 ' + measurement} value={size} submit="查看版型"
      message={'目標胸寬 ' + target + ' cm，建議選 ' + size + ' 號，成衣胸寬 ' + measurement + '，衣長 ' + (65 + 2 * index) + ' cm。'} />
  </>
}
