import { carton, segments, type Segment } from './carton'
import { colors } from './artwork'
import { spec, type Proof } from './studio'
import { plate } from './Stage'

function offer(contents: string, name: string, type: string) {
  const url = URL.createObjectURL(new Blob([contents], { type }))
  const anchor = document.createElement('a')
  anchor.download = name
  anchor.href = url
  document.body.append(anchor)
  anchor.click()
  anchor.remove()
  setTimeout(() => URL.revokeObjectURL(url), 3000)
}
export function specification(p: Proof) {
  offer('\uFEFF' + spec(p), 'PRESS-示範規格-V' + p.version + '.txt', 'text/plain;charset=utf-8')
}
const paths = (lines: Segment[]) => lines.map(([a, b]) => 'M' + a.join(' ') + 'L' + b.join(' ')).join('')
export function template(p: Proof, finish: (ok: boolean) => void) {
  const end = () => finish(false)
  return plate(
    p.sample,
    (s) => {
      try {
        const { width: w, height: h, x, y } = s
        const { cuts, folds } = segments(carton(p.sample, 0))
        const src = s.canvas.toDataURL('image/png')
        const svg = [
          '<svg xmlns="http://www.w3.org/2000/svg" width="' +
            (w + 12) +
            'mm" height="' +
            (h + 28) +
            'mm" viewBox="' +
            [x - 6, y - 6, w + 12, h + 28].join(' ') +
            '">',
          '<title>摺作製盒｜校樣 V' + p.version + '｜操作示範，非印刷生產檔</title>',
          '<image href="' + src + '" x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '"/>',
          '<path id="cut" fill="none" stroke="' +
            colors.cut +
            '" stroke-width="0.22" d="' +
            paths(cuts) +
            '"/>',
          '<path id="crease" fill="none" stroke="' +
            colors.fold +
            '" stroke-width="0.22" stroke-dasharray="2 1" d="' +
            paths(folds) +
            '"/>',
          '<text x="' +
            x +
            '" y="' +
            (y + h + 9) +
            '" font-size="4.5" fill="#222">PRESS　V' +
            p.version +
            '・' +
            p.status +
            '　示範刀模，非印刷生產檔　｜　紅色實線裁切・綠色虛線壓摺</text>',
          '<text x="' +
            x +
            '" y="' +
            (y + h + 16) +
            '" font-size="4.5" fill="#222">Trim ' +
            (w - 6) +
            ' × ' +
            (h - 6) +
            ' mm　＋ 3 mm bleed　｜　RGB</text></svg>',
        ].join('\n')
        offer(svg, 'PRESS-示範刀模-V' + p.version + '.svg', 'image/svg+xml;charset=utf-8')
        finish(true)
      } catch {
        end()
      }
    },
    end,
  )
}
