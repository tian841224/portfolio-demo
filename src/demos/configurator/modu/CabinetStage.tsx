import { useEffect, useRef, type KeyboardEvent } from 'react'
import * as T from 'three'
import { height, ids, type Cabinet } from './cabinet'
import { studio } from './model'

type Props = {
  spec: Cabinet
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
  const lens = new T.OrthographicCamera(-1, 1, 1, -1, 5, 1700)
  const ray = new T.Raycaster()
  const lights = studio(scene, invalidate)
  let params = initial
  let model = lights.build(params.spec)
  let yaw = -.42, pitch = .245, zoom = 1
  let amount = 0, last = 0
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
    const ratio = Math.min(pointer?.drag ? 1 : 2, devicePixelRatio, 1540 / width)
    const w = Math.round(width * ratio), h = Math.round(viewHeight * ratio)
    if (canvas.width !== w || canvas.height !== h) renderer.setSize(w, h, false)
    const target = Number(open)
    if (amount !== target) {
      const stride = reduceMotion.matches ? 1 : Math.max(.04, (stamp - last) / 380)
      amount += Math.sign(target - amount) * Math.min(stride, Math.abs(target - amount))
      renderer.shadowMap.needsUpdate = true
      if (amount !== target) invalidate()
    }
    last = stamp
    model.show(selected, amount)
    const span = spec.width * spec.columns
    const tall = height(spec)
    const centerY = tall * .5 + (spec.columns > 1 ? 8 : 0)
    const extent = Math.max((span + 10 + spec.depth * .33) / aspect, tall + (spec.columns > 1 ? 44 : 16) + span * .07)
    const half = extent * .57 / zoom
    lens.left = -half * aspect
    lens.right = half * aspect
    lens.bottom = -half
    lens.top = half
    lens.position.set(650 * Math.sin(yaw) * Math.cos(pitch), centerY + 650 * Math.sin(pitch), 650 * Math.cos(yaw) * Math.cos(pitch))
    lens.lookAt(0, centerY, 0)
    lens.updateProjectionMatrix()
    renderer.render(scene, lens)
  }
  function orient(dx: number, dy: number) {
    yaw += dx
    pitch = Math.min(1.23, Math.max(.015, pitch + dy))
    invalidate()
  }
  function down(e: PointerEvent) {
    if (!e.isPrimary || e.button !== 0) return
    pointer = { startX: e.clientX, startY: e.clientY, x: e.clientX, y: e.clientY, drag: false }
    canvas.setPointerCapture(e.pointerId)
  }
  function move(e: PointerEvent) {
    if (!pointer || !e.isPrimary) return
    if (Math.hypot(e.clientX - pointer.startX, e.clientY - pointer.startY) > 5) pointer.drag = true
    if (!pointer.drag) return
    orient((pointer.x - e.clientX) * .009, (e.clientY - pointer.y) * .006)
    pointer.x = e.clientX
    pointer.y = e.clientY
  }
  function clear() { pointer = undefined; invalidate() }
  function up(e: PointerEvent) {
    if (!pointer || !e.isPrimary) return
    if (!pointer.drag) {
      const rect = canvas.getBoundingClientRect()
      ray.setFromCamera(new T.Vector2((e.clientX - rect.left) / rect.width * 2 - 1, 1 - (e.clientY - rect.top) / rect.height * 2), lens)
      const hit = ray.intersectObjects(model.targets,false)[0]
      if (hit) params.choose(hit.object.name)
    }
    clear()
  }
  function lost() { params.fail() }
  function reset() { yaw = -.42; pitch = .245; zoom = 1 }
  const observer = new ResizeObserver(invalidate)
  observer.observe(canvas)
  canvas.addEventListener('webglcontextlost', lost)
  canvas.addEventListener('pointerdown', down)
  canvas.addEventListener('pointermove', move)
  canvas.addEventListener('pointerup', up)
  canvas.addEventListener('lostpointercapture', clear)
  invalidate()
  return {
    update(next: Props) {
      if (params.home !== next.home) reset()
      if (next.spec !== params.spec) {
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
        ArrowLeft: () => orient(-.19,0), ArrowRight: () => orient(.19,0),
        ArrowUp: () => orient(0,.1), ArrowDown: () => orient(0,-.1),
        Home: reset, '+': () => { zoom = Math.min(2, zoom + .1) }, '-': () => { zoom = Math.max(.75, zoom - .1) },
        Enter: () => {
          const keys = ids(params.spec)
          params.choose(keys[(keys.indexOf(params.selected)+1) % keys.length])
        },
      }
      if (e.metaKey || e.ctrlKey || !Object.hasOwn(commands, e.key)) return
      e.preventDefault()
      commands[e.key]()
      invalidate()
    },
    dispose() {
      disposed = true
      cancelAnimationFrame(frame)
      observer.disconnect()
      canvas.removeEventListener('webglcontextlost', lost)
      canvas.removeEventListener('pointerdown', down)
      canvas.removeEventListener('pointermove', move)
      canvas.removeEventListener('pointerup', up)
      canvas.removeEventListener('lostpointercapture', clear)
      model.dispose()
      lights.dispose()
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
    return () => { view.current?.dispose(); view.current = null }
  }, [])
  useEffect(() => { view.current?.update(props) }, [props])
  return <canvas ref={canvas} tabIndex={0} aria-label="立體模組櫃，方向鍵旋轉，Enter 選下一格，加減鍵縮放" onKeyDown={e => view.current?.key(e)} />
}
