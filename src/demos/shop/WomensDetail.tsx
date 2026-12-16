import { Gallery } from './Gallery.tsx'
import { imagePath } from './catalog.tsx'
import { Like, Price, returnToItem, useChoice, type ItemProps } from './Controls.tsx'
import { isWomens, sizes, pieces, measurements, photoId } from './women.ts'

export function WomensDetail({ s, item }: ItemProps) {
  const c = useChoice(s, item)
  const shop = s.shop
  if (!isWomens(shop)) return null
  const garment = pieces[shop][item.id - 1]
  const other = s.items[garment.pair - 1]
  const options = sizes[shop]
  const selected = c.variant % options.length
  const color = Math.floor(c.variant / options.length)
  const sizeNote = measurements(garment, selected)
    .map(([k, v]) => k + ' ' + v)
    .join('　')
  const alternate = color > 0
  const image = (prefix: string) => imagePath(shop, (alternate ? 'alt-' : '') + prefix + item.id)
  const focusChart = () => document.getElementById('wm-measure')?.scrollIntoView?.({ block: 'start' })
  return (
    <div className="wm-detail">
      <section className="wm-top">
        <Gallery key={color} item={item} shop={shop} alternate={alternate} />
        <div className="wm-select">
          <div className="sh-overline">
            {item.en}　/　{item.group}
            <Like s={s} item={item} />
          </div>
          <h1>{item.name}</h1>
          <Price s={s} item={item} />
          <p>{item.description}</p>
          {shop === 'mori' ? (
            <div className="wm-colors" role="group" aria-label="顏色">
              {garment.colors.map((name, i) => {
                const first = options.length * i
                const same = first + selected
                const available = options.some((_, index) => s.available(item, first + index) > 0)
                return (
                  <button key={name} disabled={!available} aria-pressed={i === color} onClick={() => c.choose(same)}>
                    <img src={imagePath(shop, photoId(shop, item.id, first))} alt="" />
                    {name}
                  </button>
                )
              })}
            </div>
          ) : (
            <small>
              {garment.colors[0]}　 /　{garment.fabric}
            </small>
          )}
          <div className="sh-label">
            <button onClick={focusChart}>尺寸表　↓</button>
            {c.stock}
          </div>
          <div className="sh-options" role="group" aria-label="選擇尺寸">
            {options.map((n, i) => {
              const v = color * options.length + i
              const sold = !s.stock(item, v)
              return (
                <button
                  key={n}
                  aria-label={item.variants[v].name + (sold ? ' 售完' : '')}
                  disabled={sold}
                  aria-pressed={selected === i}
                  onClick={() => c.choose(v)}
                >
                  {n}
                  {sold ? ' 售完' : ''}
                </button>
              )
            })}
          </div>
          <div className="sh-match" aria-live="polite">
            <b>{c.current.name}</b>　{sizeNote} cm
          </div>
          {!c.left && <p role="status">此尺寸已無可購數量，請另選尺寸。</p>}
          {c.buy}
          <button
            className="wm-direct"
            disabled={!c.left}
            onClick={() => s.buyNow({ item, variant: c.variant, qty: c.amount })}
          >
            直接購買
          </button>
        </div>
      </section>
      <article className="wm-story">
        <div className="wm-chart" id="wm-measure">
          <h2>
            尺寸對照 <small>平放測量　/　cm</small>
          </h2>
          <table>
            <thead>
              <tr>
                <th scope="col">尺寸</th>
                {garment.measures.map(([name]) => (
                  <th key={name} scope="col">
                    {name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {options.map((n, i) => (
                <tr key={n} aria-current={i === selected}>
                  <th scope="row">{n}</th>
                  {measurements(garment, i).map(([k, v]) => (
                    <td key={k}>{v}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          <p>請取一件合身的{item.group}攤平比對。胸寬、腰寬與臀寬乘二為成衣圍度，手工測量可能有 1–2 cm 的落差。</p>
          <h3>試穿紀錄</h3>
          <p>{garment.fitting}</p>
        </div>
        <figure className="wm-texture">
          <img alt={item.name + ' 布面近照'} src={image('detail-')} />
          <figcaption>
            <h2>布料與剪裁</h2>
            <b>{garment.fabric}</b>
            <p>{garment.cut}</p>
            <h3>洗滌與保養</h3>
            <p>{garment.care}</p>
          </figcaption>
        </figure>
        <figure className="wm-styling">
          <img alt={item.name + ' 外出搭配'} src={image('street-')} />
          <figcaption>
            <h2>{shop === 'serie' ? '同一套造型' : shop === 'friday' ? '街頭穿搭' : '日常搭配'}</h2>
            <p>{garment.style}</p>
            <button onClick={() => s.view(other)}>
              <img alt="" src={imagePath(shop, 'flat-' + other.id)} />
              <span>
                {other.name}　↗
                <Price s={s} item={other} />
              </span>
            </button>
          </figcaption>
        </figure>
        <button className="sh-link" onClick={returnToItem}>
          回到選購　↑
        </button>
      </article>
    </div>
  )
}
