// 以油滴脫離後的半徑為單位，場景縮放時管口與油滴共用同一個座標系。
export const drop = { tip: 1247, height: 283, radius: 41, opening: 24, rim: 606 }

const release = .41
const duration = .49
const stretch = 1.78
const unit = (v: number) => Math.min(1, Math.max(0, v))

export function serumFrame(progress: number) {
  const build = unit(progress / release)
  const flight = unit((progress - release) / duration)
  const distance = (drop.rim - drop.height) / drop.radius + 1.2
  // 掛在管口時因重力拉長。脫離的第一刻延續原來的速度，此後位移與時間平方成正比。
  const speed = (stretch - .61) * duration / release
  const y = .61 + (stretch - .61) * build + speed * flight + (distance - stretch - speed) * flight ** 2
  // 表面張力讓斷開的細頸收回，液滴短暫橫向擴張，再收成圓形。
  const settle = 1 - (1 - unit(flight * 4.5)) ** 3
  const width = .69 + .22 * build + .09 * settle - .065 * Math.sin(13 * flight) * Math.exp(-4 * flight)
  const height = .69 + .36 * build - .05 * settle + .065 * Math.sin(13 * flight) * Math.exp(-4 * flight)
  const neck = drop.opening / drop.radius * (1 - build ** 3)
  const top = -Math.min(y, stretch) * (1 - settle) - height * settle
  const shoulder = neck * (1 - .46 * build) + .552 * width * settle
  const bend = top * (.57 + .43 * settle)
  const side = top * .48 * (1 - settle) - .552 * height * settle
  // 上半部隨頸部收合，下半部保留連續的弧面，兩側切線垂直。
  const path = [
    `M${-neck} ${top} H${neck}`,
    `C${shoulder} ${bend} ${width} ${side} ${width} 0`,
    `C${width} ${height * .552} ${width * .552} ${height} 0 ${height}`,
    `C${-width * .552} ${height} ${-width} ${height * .552} ${-width} 0`,
    `C${-width} ${side} ${-shoulder} ${bend} ${-neck} ${top}Z`,
  ].join(' ')
  return { y, width, height, top, path, flight }
}
