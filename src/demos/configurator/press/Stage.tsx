import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useImperativeHandle,
  type Ref,
  type PointerEvent,
} from 'react'
import { ChevronDown, RefreshCcw, ZoomIn, ZoomOut, RotateCcw, UnfoldHorizontal, Box } from 'lucide-react'
import { atlas, photographs, type Sheet } from './artwork'
import { paint } from './render'
import { arrow, trim } from './carton'
import { home, type Camera } from './project'
import type { Draft } from './studio'

const presets = [
  { name: '立體', ...home },
  { name: '正面', yaw: 0, pitch: 0 },
  { name: '右側', yaw: -90, pitch: 0 },
  { name: '背面', yaw: 180, pitch: 0 },
  { name: '左側', yaw: 90, pitch: 0 },
  { name: '上蓋', yaw: 0, pitch: -90 },
  { name: '底蓋', yaw: 0, pitch: 90 },
]
const startView = { cam: home, fold: 100, plan: false, guides: true, zoom: false }
type View = typeof startView
type Preview = { v: Draft; previewError: boolean; fail: (failed: boolean) => void }
export type StageControl = { lookAt: (face?: number) => void }
type State = Preview & { mode: View; set: (v: View) => void }
const normalize = (c: Camera): Camera => ({
  yaw: (((c.yaw % 360) + 540) % 360) - 180,
  pitch: Math.min(90, Math.max(-90, c.pitch)),
})
const quarter = (n: number) => Math.round(n * 10) / 10
export function plate(v: Draft, done: (sheet: Sheet) => void, onError: () => void) {
  const img = new Image()
  let live = true
  img.onload = () => {
    if (live) {
      try {
        done(atlas(v, img))
      } catch {
        onError()
      }
    }
  }
  img.onerror = () => {
    if (live) onError()
  }
  img.src = photographs[v.fruit]
  return () => {
    live = false
    img.onload = null
    img.onerror = null
  }
}
function Drawing({ v, mode, set, previewError, fail }: State) {
  const frame = useRef<HTMLCanvasElement>(null)
  const wrapper = useRef<HTMLDivElement>(null)
  const pan = useRef<{ x: number; y: number } | null>(null)
  const zoom = mode.plan && mode.zoom
  useLayoutEffect(() => {
    const parent = wrapper.current
    if (parent) {
      parent.scrollLeft = (parent.scrollWidth - parent.clientWidth) / 2
      parent.scrollTop = (parent.scrollHeight - parent.clientHeight) / 2
    }
  }, [zoom])
  const down = useRef<{ x: number; y: number; camera: Camera } | null>(null)
  const [retry, again] = useState(0)
  const [sheet, put] = useState<Sheet | null>(null)
  const [area, size] = useState([0, 0])
  const [busy, drag] = useState(false)
  useEffect(() => {
    if (!window.CanvasRenderingContext2D) return
    return plate(
      v,
      (ready) => {
        put(ready)
        fail(false)
      },
      () => fail(true),
    )
  }, [v, retry, fail])
  useLayoutEffect(() => {
    const el = frame.current
    if (!el || typeof ResizeObserver === 'undefined') return
    const ro = new ResizeObserver(([entry]) => size([entry.contentRect.width, entry.contentRect.height]))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  useLayoutEffect(() => {
    const node = frame.current
    if (!node || !area[0] || !sheet) return
    const [w, h] = area
    const ratio = Math.min(devicePixelRatio || 1, busy ? 1.2 : 2.25, Math.sqrt(2200000 / (w * h)))
    const width = Math.round(w * ratio),
      height = Math.round(h * ratio)
    if (node.width !== width || node.height !== height) {
      node.width = width
      node.height = height
    }
    const ctx = node.getContext('2d')
    if (!ctx) return
    ctx.setTransform(width / w, 0, 0, height / h, 0, 0)
    // Never stretch a previous version's plate across the new dimensions.
    paint(ctx, w, h, sheet, sheet.source, mode.fold, mode.cam, mode.plan, mode.guides)
  }, [area, mode, sheet, busy])
  function move(e: PointerEvent<HTMLCanvasElement>) {
    if (pan.current) {
      wrapper.current?.scrollTo(pan.current.x - e.clientX, pan.current.y - e.clientY)
      return
    }
    if (!down.current) return
    const { x, y, camera } = down.current
    const speed = 285 / e.currentTarget.clientWidth
    set({
      ...mode,
      cam: normalize({
        yaw: camera.yaw + speed * (e.clientX - x),
        pitch: camera.pitch - speed * (e.clientY - y),
      }),
    })
  }
  const preparing = !sheet || sheet.source.fruit !== v.fruit
  return (
    <div
      className="prx-picture"
      ref={wrapper}
      data-magnify={zoom}
      tabIndex={zoom ? 0 : undefined}
      role={zoom ? 'region' : undefined}
      aria-label={zoom ? '放大刀模，可捲動查看全圖' : undefined}
    >
      <canvas
        ref={frame}
        style={preparing || previewError ? { visibility: 'hidden' } : undefined}
        role={mode.plan ? 'img' : 'application'}
        tabIndex={mode.plan ? undefined : 0}
        aria-label={mode.plan ? '反向插舌紙盒刀模圖' : '立體紙盒。拖曳或用方向鍵旋轉，Home 還原視角。'}
        onKeyDown={(e) => {
          if (mode.plan) return
          const step = e.shiftKey ? 30 : 10
          if (e.key === 'Home') {
            e.preventDefault()
            set({ ...mode, cam: home })
            return
          }
          const dx = Number(e.key === 'ArrowRight') - Number(e.key === 'ArrowLeft')
          const dy = Number(e.key === 'ArrowUp') - Number(e.key === 'ArrowDown')
          if (dx || dy) {
            e.preventDefault()
            set({
              ...mode,
              cam: normalize({ yaw: mode.cam.yaw + dx * step, pitch: mode.cam.pitch + dy * step }),
            })
          }
        }}
        onPointerDown={(e) => {
          if (e.button !== 0 || !e.isPrimary) return
          if (mode.plan) {
            const panel = wrapper.current
            if (zoom && panel && e.pointerType === 'mouse') {
              e.preventDefault()
              pan.current = { x: panel.scrollLeft + e.clientX, y: panel.scrollTop + e.clientY }
              e.currentTarget.setPointerCapture(e.pointerId)
            }
            return
          }
          down.current = { x: e.clientX, y: e.clientY, camera: mode.cam }
          e.currentTarget.setPointerCapture(e.pointerId)
          drag(true)
        }}
        onPointerMove={move}
        onLostPointerCapture={() => {
          down.current = null
          pan.current = null
          drag(false)
        }}
      />
      {previewError ? (
        <button className="prx-retry" onClick={() => again(retry + 1)}>
          <RefreshCcw size={16} />
          重新載入樣品圖片
        </button>
      ) : preparing ? (
        <small>準備樣品…</small>
      ) : null}
    </div>
  )
}

export default function Stage({ ref, ...preview }: Preview & { ref: Ref<StageControl> }) {
  const { v } = preview
  const [mode, set] = useState(startView)
  const timer = useRef(0)
  const { fold, cam, plan, guides } = mode
  const preset = presets.findIndex((p) => p.pitch === cam.pitch && p.yaw === cam.yaw)
  const stop = () => cancelAnimationFrame(timer.current)
  useEffect(() => stop, [])
  function update(view: View) {
    stop()
    set(view)
  }
  useImperativeHandle(ref, () => ({
    lookAt(face) {
      if (face === undefined) return update(startView)
      const side = presets[face + 1]
      if (side) update({ ...startView, cam: { yaw: side.yaw, pitch: side.pitch } })
      else update({ ...startView, plan: true })
    },
  }))
  function to(target: number) {
    stop()
    const original = fold
    const facing = Math.abs(cam.yaw) % 180
    const camera = (facing > 72 && facing < 108) || Math.abs(cam.pitch) > 60 ? home : cam
    const setFold = (n: number) => set({ ...mode, fold: n, cam: camera })
    if (typeof matchMedia !== 'function' || matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setFold(target)
      return
    }
    const start = performance.now()
    const ms = 230 + Math.abs(target - fold) * 11
    function tick(stamp: number) {
      const t = Math.min(1, Math.max(0, (stamp - start) / ms))
      setFold(quarter(original + (target - original) * t))
      if (t < 1) timer.current = requestAnimationFrame(tick)
    }
    timer.current = requestAnimationFrame(tick)
  }
  const sheet = trim(v)
  function setPreset(i: number) {
    const { yaw, pitch } = presets[i]
    update({ ...mode, cam: { yaw, pitch }, fold: i > 0 ? 100 : fold })
  }
  return (
    <div className="prx-stage">
      <div className="prx-stagebar">
        <div className="prx-toggle">
          <button aria-pressed={!plan} onClick={() => update({ ...mode, plan: false })}>
            立體樣盒
          </button>
          <button aria-pressed={plan} onClick={() => update({ ...mode, plan: true })}>
            平面刀模
          </button>
        </div>
        {plan ? (
          <div className="prx-plan-tools">
            <button
              aria-label={mode.zoom ? '縮小刀模' : '放大刀模'}
              onClick={() => update({ ...mode, zoom: !mode.zoom })}
            >
              {mode.zoom ? <ZoomOut size={18} /> : <ZoomIn size={18} />}
            </button>
            <label className="prx-check">
              <input
                type="checkbox"
                checked={guides}
                onChange={(e) => update({ ...mode, guides: e.target.checked })}
              />
              印前標示
            </label>
          </div>
        ) : (
          <div className="prx-camera">
            <label>
              <select aria-label="樣盒視角" value={preset} onChange={(e) => setPreset(+e.target.value)}>
                {preset === -1 && (
                  <option value="-1" disabled>
                    自訂
                  </option>
                )}
                {presets.map(({ name }, i) => (
                  <option value={i} key={i}>
                    {name}
                  </option>
                ))}
              </select>
              <ChevronDown size={15} />
            </label>
            <button onClick={() => setPreset(0)} aria-label="還原視角">
              <RotateCcw size={17} />
            </button>
          </div>
        )}
      </div>
      <Drawing {...preview} mode={mode} set={update} />
      {plan ? (
        <div className="prx-guides">
          <div>
            {sheet.w} × {sheet.h} mm　<span>展開尺寸</span>
          </div>
          {guides ? (
            <div>
              <b>刀線</b>
              <b>折線</b>
              <b>出血 3 mm</b>
              <b>安全距 4 mm</b>
            </div>
          ) : (
            <p>印刷面預覽・糊口留白</p>
          )}
        </div>
      ) : (
        <div className="prx-fold">
          <div>
            <span>拖曳旋轉　／　方向鍵</span>
            <strong>
              {arrow(fold)}　{Math.round(fold)}%
            </strong>
          </div>
          <div>
            <button onClick={() => to(0)}>
              <UnfoldHorizontal size={17} />
              展開
            </button>
            <input
              type="range"
              min={0}
              max={100}
              step={1}
              value={Math.round(fold)}
              aria-label="折合進度"
              onChange={(e) =>
                update({
                  ...mode,
                  fold: +e.target.value,
                  cam:
                    Math.abs(cam.pitch) > 70 || Math.abs(Math.cos((cam.yaw * Math.PI) / 180)) < 0.17
                      ? home
                      : cam,
                })
              }
            />
            <button onClick={() => to(100)}>
              <Box size={17} />
              折合
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
