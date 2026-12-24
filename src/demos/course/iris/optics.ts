export const steps = {
  aperture: [2, 2.8, 4, 5.6, 8, 11, 16, 22],
  shutter: [15, 30, 60, 125, 250, 500, 1000, 2000],
  iso: [100, 200, 400, 800, 1600, 3200, 6400],
}
export type Dial = keyof typeof steps
export type Settings = Record<Dial, number> & { near: boolean }
export const initial: Settings = { aperture: 5.6, shutter: 250, iso: 100, near: true }
export const exposure = ({ aperture, shutter, iso }: Settings) =>
  Math.log2((5.6 / aperture) ** 2 * (250 / shutter) * (iso / 100))
export const display = (dial: Dial, n: number) =>
  dial === 'shutter' ? '1/' + n : dial === 'iso' ? 'ISO ' + n : 'F' + n

// Thin lens, 50 mm on a 36 mm sensor. Approximate a defocus disk with
// a Gaussian of matching variance (sigma = diameter / 4).
export function defocus(s: Settings, width: number) {
  const distance = s.near ? 740 : 24000
  const subject = s.near ? 24000 : 740
  const disk = 50 ** 2 * Math.abs(subject - distance) / (s.aperture * (distance - 50) * subject)
  return disk * width / 36 / 4
}

export const missions = [
  { name: '凝住風車', goal: '對焦風車，用 1/1000 秒或更快的快門，拍清楚花紋。', sample: 'F2.8　1/1000　ISO 100' },
  { name: '留下轉動軌跡', goal: '對焦風車，用 1/30 秒或更慢的快門，讓葉片留下弧線。', sample: 'F16　1/30　ISO 100' },
  { name: '看清屋瓦', goal: '點屋瓦對焦，光圈縮至 F8 或更小，保持 1/1000 秒以上的快門速度。', sample: 'F8　1/1000　ISO 800' },
]
export function advice(index: number, s: Settings): string | null {
  if (index === 2 && s.near) return '點一下取景器右側的屋瓦，把焦點移到遠方。'
  if (index !== 2 && !s.near) return '點一下取景器左側的風車，把焦點移回前景。'
  if (index === 1 && s.shutter > 30) return '降低快門速度，延長曝光就能捕捉更多轉動。'
  if (index !== 1 && s.shutter < 1000) return '調快快門至 1/1000 秒或更快，縮短曝光時間。'
  if (index === 2 && s.aperture < 8) return '將光圈數字調到 8 或更高，增加景深。'
  const ev = exposure(s)
  if (ev < -.33) return index === 2 || s.aperture === 2 ? '曝光不足。調高 ISO 能提亮影像，也會增加雜訊。' : '曝光不足。調小 F 值讓更多光進入鏡頭。'
  if (ev > .33) return s.iso > 100 ? '曝光過度。降低 ISO 也能減少雜訊。' : '曝光過度。調高 F 值，縮小光圈。'
  return null
}
