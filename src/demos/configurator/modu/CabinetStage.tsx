import { useEffect, useRef, type KeyboardEvent } from 'react'
import * as T from 'three'
import { height, ids, type Cabinet } from './cabinet'
import { studio } from './model'
import { createRoom } from './Room'
import type { Space } from './planner'

type Props = {
  spec: Cabinet
  space: Space
  room: boolean
  editing: boolean
  selected: string
  open: boolean
  home: number
  choose: (id: string) => void
  fail: () => void
}

function mount(canvas: HTMLCanvasElement, initial: Props) {
  const context = canvas.getContext('webgl2', { alpha: true, antialias: true })
  if (!context) throw new Error('WebGL 2 unavailable')
  const renderer = new T.WebGLRenderer({ canvas, context, alpha: true })
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFShadowMap
  renderer.shadowMap.autoUpdate = false
  renderer.shadowMap.needsUpdate = true
  let frame = 0
  let disposed = false
  const scene = new T.Scene()
  const flat = new T.OrthographicCamera(-1, 1, 1, -1, 5, 1700)
  const eye = new T.PerspectiveCamera(37, 1, 2, 2300)
  let lens: T.Camera = flat
  const ray = new T.Raycaster()
  const lights = studio(scene, invalidate)
  const setting = createRoom(scene, invalidate)
  setting.set(initial.spec, initial.space)
  let params = initial
  let model = lights.build(params.spec)
  let yaw = initial.room ? -0.33 : -0.42,
    pitch = initial.room ? 0.17 : 0.245,
    zoom = 1
  let amount = 0,
    last = 0
  let returning:
    { stamp: number; dx: number; dy: number; scale: number; yaw: number; pitch: number } | undefined
  let hovering: string | undefined
  let pointer: { startX: number; startY: number; x: number; y: number; drag: boolean } | undefined
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)')
  function invalidate() {
    if (!disposed && !frame) frame = requestAnimationFrame(draw)
  }
  function draw(stamp: number) {
    frame = 0
    const { clientWidth: width, clientHeight: viewHeight } = canvas
    if (!width || !viewHeight) return
    const { spec, selected, open } = params
    const aspect = width / viewHeight
    if (returning) {
      const t = reduceMotion.matches ? 1 : Math.min(1, Math.max(0, stamp - returning.stamp) / 340)
      const remain = (1 - t) ** 3
      yaw = returning.yaw + returning.dx * remain
      pitch = returning.pitch + returning.dy * remain
      zoom = 1 + returning.scale * remain
      if (t < 1) invalidate()
      else returning = undefined
    }
    const moving = pointer?.drag || returning || amount !== Number(open)
    const ratio = moving
      ? Math.min(1, 960 / width)
      : Math.min(2, Math.max(1.45, devicePixelRatio), 1660 / width)
    const w = Math.round(width * ratio),
      h = Math.round(viewHeight * ratio)
    if (canvas.width !== w || canvas.height !== h) renderer.setSize(w, h, false)
    const target = Number(open)
    if (amount !== target) {
      const stride = reduceMotion.matches ? 1 : Math.max(0.04, (stamp - last) / 380)
      amount += Math.sign(target - amount) * Math.min(stride, Math.abs(target - amount))
      renderer.shadowMap.needsUpdate = true
      invalidate()
    }
    last = stamp
    const mark =
      pointer?.drag || returning
        ? undefined
        : (hovering ?? (params.editing || canvas.matches(':focus-visible') ? selected : undefined))
    model.show(selected, amount, mark)
    const span = spec.width * spec.columns
    const tall = height(spec)
    let centerY = tall * 0.5 + (spec.columns > 1 ? 8 : 0)
    let distance = 650
    if (params.room) {
      // Room view has a photographic lens. Keep a little headroom over
      // the lamp and include the floor even in short, wide phone views.
      const subjectHeight = tall + (spec.columns > 1 ? 36 : 10)
      centerY = subjectHeight * 0.54
      const framing = Math.max((span + spec.depth * 0.52 + 80) / aspect, subjectHeight * 1.64)
      distance = (framing * 0.5) / Math.tan((Math.PI * eye.fov) / 360)
      eye.aspect = aspect
      eye.zoom = zoom
      eye.updateProjectionMatrix()
      lens = eye
    } else {
      const extent = Math.max(
        (span + 10 + spec.depth * 0.33) / aspect,
        tall + (spec.columns > 1 ? 44 : 16) + span * 0.07,
      )
      const half = (extent * 0.57) / zoom
      flat.left = -half * aspect
      flat.right = half * aspect
      flat.bottom = -half
      flat.top = half
      flat.updateProjectionMatrix()
      lens = flat
    }
    setting.angle(params.room, yaw)
    lens.position.set(
      distance * Math.sin(yaw) * Math.cos(pitch),
      centerY + distance * Math.sin(pitch),
      distance * Math.cos(yaw) * Math.cos(pitch),
    )
    lens.lookAt(0, centerY, 0)
    renderer.render(scene, lens)
  }
  function orient(dx: number, dy: number) {
    returning = undefined
    yaw += dx
    pitch = Math.min(1.23, Math.max(0.015, pitch + dy))
    invalidate()
  }
  function down(e: PointerEvent) {
    if (!e.isPrimary || e.button !== 0) return
    pointer = { startX: e.clientX, startY: e.clientY, x: e.clientX, y: e.clientY, drag: false }
    canvas.setPointerCapture(e.pointerId)
  }
  function hit(e: PointerEvent) {
    const rect = canvas.getBoundingClientRect()
    ray.setFromCamera(
      new T.Vector2(
        ((e.clientX - rect.left) / rect.width) * 2 - 1,
        1 - ((e.clientY - rect.top) / rect.height) * 2,
      ),
      lens,
    )
    return ray.intersectObjects(model.targets, false)[0]?.object.name
  }
  function hover(next?: string) {
    if (hovering === next) return
    hovering = next
    canvas.style.cursor = next ? 'pointer' : ''
    invalidate()
  }
  function leave() {
    hover()
  }
  function move(e: PointerEvent) {
    if (!e.isPrimary) return
    if (!pointer) {
      if (e.pointerType === 'mouse') hover(hit(e))
      return
    }
    if (Math.hypot(e.clientX - pointer.startX, e.clientY - pointer.startY) > 5) pointer.drag = true
    if (!pointer.drag) return
    hover()
    orient((pointer.x - e.clientX) * 0.009, (e.clientY - pointer.y) * 0.006)
    pointer.x = e.clientX
    pointer.y = e.clientY
  }
  function clear() {
    pointer = undefined
    invalidate()
  }
  function up(e: PointerEvent) {
    if (!pointer || !e.isPrimary) return
    if (!pointer.drag) {
      const chosen = hit(e)
      if (chosen) params.choose(chosen)
    }
    clear()
  }
  function lost() {
    params.fail()
  }
  function reset(room = params.room) {
    const x = room ? -0.33 : -0.42
    const y = room ? 0.17 : 0.245
    const dx = Math.atan2(Math.sin(yaw - x), Math.cos(yaw - x))
    if (
      !reduceMotion.matches &&
      room === params.room &&
      Math.abs(dx) + Math.abs(y - pitch) + Math.abs(zoom - 1) > 0.005
    ) {
      returning = { stamp: performance.now(), dx, dy: pitch - y, scale: zoom - 1, yaw: x, pitch: y }
    } else {
      returning = undefined
      yaw = x
      pitch = y
      zoom = 1
    }
  }
  const observer = new ResizeObserver(invalidate)
  observer.observe(canvas)
  canvas.addEventListener('webglcontextlost', lost)
  canvas.addEventListener('pointerdown', down)
  canvas.addEventListener('focus', invalidate)
  canvas.addEventListener('blur', invalidate)
  canvas.addEventListener('pointerleave', leave)
  canvas.addEventListener('pointermove', move)
  canvas.addEventListener('pointerup', up)
  canvas.addEventListener('lostpointercapture', clear)
  invalidate()
  return {
    update(next: Props) {
      if (params.home !== next.home || params.room !== next.room) reset(next.room)
      if (next.spec !== params.spec || next.space !== params.space || next.room !== params.room) {
        setting.set(next.spec, next.space)
        renderer.shadowMap.needsUpdate = true
      }
      if (next.spec !== params.spec) {
        hover()
        model.dispose()
        model = lights.build(next.spec)
      }
      if (next.spec !== params.spec || next.selected !== params.selected) {
        amount = 0
        renderer.shadowMap.needsUpdate = true
      }
      if (next.open !== params.open) last = performance.now()
      params = next
      invalidate()
    },
    key(e: KeyboardEvent) {
      const commands: Record<string, () => void> = {
        ArrowLeft: () => orient(-0.19, 0),
        ArrowRight: () => orient(0.19, 0),
        ArrowUp: () => orient(0, 0.1),
        ArrowDown: () => orient(0, -0.1),
        Home: reset,
        '+': () => {
          zoom = Math.min(2, zoom + 0.1)
        },
        '-': () => {
          zoom = Math.max(0.75, zoom - 0.1)
        },
        Enter: () => {
          const keys = ids(params.spec)
          params.choose(keys[(keys.indexOf(params.selected) + 1) % keys.length])
        },
      }
      if (e.metaKey || e.ctrlKey || !Object.hasOwn(commands, e.key)) return
      e.preventDefault()
      if (e.key !== 'Home') returning = undefined
      commands[e.key]()
      invalidate()
    },
    dispose() {
      disposed = true
      cancelAnimationFrame(frame)
      observer.disconnect()
      canvas.removeEventListener('webglcontextlost', lost)
      canvas.removeEventListener('pointerdown', down)
      canvas.removeEventListener('focus', invalidate)
      canvas.removeEventListener('blur', invalidate)
      canvas.removeEventListener('pointerleave', leave)
      canvas.removeEventListener('pointermove', move)
      canvas.removeEventListener('pointerup', up)
      canvas.removeEventListener('lostpointercapture', clear)
      model.dispose()
      lights.dispose()
      setting.dispose()
      renderer.dispose()
    },
  }
}

export default function CabinetStage(props: Props) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const view = useRef<ReturnType<typeof mount> | null>(null)
  const first = useRef(props)
  useEffect(() => {
    try {
      view.current = mount(canvas.current!, first.current)
    } catch {
      first.current.fail()
    }
    return () => {
      view.current?.dispose()
      view.current = null
    }
  }, [])
  useEffect(() => {
    view.current?.update(props)
  }, [props])
  return (
    <canvas
      ref={canvas}
      tabIndex={0}
      aria-label="立體模組櫃，方向鍵旋轉，Enter 選下一格，加減鍵縮放"
      onKeyDown={(e) => view.current?.key(e)}
    />
  )
}
