import { useRef, useState } from 'react'
import { imagePath } from './catalog.tsx'
import type { ItemProps } from './Controls.tsx'

export function Gallery({ item, shop }: Pick<ItemProps, 'item'> & { shop: 'shift' | 'grid' }) {
  const frames =
    shop === 'shift'
      ? [
          ['wear-', '實穿'],
          ['', '正面'],
          ['back-', '背面'],
          ['detail-', '材質'],
        ]
      : [
          ['', '商品外觀'],
          ['scene-', '使用情境'],
          ['detail-', '局部特寫'],
        ]
  const [index, select] = useState(0)
  const [zoom, enlarge] = useState(false)
  const start = useRef<[number, number] | undefined>(undefined)
  const src = (prefix: string) => imagePath(shop, prefix + item.id)
  const [prefix, label] = frames[index]
  function change(i: number) {
    select((i + frames.length) % frames.length)
    enlarge(false)
  }
  return (
    <section className="sh-gallery" aria-label="商品相簿">
      <button
        className="sh-photo"
        aria-label={zoom ? '縮小照片' : '放大照片'}
        aria-pressed={zoom}
        onClick={() => enlarge(!zoom)}
        onTouchStart={(e) => {
          const t = e.touches[0]
          start.current = [t.clientX, t.clientY]
        }}
        onTouchEnd={(e) => {
          if (!start.current) return
          const t = e.changedTouches[0],
            dx = t.clientX - start.current[0],
            dy = t.clientY - start.current[1]
          if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) change(index + (dx < 0 ? 1 : -1))
          start.current = undefined
        }}
        onPointerMove={(e) => {
          if (e.pointerType === 'touch') return
          const box = e.currentTarget.getBoundingClientRect()
          e.currentTarget.style.setProperty(
            '--focus',
            ((e.clientX - box.left) / box.width) * 100 + '% ' + ((e.clientY - box.top) / box.height) * 100 + '%',
          )
        }}
      >
        <img key={prefix} src={src(prefix)} alt={item.name + '・' + label} />
        <span aria-live="polite">
          {index + 1} / {frames.length}　{label}　{zoom ? '−' : '＋'}
        </span>
      </button>
      <div className="sh-thumbs">
        {frames.map(([key, text], i) => (
          <button key={key} aria-pressed={i === index} onClick={() => change(i)}>
            <img src={src(key)} alt="" />
            {text}
          </button>
        ))}
      </div>
    </section>
  )
}
