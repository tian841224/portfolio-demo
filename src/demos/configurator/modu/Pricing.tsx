import { useState } from 'react'
import { ArrowLeft, ArrowRight, Download, Trash2 } from 'lucide-react'
import { Front } from './Editor'
import { scale, money, frames } from './cabinet'
import { changes, invoice, analyse, printable, type Design, type Version } from './planner'

function download(d: Design) {
  const url = URL.createObjectURL(new Blob([printable(d)], { type: 'text/html;charset=UTF-8' }))
  const a = document.createElement('a')
  a.href = url
  a.download = 'MODU-' + d.c.columns + 'x' + d.c.rows + '.html'
  a.click()
  window.setTimeout(() => URL.revokeObjectURL(url), 30000)
}
export function Offer({
  design,
  change,
  copy,
  check,
  edit,
}: {
  design: Design
  change: (d: Design) => void
  copy: () => void
  check: () => void
  edit: () => void
}) {
  const fit = analyse(design)
  const { c, install } = design
  const { lines, frame, extras, anchors, total } = invoice(design)
  const [error, setError] = useState(false)
  return (
    <main className="mo-doc">
      <section>
        <button className="mo-subtle" onClick={edit}>
          <ArrowLeft />
          回到編輯
        </button>
        <h2>櫃體估價單</h2>
        <p>
          尺寸 {scale(c)}　{c.columns} 列 × {c.rows} 層
        </p>
        <div className="mo-diagram">
          <Front spec={c} />
        </div>
        <div className="mo-install" role="group" aria-label="安裝方式">
          <button aria-pressed={install} onClick={() => change({ ...design, install: true })}>
            到府安裝
          </button>
          <button aria-pressed={!install} onClick={() => change({ ...design, install: false })}>
            自行安裝
          </button>
        </div>
        <p>
          {anchors > 0 ? '三層以上須固定於合適牆面，已含防傾倒配件。' : ''}
          {install
            ? '安裝費為基本費 900 元，每格另計 210 元。'
            : '自行組裝請使用配套五金，並依現場牆體做好防傾倒措施。'}
        </p>
        <p>配送費為基本費 600 元，每格另計 80 元。</p>
        <button className="mo-subtle" onClick={copy}>
          暫存比較
        </button>
      </section>
      <section>
        <h3>
          項目明細 <span>NT$ ・含稅</span>
        </h3>
        <div className="mo-item">
          <b>{frames[c.frame]}框架與腳座</b>
          <span>{money(frame)}</span>
        </div>
        {lines.map((l) => (
          <div className="mo-item" key={l.key}>
            <em>{l.key}</em>
            {l.item}
            <span>{money(l.price)}</span>
          </div>
        ))}
        {extras.map((l) => (
          <div className="mo-item" key={l.item}>
            {l.item}
            <span>{money(l.price)}</span>
          </div>
        ))}
        <div className="mo-item mo-sum">
          合計<span>NT$ {money(total)}</span>
        </div>
        {!fit.ok ? (
          <>
            <p className="mo-error">尺寸衝突，調整後可下載。</p>
            <button className="mo-action" onClick={check}>
              檢查尺寸
              <ArrowRight />
            </button>
          </>
        ) : (
          <button
            className="mo-action"
            onClick={() => {
              try {
                download(design)
                setError(false)
              } catch {
                setError(true)
              }
            }}
          >
            匯出估價單 <Download />
          </button>
        )}
        {error && (
          <p className="mo-error" role="alert">
            無法下載，請檢查瀏覽器設定後重試。
          </p>
        )}
        <p>此為展示試算，陳設品不在估價範圍內。下載的 HTML 檔可離線開啟和列印。</p>
      </section>
    </main>
  )
}

