import { Link, useLocation } from 'react-router'
import { Contact } from '../shared.tsx'
import { jump } from '../WideView.tsx'
import { Wordmark, photo, type Brand } from './brands.tsx'
import './location.css'

const addresses: Record<Brand, string> = {
  brasa: '台北市大安區炭木巷 15 號',
  luma: '屏東縣恆春鎮澄海路 9 號',
  pace: '台北市大同區河堤巷 17 號',
  aoba: '台中市西區青禾路 16 號',
  hanahi: '台南市中西區枝日巷 6 號',
  arc: '台北市內湖區弧線路 11 號',
}

export function Location({ brand, showReturn = false }: { brand: Brand; showReturn?: boolean }) {
  const { state } = useLocation()
  const mark = <Wordmark brand={brand} />
  const address = <Contact brand={brand} address={addresses[brand] + '（示意）'} />
  const links = (
    <div className="location-links">
      {showReturn && (
        <Link
          to={{ pathname: '/', search: state?.portalSearch }}
          state={state?.portalSearch !== undefined ? { focusDemo: brand + '-01' } : null}
        >
          返回展示中心
        </Link>
      )}
      <button onClick={() => jump('site-top')}>回頁首 ↑</button>
    </div>
  )
  const picture = (name: string, alt: string) => <img loading="lazy" src={photo(brand, name)} alt={alt} />
  function content() {
    switch (brand) {
      case 'brasa':
        return (
          <>
            {mark}
            <h2>炭室台北店</h2>
            <p>週二至週日</p>
            <div className="dinner-hours">
              17:30 <i>—</i> 22:30
            </div>
            {address}
            {links}
          </>
        )
      case 'luma':
        return (
          <>
            {picture('shore', '恆春半島海岸')}
            <div className="check-in">
              {mark}
              <h2>澄隅海岸旅宿</h2>
              <dl>
                <div>
                  <dt>入住</dt>
                  <dd>15:00</dd>
                </div>
                <div>
                  <dt>退房</dt>
                  <dd>11:00</dd>
                </div>
              </dl>
              {address}
              {links}
            </div>
          </>
        )
      case 'aoba':
        return (
          <>
            <div>
              {mark}
              <h2>看診時間</h2>
              {address}
            </div>
            <div className="clinic-days">
              <ol aria-label="每週門診">
                {[...'一二三四五六日'].map((day) => (
                  <li key={day}>{day}</li>
                ))}
              </ol>
              <div>
                <p>
                  週一至週六 <strong>09:00 – 18:30</strong>
                </p>
                <p>週日休診</p>
              </div>
              {links}
            </div>
          </>
        )
      case 'pace':
        return (
          <>
            <div>
              {mark}
              <h2>台北城市跑步社群</h2>
            </div>
            <p>序速跑團</p>
            <div>
              {address}
              {links}
            </div>
          </>
        )
      case 'hanahi':
        return (
          <>
            <div>{picture('florist', '花藝師整理花材')}</div>
            <div className="bouquet">
              {mark}
              <h2>枝日花室</h2>
              <p>台南中西區　週二休息</p>
              {address}
              {links}
            </div>
            <div>{picture('petals', '花瓣與枝葉的細節')}</div>
          </>
        )
      case 'arc':
        return (
          <>
            <div>
              <h2>弧線跑車展間</h2>
              <p>週二至週日</p>
              <strong>10:00 – 19:00</strong>
              {address}
            </div>
            <div className="headlights">
              {picture('lights', '車燈與車身線條')}
              {mark}
            </div>
            {links}
          </>
        )
    }
  }
  return (
    <footer id="contact" tabIndex={-1} className={'id-visit location-' + brand}>
      {content()}
    </footer>
  )
}
