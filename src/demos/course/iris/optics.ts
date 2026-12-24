export const steps = {
  aperture: [2, 2.8, 4, 5.6, 8, 11, 16, 22],
  shutter: [15, 30, 60, 125, 250, 500, 1000, 2000],
  iso: [100, 200, 400, 800, 1600, 3200, 6400],
}
export type Dial = keyof typeof steps
export type Settings = Record<Dial, number> & { near: boolean }
export const initial: Settings = { aperture: 5.6, shutter: 250, iso: 100, near: true }
export const evening = (lesson: number) => lesson >= 3
export const startAt = (lesson: number): Settings =>
  evening(lesson) ? { aperture: 4, shutter: 30, iso: 400, near: false } : initial
export const exposure = ({ aperture, shutter, iso }: Settings, lesson = 0) =>
  Math.log2((5.6 / aperture) ** 2 * (250 / shutter) * (iso / 100)) - (evening(lesson) ? 6 : 0)
export const display = (dial: Dial, n: number) =>
  dial === 'shutter' ? '1/' + n : dial === 'iso' ? 'ISO ' + n : 'F' + n

// Thin lens, 50 mm on a 36 mm sensor. Approximate a defocus disk with
// a Gaussian of matching variance (sigma = diameter / 4).
export function defocus(s: Settings, width: number, lesson = 0) {
  const near = evening(lesson) ? 1180 : 740
  const distance = s.near ? near : 24000
  const subject = s.near ? 24000 : near
  const disk = (50 ** 2 * Math.abs(subject - distance)) / (s.aperture * (distance - 50) * subject)
  return (disk * width) / 36 / 4
}

export const missions = [
  {
    name: '凝住風車',
    goal: '對焦風車，用 1/1000 秒或更快的快門，拍清楚花紋。',
    sample: 'F2.8　1/1000　ISO 100',
  },
  {
    name: '留下轉動軌跡',
    goal: '對焦風車，用 1/30 秒或更慢的快門，讓葉片留下弧線。',
    sample: 'F16　1/30　ISO 100',
  },
  {
    name: '看清屋瓦',
    goal: '點屋瓦對焦，光圈縮至 F8 或更小，保持 1/1000 秒以上的快門速度。',
    sample: 'F8　1/1000　ISO 800',
  },
  {
    name: '點亮紙燈籠',
    goal: '對焦近處的燈籠，光圈開到 F2.8 或更大，手持快門至少 1/60 秒。',
    sample: 'F2.8　1/60　ISO 400',
  },
  {
    name: '留住藍調時刻',
    goal: '對焦河岸店面，快門至少 1/60 秒，以 F4 或更小的光圈和 ISO 800 以下保留層次。',
    sample: 'F4　1/60　ISO 800',
  },
]
type Tip = { next: Settings; message: string }
const constraints = [
  { near: true, minShutter: 1000, maxShutter: 2000, minAperture: 2, maxAperture: 22, maxIso: 6400 },
  { near: true, minShutter: 15, maxShutter: 30, minAperture: 2, maxAperture: 22, maxIso: 6400 },
  { near: false, minShutter: 1000, maxShutter: 2000, minAperture: 8, maxAperture: 22, maxIso: 6400 },
  { near: true, minShutter: 60, maxShutter: 2000, minAperture: 2, maxAperture: 2.8, maxIso: 6400 },
  { near: false, minShutter: 60, maxShutter: 2000, minAperture: 4, maxAperture: 22, maxIso: 800 },
]
const focusHints = [
  '點左側風車，讓葉片花紋落在焦平面上。',
  '點左側風車，讓竹竿在轉動的葉片下保持清晰。',
  '點右側屋瓦，把焦點移到遠方。',
  '點左側燈籠，讓紙面紋理落在焦平面上。',
  '對焦右側店面，檢查窗框和屋簷線條。',
]
export function guidance(index: number, s: Settings): Tip | null {
  const rule = constraints[index]
  const { near, minShutter, maxShutter, minAperture, maxAperture, maxIso } = rule
  const hint = (change: Partial<Settings>, message: string): Tip => ({ next: { ...s, ...change }, message })
  if (s.near !== near) return hint({ near }, focusHints[index])
  if (s.shutter < minShutter)
    return hint(
      { shutter: minShutter },
      evening(index)
        ? '手持 50 mm 鏡頭容易手震，請調快快門至 1/60 秒。'
        : '調快快門至 1/1000 秒，縮短曝光時間。',
    )
  if (s.shutter > maxShutter)
    return hint({ shutter: maxShutter }, '降低快門速度至 1/30 秒，延長曝光就能捕捉更多轉動。')
  if (s.aperture < minAperture)
    return hint({ aperture: minAperture }, '縮小光圈到 F' + minAperture + '，增加景深。')
  if (s.aperture > maxAperture)
    return hint({ aperture: maxAperture }, '開大光圈到 F' + maxAperture + '，讓遠處的街燈化開。')
  if (s.iso > maxIso) return hint({ iso: maxIso }, 'ISO 太高容易讓暗部出現顆粒。降低至 ISO ' + maxIso + '。')
  const ev = exposure(s, index)
  if (Math.abs(ev) <= 0.33) return null
  // Fix one detent at a time. Every suggested step must keep the lesson's
  // framing constraints and strictly reduce the remaining exposure error.
  const dark = ev < 0
  const dials: Dial[] = dark ? ['aperture', 'shutter', 'iso'] : ['iso', 'aperture', 'shutter']
  for (const dial of dials) {
    const increase = dark === (dial === 'iso')
    const value = steps[dial][steps[dial].indexOf(s[dial]) + (increase ? 1 : -1)]
    if (value === undefined) continue
    const next = { ...s, [dial]: value }
    if (
      next.shutter < minShutter ||
      next.shutter > maxShutter ||
      next.aperture < minAperture ||
      next.aperture > maxAperture ||
      next.iso > maxIso
    )
      continue
    if (Math.abs(exposure(next, index)) >= Math.abs(ev)) continue
    const reason = dark ? '曝光不足。' : '曝光過度。'
    const action =
      dial === 'iso'
        ? dark
          ? '提高感光度到 ISO ' + value + '，留意暗部顆粒。'
          : '降至 ISO ' + value + '，也能減少雜訊。'
        : dial === 'aperture'
          ? dark
            ? '開大光圈到 F' + value + '，增加進光量。'
            : '縮小光圈到 F' + value + '，減少進光量。'
          : (dark ? '放慢' : '加快') + '快門到 1/' + value + ' 秒，' + (dark ? '延長曝光。' : '縮短曝光。')
    return { next, message: reason + action }
  }
  throw new Error('曝光刻度與練習門檻不符')
}
export const advice = (index: number, s: Settings) => guidance(index, s)?.message ?? null
