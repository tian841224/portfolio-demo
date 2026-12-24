import { useLayoutEffect, useRef } from 'react'
import poster from './orbit.webp'
import { camera, filmMatrix } from './auditorium.ts'
import { paintHall } from './cinema.ts'

export default function SeatView({ seat }: { seat: string }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const image = useRef<HTMLImageElement>(null)

  useLayoutEffect(() => {
    const layer = canvas.current
    const picture = image.current
    if (!layer || !picture) return
    let lastWidth = 0, lastHeight = 0, lastScale = 0
    function draw() {
      if (!layer || !picture) return
      const { clientWidth: width, clientHeight: height } = layer
      if (!width || !height) return
      const scale = Math.min(window.devicePixelRatio || 1, 2, 2400 / width)
      if (width === lastWidth && height === lastHeight && scale === lastScale) return
      lastWidth = width
      lastHeight = height
      lastScale = scale
      layer.width = Math.round(width * scale)
      layer.height = Math.round(height * scale)
      const ctx = layer.getContext('2d')
      if (!ctx) return
      ctx.setTransform(layer.width / width, 0, 0, layer.height / height, 0, 0)
      const matrix = filmMatrix(camera(seat, width, height).project)
      picture.style.transform = 'matrix3d(' + matrix.join(',') + ')'
      paintHall(ctx, seat, width, height)
    }
    draw()
    if (typeof ResizeObserver !== 'undefined') {
      const observer = new ResizeObserver(draw)
      observer.observe(layer)
      return () => observer.disconnect()
    }
    window.addEventListener('resize', draw)
    return () => window.removeEventListener('resize', draw)
  }, [seat])

  return (
    <span role="img" aria-label={seat + ' 座位的模擬觀影視角'}
      style={{ display: 'block', position: 'relative', inset: 0, width: '100%', height: '100%', overflow: 'hidden', background: '#08080c' }}>
      <img ref={image} alt="" src={poster} draggable={false}
        style={{ position: 'absolute', left: 0, top: 0, width: 1923, height: 818, maxWidth: 'none', transformOrigin: '0 0' }} />
      <canvas ref={canvas} aria-hidden="true" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} />
    </span>
  )
}
