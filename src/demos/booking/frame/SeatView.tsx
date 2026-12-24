import { useLayoutEffect, useRef } from 'react'

import { advance, camera, filmMatrix, spectator, still } from './auditorium.ts'
import { paintHall } from './cinema.ts'

export default function SeatView({ seat, poster, film }: { seat: string; poster: string; film: string }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const image = useRef<HTMLImageElement>(null)
  const travel = useRef<(destination: string) => void>(null)

  useLayoutEffect(() => {
    const layer = canvas.current!
    const picture = image.current!
    if (!layer.clientWidth || !layer.clientHeight) return
    const ctx = layer.getContext('2d')
    if (!ctx) return
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)')
    let target = spectator(seat)
    let motion = still(target)
    let frame = 0,
      previous = 0,
      frequency = 0
    let width = 0,
      height = 0

    function draw() {
      const view = camera(motion.eye, width, height)
      picture.style.transform = 'matrix3d(' + filmMatrix(view.project).join(',') + ')'
      paintHall(ctx!, view, width, height, film)
    }
    function resize() {
      width = layer.clientWidth
      height = layer.clientHeight
      if (!width || !height) return
      const scale = Math.min(window.devicePixelRatio || 1, 2, 1920 / width)
      layer.width = Math.round(width * scale)
      layer.height = Math.round(height * scale)
      ctx!.setTransform(layer.width / width, 0, 0, layer.height / height, 0, 0)
      draw()
    }
    function tick(now: number) {
      frame = 0
      motion = advance(motion, target, Math.max(0, now - previous) / 1000, frequency)
      previous = now
      draw()
      if (motion.eye !== target) frame = requestAnimationFrame(tick)
    }
    function settle() {
      cancelAnimationFrame(frame)
      frame = 0
      motion = still(target)
      draw()
    }
    travel.current = (destination) => {
      const next = spectator(destination)
      if (target.x === next.x && target.row === next.row) return
      target = next
      if (preference.matches) return settle()
      const distance = Math.hypot(target.x - motion.eye.x, target.z - motion.eye.z)
      frequency = 12 + 11 / (1 + distance * 0.45)
      if (!frame) {
        previous = performance.now()
        frame = requestAnimationFrame(tick)
      }
    }
    resize()
    const observer = new ResizeObserver(resize)
    observer.observe(layer)
    preference.addEventListener('change', settle)
    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      preference.removeEventListener('change', settle)
      travel.current = null
    }
  }, [film])

  useLayoutEffect(() => {
    travel.current?.(seat)
  }, [seat])

  return (
    <span
      role="img"
      aria-label={seat + ' 座位的模擬觀影視角'}
      style={{
        display: 'block',
        position: 'relative',
        inset: 0,
        width: '100%',
        height: '100%',
        overflow: 'hidden',
        background: '#08080c',
      }}
    >
      <img
        ref={image}
        alt=""
        src={poster}
        draggable={false}
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          width: 1923,
          height: 818,
          objectFit: 'cover',
          maxWidth: 'none',
          transformOrigin: '0 0',
        }}
      />
      <canvas
        ref={canvas}
        aria-hidden="true"
        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}
      />
    </span>
  )
}
