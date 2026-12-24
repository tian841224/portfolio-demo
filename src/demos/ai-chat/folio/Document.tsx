import type { CSSProperties } from 'react'
import { Plus } from 'lucide-react'
import { PrintPlate } from './PrintPlate'
import {
  printing,
  projects,
  lines,
  money,
  number,
  subtotal,
  tax,
  total,
  terms,
  topic,
  type Quote,
  type Topic,
} from './quotes.ts'

function Diagram({ alternate }: { alternate: boolean }) {
  return (
    <svg
      className="fl-figure"
      viewBox="0 0 560 155"
      role="img"
      aria-label="本次估價的入口立柱、樓層導引及展區指標設計圖"
    >
      <defs>
        <pattern id="folio-grid" width="9" height="9" patternUnits="userSpaceOnUse">
          <path d="M0 9V0H9" fill="none" stroke="currentColor" strokeOpacity=".15" strokeWidth=".6" />
        </pattern>
        <pattern id="folio-line" width="3" height="3" patternUnits="userSpaceOnUse">
          <path d="M0 0 3 3" stroke="currentColor" strokeOpacity=".35" strokeWidth=".75" />
        </pattern>
      </defs>
      <rect x="0" y="0" width="560" height="155" fill="currentColor" opacity=".035" />
      <rect x="0" y="0" width="560" height="155" fill="url(#folio-grid)" />
      <g stroke="currentColor" fill="none" strokeWidth=".7">
        <path d="M8 9h8m-4-4v8M544 9h8m-4-4v8M8 146h8m-4-4v8M544 146h8m-4-4v8" />
        <path d="M33 130H527M51 22H115M59 22v108M55 26l8-8M55 134l8-8M462 17h45v11M462 82h45v11" />
      </g>
      <g fill="currentColor" fontFamily="monospace" fontSize="8">
        <text transform="translate(53 97) rotate(-90)">H. 1800 mm</text>
        <text x="474" y="13">
          FIG.02
        </text>
        <text x="474" y="78">
          FIG.03
        </text>
      </g>
      <path fill="url(#folio-line)" d="M83 130h133l-47-10h-24l-6-7H83Z" />
      <path fill="currentColor" d="M81 22h49v108H81z" />
      <path fill="currentColor" opacity=".55" d="M130 22l11 7v101h-11Z" />
      <path fill="none" stroke="white" strokeWidth="3" d="M92 50l13-13 13 13M105 37v28" />
      <text x="90" y="97" fontSize="21" fontWeight="600" fill="white">
        01
      </text>
      <path stroke="white" strokeWidth="1.5" d="M90 106h31M90 111h18M90 116h18" />
      <path stroke="currentColor" fill="#fcfbf8" strokeWidth="1.5" d="M211 54h95v68h-95z" />
      <text x="221" y="98" fontWeight="600" fontSize="28" fill="currentColor">
        A
      </text>
      <path
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        d="M256 72h38m-38 6h29m-29 15h38m-38 7h29"
      />
      <rect x="345" y="27" width="164" height="36" fill="currentColor" />
      <text x="355" y="51" fontWeight="600" fontSize="17" fill="white">
        2F
      </text>
      <path fill="none" stroke="white" strokeWidth="2" d="M393 41h43m-43 7h25m47-3h26m-9-9 9 9-9 9" />
      <rect x="345" y="91" width="164" height="30" fill={alternate ? '#ba5d35' : '#cb4626'} />
      <path fill="none" stroke="white" strokeWidth="2" d="M358 106h25m-17-9-9 9 9 9" />
      <text x="407" y="111" fontSize="13" fontWeight="600" fill="white" letterSpacing="2">
        展覽入口
      </text>
    </svg>
  )
}

type Props = { quote: Quote; page: number; highlight?: Topic; zoom: number }

export function Document({ quote: q, page, highlight, zoom }: Props) {
  const alternate = q.id === 'B'
  const clauses = terms(q)
  const print = printing(q)
  const project = print ? projects.print : projects.signs
  const mark = (key: Topic) => ({
    'data-topic': key,
    className: highlight === key ? 'fl-marked' : undefined,
  })
  return (
    <div
      className="fl-sheet"
      style={{ width: zoom + '%', maxWidth: zoom * 6.5, '--issuer': q.color } as CSSProperties}
    >
      <article className="fl-paper" aria-label={q.name + '報價單第 ' + page + ' 頁'}>
        <header>
          <div>
            <svg viewBox="0 0 49 38" fill="currentColor" aria-hidden="true">
              {print ? (
                alternate ? (
                  <path d="M0 0h17v17H0zm20 0h17v17H20zM0 20h17v17H0zm20 0h17v17H20Z" />
                ) : (
                  <path d="M1 19q21-38 42 0Q22 57 1 19Z" />
                )
              ) : alternate ? (
                <path d="M0 37 16 1h11L11 37Zm17 0L33 1h11L28 37Zm17 0L44 15h5v22Z" />
              ) : (
                <path d="M1 1h44v9H1zm0 13h34v9H1zm0 14h44v9H1Z" />
              )}
            </svg>
            <strong>
              {q.name}
              <small>{q.en}</small>
            </strong>
          </div>
          <div>
            <small>QUOTATION　/　{q.code}</small>
            {q.date}
          </div>
        </header>
        <h2>{page === 1 ? project.subject + '報價單' : '製作條款與驗收辦法'}</h2>
        <p>
          委託單位　{project.client}　　　專案　{project.name} 2027
        </p>
        {page === 1 ? (
          <>
            {print ? <PrintPlate /> : <Diagram alternate={alternate} />}
            <table {...mark('scope')}>
              <thead>
                <tr>
                  <th>報價項目</th>
                  <th>規格說明</th>
                  <th>數量</th>
                  <th>單價</th>
                  <th>小計</th>
                </tr>
              </thead>
              <tbody>
                {lines(q).map((l) => (
                  <tr key={l.name}>
                    <th>
                      {l.name}
                      <small>{l.spec}</small>
                    </th>
                    <td>{l.spec}</td>
                    <td>
                      {l.qty} {l.unit}
                    </td>
                    <td>{number(l.price)}</td>
                    <td>{number(l.amount)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <dl {...mark('total')}>
              <div>
                <dt>未稅小計</dt>
                <dd>{money(subtotal(q))}</dd>
              </div>
              <div>
                <dt>營業稅　5%</dt>
                <dd>{money(tax(q))}</dd>
              </div>
              <div>
                <dt>含稅總價</dt>
                <dd>{money(total(q))}</dd>
              </div>
            </dl>
            <p>金額以新臺幣計。交付範圍依本頁明細，製作條款詳見次頁。</p>
          </>
        ) : (
          <>
            <ol>
              {(Object.keys(clauses) as (keyof typeof clauses)[]).map((key, i) => (
                <li key={key} {...mark(key)}>
                  <b>0{i + 1}</b>
                  <div>
                    <h3>{topic[key]}</h3>
                    <p>{clauses[key]}</p>
                  </div>
                </li>
              ))}
            </ol>
            <div className="fl-sign">
              <span>委託方簽認</span>
              <span>承作方簽認</span>
            </div>
          </>
        )}
        <footer>
          <Plus size="2.5cqw" /> {q.en} <span>示範文件</span>0{page} / 02
        </footer>
      </article>
    </div>
  )
}
