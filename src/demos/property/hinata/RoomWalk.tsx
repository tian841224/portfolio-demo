import { useEffect, useImperativeHandle, useRef, type Ref } from 'react'
import * as T from 'three'
import { entrance, free, Walker, units, type Pose, type WalkHandle, type WalkKey } from './floorplan'
import { MovingResolution } from './movingResolution'
import { interior } from './interior'
import type { Layout } from './homes'

type Props = {
  ref?: Ref<WalkHandle>
  layout: Layout
  initialPose?: Pose
  onMove: (pose: Pose) => void
  onUnavailable: () => void
  onReady?: () => void
  active?: boolean
}
const keys: Record<string, WalkKey> = {
  ArrowUp: 'forward', ArrowDown: 'back', ArrowLeft: 'left', ArrowRight: 'right',
  w: 'forward', s: 'back', a: 'strafeLeft', d: 'strafeRight',
}
const clampPitch = (pitch: number) => Math.min(1.1, Math.max(-1.25, pitch))

export default function RoomWalk(props: Props) {
  const { layout, active = true } = props
  const canvas = useRef<HTMLCanvasElement>(null)
  const callbacks = useRef(props)
  const controls = useRef<WalkHandle | null>(null)
  const stop = useRef(() => {})
  useEffect(() => { callbacks.current = props })
  useEffect(() => { if (!active) stop.current() }, [active])
  useImperativeHandle(props.ref, () => ({
    move: (...args) => controls.current?.move(...args),
    turn: angle => controls.current?.turn(angle),
    visit: room => controls.current?.visit(room),
    reset: () => controls.current?.reset(),
  }), [])

  useEffect(() => {
    const target = canvas.current!
    let renderer: T.WebGLRenderer
    let slow = false
    try {
      const context = target.getContext('webgl2', { alpha: false, antialias: true, powerPreference: 'low-power' })
      if (!context) throw new Error('WebGL 2 unavailable')
      const info = context.getExtension('WEBGL_debug_renderer_info')
      slow = !!info && /swiftshader|llvmpipe|software/i.test(context.getParameter(info.UNMASKED_RENDERER_WEBGL))
      renderer = new T.WebGLRenderer({ canvas: target, context })
    } catch {
      callbacks.current.onUnavailable()
      return
    }
    const scene = new T.Scene()
    const camera = new T.PerspectiveCamera(60, 1, .45, 2600)
    let apartment: ReturnType<typeof interior>
    const start = callbacks.current.initialPose
    const walker = new Walker(layout, start && free(layout, start.x, start.z) ? start : entrance(layout))
    let drag: { x: number; y: number; pointer: number; changed: boolean } | null = null
    let frame = 0
    let probe = 0
    let polish = 0
    let disposed = false
    let ready = false
    let loaded = false
    const budget = new MovingResolution(slow)
    function invalidate() {
      if (!frame && loaded && !disposed) frame = requestAnimationFrame(render)
    }
    function render(stamp: number) {
      frame = 0
      clearTimeout(polish)
      walker.tick(stamp)
      let ceiling = Infinity
      if (walker.moving || drag?.changed) {
        ceiling = budget.begin(stamp)
        // Queue the timing probe first so it runs before the next redraw.
        probe = requestAnimationFrame(next => budget.complete(stamp, next))
        if (drag) {
          drag.changed = false
          // A paused drag should look as crisp as a released pointer.
          if (Number.isFinite(ceiling)) polish = window.setTimeout(invalidate, 180)
        }
      }
      if (walker.moving) invalidate()
      const pose = walker.pose
      callbacks.current.onMove(pose)
      size(ceiling)
      camera.position.set(pose.x, units(layout) * 1.5, pose.z)
      // Vertical lens shift keeps architectural verticals straight when
      // viewing a room. Steeper manual looks still tilt the lens naturally.
      const shift = T.MathUtils.clamp(pose.pitch, -.29, .29) * .88
      camera.rotation.set(pose.pitch-shift, -pose.yaw, 0, 'YXZ')
      camera.projectionMatrix.elements[9] = Math.tan(shift)*camera.projectionMatrix.elements[5]
      camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()
      const u = layout === 'east' ? pose.x : 400 - pose.x
      apartment.mirror.visible = u > 191 && u < 260 && pose.z > 127
      renderer.render(scene, camera)
      if (!ready) { ready = true; callbacks.current.onReady?.() }
    }

    function size(ceiling: number) {
      const { clientWidth: w, clientHeight: h } = target
      if (!w || !h) return
      const ratio = Math.min(window.devicePixelRatio, 1.75, 1480 / w, ceiling / w)
      const width = Math.ceil(w * ratio), height = Math.ceil(h * ratio)
      if (target.width === width && target.height === height && camera.aspect === w / h) return
      renderer.setSize(width, height, false)
      camera.aspect = w / h
      camera.fov = T.MathUtils.radToDeg(2 * Math.atan(Math.tan(41 * Math.PI / 180) / camera.aspect))
      camera.updateProjectionMatrix()
    }
    function clear() { walker.clear(); drag = null; invalidate() }
    function visit(room: number) {
      clear()
      walker.pose = entrance(layout, room)
      invalidate()
    }
    function move(key: WalkKey, down: boolean, time = performance.now()) {
      if (callbacks.current.active === false) return
      walker.input(key, down, time)
      if (!down) callbacks.current.onMove(walker.pose)
      invalidate()
    }
    function keyboard(event: KeyboardEvent) {
      if (callbacks.current.active === false || event.altKey || event.ctrlKey || event.metaKey) return
      if (event.target instanceof HTMLElement && event.target.closest('input,select,textarea,[contenteditable="true"]')) return
      const key = keys[event.key.length === 1 ? event.key.toLowerCase() : event.key]
      if (!key) return
      event.preventDefault()
      if (!event.repeat) move(key, event.type === 'keydown', event.timeStamp)
    }
    function down(e: PointerEvent) {
      if (callbacks.current.active === false || !e.isPrimary || e.button !== 0) return
      target.setPointerCapture(e.pointerId)
      drag = { x: e.clientX, y: e.clientY, pointer: e.pointerId, changed: false }
      target.style.cursor = 'grabbing'
    }
    function look(e: PointerEvent) {
      if (!drag || drag.pointer !== e.pointerId) return
      const unit = 2.2 / Math.max(360, target.clientWidth)
      const pose = walker.pose
      walker.pose = { ...pose, yaw: pose.yaw - (e.clientX - drag.x) * unit, pitch: clampPitch(pose.pitch + (e.clientY - drag.y) * unit) }
      drag.x = e.clientX
      drag.y = e.clientY
      drag.changed = true
      invalidate()
    }
    function up() { drag = null; target.style.cursor = 'grab'; invalidate() }
    function lost() { callbacks.current.onUnavailable() }

    try {
      apartment = interior(scene, layout, () => { loaded = true; invalidate() }, () => { if (!disposed) lost() })
    } catch (error) {
      console.error(error)
      disposed = true
      cancelAnimationFrame(frame)
      renderer.dispose()
      lost()
      return
    }
    controls.current = {
      move, visit, reset: () => visit(0),
      turn: angle => { walker.pose = { ...walker.pose, yaw: walker.pose.yaw + angle }; invalidate() },
    }
    stop.current = clear
    const observer = new ResizeObserver(invalidate)
    observer.observe(target)
    target.addEventListener('webglcontextlost', lost)
    target.addEventListener('pointerdown', down)
    target.addEventListener('pointermove', look)
    target.addEventListener('lostpointercapture', up)
    window.addEventListener('keydown', keyboard)
    window.addEventListener('keyup', keyboard)
    window.addEventListener('blur', clear)
    return () => {
      disposed = true
      cancelAnimationFrame(frame)
      cancelAnimationFrame(probe)
      clearTimeout(polish)
      observer.disconnect()
      controls.current = null
      target.removeEventListener('webglcontextlost', lost)
      target.removeEventListener('pointerdown', down)
      target.removeEventListener('pointermove', look)
      target.removeEventListener('lostpointercapture', up)
      window.removeEventListener('keydown', keyboard)
      window.removeEventListener('keyup', keyboard)
      window.removeEventListener('blur', clear)
      apartment.dispose()
      renderer.dispose()
    }
  }, [layout])

  return <canvas ref={canvas} aria-label="室內漫遊，可拖曳環視" tabIndex={0}
    style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', touchAction: 'none', cursor: 'grab' }} />
}