export const number = (n: number) => '方案 ' + String(n).padStart(2, '0')
const room = ({ space: s }: Design) => [s.wall, s.ceiling, s.depth].join(' × ') + ' cm'
const valid = (d: Design) => (analyse(d).ok ? '符合淨空' : '有尺寸衝突')
const cost = (d: Design) => 'NT$ ' + money(invoice(d).total)
type CompareProps = {
  design: Design
  copies: Version[]
  apply: (d: Design) => void
  copy: () => void
  remove: (id: number) => void
  back: () => void
}
export function Compare({ design: d, copies, apply, copy, remove, back }: CompareProps) {
  const [id, pick] = useState<number>()
  const [confirm, ask] = useState(false)
  const version = copies.find((v) => v.id === id) ?? copies[0]
  if (!version)
    return (
      <main className="mo-compare">
        <h2>比較方案</h2>
        <p>先保留一份配置，再調整櫃體。可在這裡逐格比較價格與設計。</p>
        <button className="mo-action" onClick={copy}>
          暫存目前配置
        </button>
        <button className="mo-subtle" onClick={back}>
          回到編輯
        </button>
      </main>
    )
  const ref = version.design
  const delta = invoice(d).total - invoice(ref).total
  const edits = changes(d, ref)
  return (
    <main className="mo-compare">
      <button className="mo-subtle" onClick={back}>
        <ArrowLeft />
        回到編輯
      </button>
      <h2>比較方案</h2>
      <p>
        目前配置
        {delta
          ? '比 ' + number(version.id) + (delta > 0 ? ' 多 ' : ' 省 ') + 'NT$ ' + money(Math.abs(delta))
          : '與 ' + number(version.id) + ' 同價'}
        。
      </p>
      <table>
        <thead>
          <tr>
            <th scope="col">項目</th>
            <th scope="col">目前配置</th>
            <th scope="col">
              <select
                aria-label="對照版本"
                value={version.id}
                onChange={(e) => {
                  pick(+e.target.value)
                  ask(false)
                }}
              >
                {copies.map((v) => (
                  <option key={v.id} value={v.id}>
                    {number(v.id)}
                  </option>
                ))}
              </select>
            </th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <th scope="row">正面圖</th>
            {[d, ref].map((v, i) => (
              <td key={i}>
                <div className="mo-diagram">
                  <Front spec={v.c} />
                </div>
              </td>
            ))}
          </tr>
          {[
            ['合計', cost(d), cost(ref)],
            ['櫃體', scale(d.c), scale(ref.c)],
            ['框架', frames[d.c.frame], frames[ref.c.frame]],
            ['淨空', room(d), room(ref)],
            ['通道', d.space.aisle + ' cm', ref.space.aisle + ' cm'],
            ['檢查', valid(d), valid(ref)],
            ['安裝', d.install ? '到府安裝' : '自行安裝', ref.install ? '到府安裝' : '自行安裝'],
            ...invoice(d).extras.map((l, i) => [
              i === 0 ? '固定組' : i === 1 ? '配送費' : '安裝費',
              money(l.price),
              money(invoice(ref).extras[i].price),
            ]),
            ...edits.map((l) => [l.id, l.left, l.right]),
          ].map(([name, left, right]) => (
            <tr key={name} data-diff={left !== right}>
              <th scope="row">{name}</th>
              <td>{left}</td>
              <td>{right}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p>只列出有更動的格位。套用會一併還原空間尺寸和安裝方式，可用「復原」回到目前配置。</p>
      <div className="mo-actions">
        {confirm ? (
          <>
            <p>刪除 {number(version.id)} 後無法復原。</p>
            <button
              onClick={() => {
                remove(version.id)
                ask(false)
              }}
            >
              確認刪除
            </button>
            <button className="mo-subtle" onClick={() => ask(false)}>
              保留方案
            </button>
          </>
        ) : (
          <>
            <button className="mo-subtle" onClick={() => ask(true)}>
              <Trash2 />
              刪除版本
            </button>
            <button className="mo-action" onClick={() => apply(ref)}>
              套用此版本
              <ArrowRight />
            </button>
          </>
        )}
      </div>
    </main>
  )
}
