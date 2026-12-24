import { type camera, centre, halfScreen, level, rowDepth, screen, screenTop, type Point } from './auditorium.ts'

type Fill = string | CanvasGradient

export function paintHall(ctx: CanvasRenderingContext2D, view: ReturnType<typeof camera>, width: number, height: number, film='orbit') {
  // Reflections take on the colours of the projected still. The exit,
  // ceiling and aisle lights keep the theatre's own warm colour.
  const [right,left] = film==='pier'?['#fe4e34','#539db4']:film==='south'?['#e9e3ba','#61c7bd']:['#ff9652','#9871b3']
  const { eye, project: p } = view
  const unit = width / 1060
  const edge = 5.48, ceiling = 5.42

  function path(points: Point[]) {
    ctx.beginPath()
    for (const [x, y] of points) ctx.lineTo(x, y)
  }
  function polygon(ink: Fill, ...points: Point[]) {
    path(points)
    ctx.closePath()
    ctx.fillStyle = ink
    ctx.fill()
  }
  function line(color: Fill, size: number, ...points: Point[]) {
    path(points)
    ctx.lineWidth = size * unit
    ctx.strokeStyle = color
    ctx.stroke()
  }
  function gradient(start: Point, end: Point, stops: [number, string][]) {
    const fill = ctx.createLinearGradient(start[0], start[1], end[0], end[1])
    for (const [t, color] of stops) fill.addColorStop(t, color)
    return fill
  }
  function glow([x, y]: Point, r: number, tint: string) {
    const fill = ctx.createRadialGradient(x, y, 0, x, y, r)
    fill.addColorStop(0, tint)
    fill.addColorStop(1, 'transparent')
    ctx.fillStyle = fill
    ctx.fillRect(x - r, y - r, r * 2, r * 2)
  }

  ctx.fillStyle = '#08080c'
  ctx.fillRect(0, 0, width, height)
  // The low stage and a carpeted floor catch the screen's warm reflected light.
  glow(p(1.2, .3, 1), width * .48, right+'38')
  const floor = gradient(p(0, 0, 0), p(0, 0, 4.8), [[0, '#100f14'], [.36, '#382324'], [1, '#110e13']])
  polygon(floor, p(-edge, 0, 0), p(edge, 0, 0), p(edge, 0, eye.z), p(-edge, 0, eye.z))
  polygon('#100d11', p(-edge, 0, 0), p(edge, 0, 0), p(edge, ceiling, 0), p(-edge, ceiling, 0))
  for (let i = -54; i < 55; i++) {
    line('#2b212280', .9, p(i / 10, 0, 0), p(i / 10, ceiling, 0))
  }
  for (const side of [-1, 1]) {
    const x = edge * side
    const back = eye.z + 1.8
    for (let i = 0; i < back; i += 1.1) {
      const end = i + 1.08
      const c = p(x, 2, i), d = p(x, 2, end)
      if (c[2] < .15 || (side < 0 ? c[0] < -width * .08 : c[0] > width * 1.08)) break
      const panel = gradient(c, [d[0], c[1], d[2]], [[0, '#131319'], [.08, '#262329'], [.82, '#16151b'], [1, '#09090d']])
      polygon(panel, p(x, 0, i), p(x, ceiling, i), p(x, ceiling, end), p(x, 0, end))
      for (let j = 1; j < 8; j++) {
        const z = i + j * .13
        line('#05050770', .9, p(x, 0, z), p(x, ceiling, z))
      }
      // Recessed vertical light between pairs of sound-absorbing panels.
      if (Math.round(i / 1.1) % 2 === 1) {
        const bottom = p(x, 1 + i * .1, i), top = p(x, ceiling - .36, i)
        const reflection = gradient(top, bottom, [[0, '#ff916000'], [.46, '#ff926883'], [1, '#ff916000']])
        line(reflection, 1.7, top, bottom)
        glow(p(x, 3.3, i), width * .064, '#ff814e16')
      }
    }
    const upper = p(x, ceiling - .18, 0)
    const last = p(x, ceiling - .18, back)
    line('#09080a', 10, upper, last)
    line('#ffad73ad', 1.3, upper, last)
    const exit = side * 4.87
    polygon('#0c0c0f', p(exit - .4, 0, .03), p(exit - .4, 2, .03), p(exit + .4, 2, .03), p(exit + .4, 0, .03))
    polygon('#58d5a78c', p(exit - .14, 2.05, .04), p(exit + .14, 2.05, .04), p(exit + .14, 2.17, .04), p(exit - .14, 2.17, .04))
    line('#dbfff0d9', 1, p(exit - side * .09, 2.11, .04), p(exit + side * .07, 2.11, .04))
    line('#dbfff0d9', 1, p(exit, 2.15, .04), p(exit + side * .07, 2.11, .04), p(exit, 2.07, .04))
    glow(p(exit, 2.11, .04), width * .024, '#6dffaa28')
  }
  for (let z = .6; z < eye.z; z += 1.2) {
    line('#33303899', 1, p(-edge, ceiling, z), p(edge, ceiling, z))
    for (const x of [-4.2, -2.4, 2.4, 4.2]) {
      const light = p(x, ceiling, z)
      glow(light, unit * 12, '#ffba8534')
      line('#ffd5b884', 1.2, p(x - .04, ceiling, z), p(x + .04, ceiling, z))
    }
  }

  for (let j = 2; j >= 0; j--) {
    const y = .29 + j * .205, z = .98 - j * .21, x = 4.18
    const face = gradient(p(0, y, z), p(0, y - .19, z), [[0, '#0b080a'], [1, '#21181c']])
    polygon(face, p(-x, y, z), p(x, y, z), p(x, y - .29, z), p(-x, y - .29, z))
    polygon('#322429', p(-x, y, z), p(x, y, z), p(x, y, z - .21), p(-x, y, z - .21))
    for (const side of [-1, 1]) {
      polygon('#1a1519', p(x * side, y, z), p(x * side, y, z - .21), p(x * side, 0, z - .21), p(x * side, 0, z))
      line('#fac4859c', 1, p(side * 3.6, y, z), p(side * 4.05, y, z))
      glow(p(side * 3.85, y, z), unit * 20, '#ffb2781c')
    }
    line('#ec945c45', .9, p(-x, y, z), p(x, y, z))
  }
  const corners = [p(-halfScreen, screenTop, 0), p(halfScreen, screenTop, 0),
    p(halfScreen, screen.bottom, 0), p(-halfScreen, screen.bottom, 0)]
  glow(p(1.6, 2.64, 0), width * .36, right+'38')
  glow(p(-2.6, 3, 0), width * .28, left+'33')
  line('#050509', 11, ...corners, corners[0])
  line(right+'90', 1.2, ...corners, corners[0])
  ctx.globalCompositeOperation = 'destination-out'
  polygon('#000', ...corners)
  ctx.globalCompositeOperation = 'source-over'

  // Draw the raked steps and upholstery from the front row towards the viewer.
  for (let row = 0; rowDepth(row) + .12 < eye.z; row++) {
    const z = rowDepth(row) + .12, y = level(row)
    for (const side of [-1, 1]) {
      const x = side * 2.84
      for (let j = 0; j < 2; j++) {
        const rise = y + (level(row + 1) - y) * j / 2, depth = z + j * .58
        polygon('#120e10', p(x - .54, rise, depth), p(x + .54, rise, depth),
          p(x + .54, rise, depth + .58), p(x - .54, rise, depth + .58))
        line('#573122', 1.3, p(x - .42, rise, depth), p(x + .42, rise, depth))
        for (const dx of [-.36, .36]) {
          line('#ffb575', 1.6, p(x + dx - .04, rise, depth), p(x + dx + .04, rise, depth))
          glow(p(x + dx, rise, depth), width * .012, '#ffad6524')
        }
      }
    }

    for (let number = 1; number <= 10; number++) {
      const x = centre(number)
      const top = y + 1.082
      const at = (u: number, down: number, offset = 0) => p(x + u, top - down, z + offset)
      const peak = at(0, 0), foot = at(0, .44)
      if (peak[2] < .2 || at(.4, 0)[0] < 0 || at(-.4, 0)[0] > width) continue
      function cushion(inset: number, down: number, depth: number, fill: Fill, piping: string) {
        const w = .35 - inset
        const point = (u: number, v: number) => at(u, down + v, depth + u * u * .28)
        const start = point(-w, .8)
        ctx.beginPath()
        ctx.moveTo(start[0], start[1])
        function curve(a: Point, b: Point, c: Point) {
          ctx.bezierCurveTo(a[0], a[1], b[0], b[1], c[0], c[1])
        }
        curve(point(-w, .14), point(-w - .03, .018), point(-w + .11, .007))
        curve(point(-.13, -.006), point(.13, -.006), point(w - .11, .007))
        curve(point(w + .03, .018), point(w, .14), point(w, .8))
        ctx.closePath()
        ctx.fillStyle = fill
        ctx.fill()
        ctx.strokeStyle = piping
        ctx.lineWidth = unit * Math.min(1.6, 3 / peak[2])
        ctx.stroke()
      }
      const rim = gradient(peak, foot, [[0, '#aa6c4d'], [.025, '#56332e'], [.17, '#321f23'], [.75, '#0c0a0e']])
      const leather = gradient(peak, foot, [[0, '#623a32'], [.1, '#331f22'], [.23, '#21171b'], [.85, '#0e0c10']])
      cushion(0, 0, -.055, rim, right+'65')
      cushion(.021, .022, .021, leather, '#28191a')
      const bevel = gradient(at(-.34, .07), at(.34, .07), [
        [0, '#0b080dc0'], [.19, '#faa7a004'], [.5, '#0b080d1c'], [.82, '#ffc0a40a'], [1, '#0b080dc0'],
      ])
      cushion(.031, .032, .023, bevel, '#0b080d91')
    }
  }

  glow(p(1.7, 1.3, 0), width * .21, right+'1d')
  const shade = ctx.createRadialGradient(width / 2, height * .35, height * .26, width / 2, height * .35, width * .61)
  shade.addColorStop(0, 'transparent')
  shade.addColorStop(1, '#03040bb0')
  ctx.fillStyle = shade
  ctx.fillRect(0, 0, width, height)
}
