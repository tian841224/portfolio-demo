import { useRef, useState } from 'react'
import { imagePath, type Shop } from './catalog.tsx'
import type { ItemProps } from './Controls.tsx'

type Photo = [prefix: string, label: string]

const fieldLabels = [
  '桌面比例',
  '隨身收納',
  '實戴',
  '雙機擺位',
  '讀卡',
  '外出',
  '數字鍵區',
  '平板搭配',
  '手握',
  '桌墊搭配',
  '旅途收納',
  '掌心比例',
  '掛載',
  '隨身收納',
  '外接硬碟',
]

export function photosFor(shop: Shop, id: number, alternate = false): Photo[] {
  switch (shop) {
    case 'mori':
    case 'friday':
    case 'serie': {
      const color = shop === 'mori' && alternate ? 'alt-' : ''
      const photos: Photo[] = [
        [color, '實穿'],
        [color + 'flat-', '單品'],
        [color + 'detail-', '細節'],
        [color + 'street-', '穿搭'],
      ]
      if (shop === 'mori') photos.push([alternate ? '' : 'alt-', '另一色'])
      return photos
    }
    case 'shift':
      return [
        ['wear-', '實穿'],
        ['', '正面'],
        ['back-', '背面'],
        ['detail-', '材質'],
        ['street-', '街拍'],
      ]
    case 'grid': {
      const photos: Photo[] = [
        ['', '商品外觀'],
        ['scene-', '使用情境'],
        ['detail-', '局部特寫'],
        ['field-', fieldLabels[id - 1]],
      ]
      if (id >= 4 && id <= 6) photos.push(['kit-', ['窗邊擺位', '外出攜帶', '手機搭配'][id - 4]])
      return photos
    }
    case 'eclat':
      return [
        ['', '作品'],
        ['scene-', '佩戴'],
        ['detail-', '工藝'],
        ['extra-', '靜物'],
      ]
    case 'hiyori':
      return [
        ['', '全貌'],
        ['scene-', ['沖煮', '手持', '盛盤', '晾掛', '茶席', '夜燈'][id - 1]],
        ['detail-', '材質'],
        ['extra-', ['組件', '杯型', '疊放', '覆蓋', '尺寸對照', '日光'][id - 1]],
      ]
    case 'rove':
      return [
        ['', '外觀'],
        ['extra-', id === 5 ? '正反面' : '內部'],
        ['detail-', ['輪組', '提把', '拉桿', '拉鍊', '帶扣', '提帶'][id - 1]],
        ['scene-', '旅途'],
      ]
  }
}

export function Gallery({ item, shop, alternate }: Pick<ItemProps, 'item'> & { shop: Shop; alternate?: boolean }) {
  const frames = photosFor(shop, item.id, alternate)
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
    <section
      className="sh-gallery"
      aria-label="商品相簿"
      onKeyDown={(e) => {
        if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return
        e.preventDefault()
        change(index + (e.key === 'ArrowRight' ? 1 : -1))
      }}
    >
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
        <img key={src(prefix)} src={src(prefix)} alt={item.name + '・' + label} />
        <span aria-live="polite">
          {index + 1} / {frames.length}　{label}　{zoom ? '−' : '＋'}
        </span>
      </button>
      {shop === 'shift' && (
        <figure className="sf-second">
          <img
            src={src(prefix === 'street-' ? 'wear-' : 'street-')}
            alt={item.name + (prefix === 'street-' ? '棚拍參考' : '街頭搭配')}
          />
          <figcaption>{prefix === 'street-' ? 'STUDIO' : 'ON THE STREET'}</figcaption>
        </figure>
      )}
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
