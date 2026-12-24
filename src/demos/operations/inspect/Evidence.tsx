import { useState } from 'react'
import { ArrowLeftRight, ChevronLeft, ChevronRight } from 'lucide-react'
import { format, spots, type Issue } from './docket'

const sources = import.meta.glob('./*.webp', { eager: true, import: 'default' }) as Record<string, string>
export function imageFor(id: number, picture: number) {
  return sources['./' + spots[id].file + '-' + picture + '.webp']
}
const labels = ['首驗', '局部修補', '完整修補']
type Picture = { x: Issue; picture?: number; point?: number[]; onPlace?: (p: number[]) => void }
const limit = (v: number) => Math.min(100, Math.max(0, Math.round(v * 10) / 10))
export function Photo({ x, picture = 0, point, onPlace }: Picture) {
  const [px, py] = point ?? spots[x.id].pin
  return (
    <span className="pu-photo">
      <img src={imageFor(x.id, picture)} alt={spots[x.id].location + '・' + labels[picture] + '現場照'} />
      {point && <span className="pu-circle" style={{ left: px + '%', top: py + '%' }} />}
      {onPlace && (
        <button
          type="button"
          aria-label="在照片上圈註，方向鍵微調"
          className="pu-draw"
          onClick={(e) => {
            if (e.detail === 0) return
            const r = e.currentTarget.getBoundingClientRect()
            onPlace([
              limit((100 * (e.clientX - r.left)) / r.width),
              limit((100 * (e.clientY - r.top)) / r.height),
            ])
          }}
          onKeyDown={(e) => {
            const dx = Number(e.key === 'ArrowRight') - Number(e.key === 'ArrowLeft')
            const dy = Number(e.key === 'ArrowDown') - Number(e.key === 'ArrowUp')
            if (!dx && !dy) return
            e.preventDefault()
            const step = e.shiftKey ? 5 : 1
            onPlace([limit(px + step * dx), limit(py + step * dy)])
          }}
        />
      )}
    </span>
  )
}
export function MarkPhoto(props: Picture) {
  return (
    <div>
      <Photo {...props} />
      <p className="pu-help">
        點照片圈註，或用方向鍵微調。
        {props.point ? ' X ' + props.point[0] + '%　Y ' + props.point[1] + '%' : ''}
      </p>
    </div>
  )
}
export function Compare({ x, picture = x.last }: { x: Issue; picture?: number }) {
  const start = picture === 1 ? 33 : 52
  const [percent, set] = useState(start)
  return (
    <div>
      <div className="pu-overlay">
        <Photo x={x} picture={picture} />
        <div className="pu-overlay-first" style={{ clipPath: 'inset(0 ' + (100 - percent) + '% 0 0)' }}>
          <Photo x={x} />
        </div>
        <div className="pu-divider" style={{ left: percent + '%' }}>
          <span>
            <ChevronLeft size={18} />
            <ChevronRight size={18} />
          </span>
        </div>
        <input
          type="range"
          aria-label="首驗照片顯示比例"
          value={percent}
          onChange={(e) => set(+e.target.value)}
          min={0}
          max={100}
        />
        <small hidden={percent < 20}>首驗</small>
        <small hidden={percent > 71}>工班回報</small>
      </div>
      <div className="pu-comparator">
        <button aria-pressed={percent === 100} onClick={() => set(100)}>
          只看首驗
        </button>
        <button aria-pressed={percent > 0 && percent < 100} onClick={() => set(start)}>
          <ArrowLeftRight size={16} /> 拖曳比對
        </button>
        <button aria-pressed={percent === 0} onClick={() => set(0)}>
          只看回報
        </button>
      </div>
    </div>
  )
}
export function Events({ x, includePhoto = false }: { x: Issue; includePhoto?: boolean }) {
  return (
    <ol className="pu-log">
      {x.events.map((e, i) => (
        <li
          key={i}
          data-repeat={
            e.step.endsWith('通過') || (i === 0 && x.point.every((n, k) => n === e.point?.[k])) || undefined
          }
        >
          <div>
            <strong>{e.step}</strong>
            <small>
              {format(e.day)}　{e.person}
            </small>
          </div>
          <p>{e.body}</p>
          {e.picture !== undefined &&
            (includePhoto ? (
              <Photo x={x} picture={e.picture} point={e.point} />
            ) : (
              <details>
                <summary>當次照片{e.point ? '與圈註' : ''}</summary>
                <Photo x={x} picture={e.picture} point={e.point} />
              </details>
            ))}
        </li>
      ))}
    </ol>
  )
}
