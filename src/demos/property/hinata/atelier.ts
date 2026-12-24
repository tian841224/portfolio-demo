import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { Occlusion, daylight, finishMaterial } from './daylight'
import canopy from './canopy.webp'
import limestone from './limestone.webp'
import linen from './linen.webp'
import oak from './oak.webp'
import walnut from './walnut.webp'

export type Point = [number, number, number]
type Finish = 'wood' | 'cloth' | 'stone' | 'plain' | 'lit'
export const ink = 0x33312c
export const brass = 0xb58b51
export const paper = 0xfff3dd
export const taupe = 0xd8c5ac
const grain = { wood: 55, cloth: 12, stone: 54, plain: 1, lit: 1 }

// Merge static geometry by finish rather than drawing one object at a time.
// All modelling takes place in A-plan coordinates, including the lighting grid.
export class Atelier {
  east: boolean
  height: number
  private groups = new Map<Finish, T.BufferGeometry[]>()
  private ao = new Occlusion()
  private seed = 733

  constructor(east: boolean) {
    this.east = east
    this.height = east ? 94 : 85
  }

  random() {
    this.seed = (1664525 * this.seed + 1013904223) >>> 0
    return this.seed / 4294967296
  }

  add(shape: T.BufferGeometry, color: number, finish: Finish = 'plain', repeat = 1) {
    const geometry = shape.index ? shape.toNonIndexed() : shape
    const { position, uv } = geometry.attributes
    const tint = new T.Color(color)
    const colors = new Float32Array(position.count * 3)
    for (let i = 0; i < position.count; i++) tint.toArray(colors, i * 3)
    geometry.setAttribute('color', new T.BufferAttribute(colors, 3))
    if (repeat !== 1) for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * repeat, uv.getY(i) * repeat)
    if (!this.groups.has(finish)) this.groups.set(finish, [])
    this.groups.get(finish)!.push(geometry)
    return geometry
  }

  box(x: number, y: number, z: number, w: number, h: number, d: number,
    color = 0xffffff, finish: Finish = 'plain', radius = 0, rotation?: Point) {
    const g = radius > 0 ? new RoundedBoxGeometry(w, h, d, radius > 1 ? 2 : 1, radius) : new T.BoxGeometry(w, h, d)
    const { position: p, normal: n, uv } = g.attributes
    if (finish !== 'plain' && finish !== 'lit') {
      const u = this.random() * 2, v = this.random() * 2
      const length = grain[finish]
      for (let i = 0; i < uv.count; i++) {
        const side = Math.abs(n.getX(i)) > .55
        const top = Math.abs(n.getY(i)) > .55
        const a = top || !side ? p.getX(i) : p.getZ(i)
        const b = top ? p.getZ(i) : p.getY(i)
        const along = top ? d > w : h > (side ? d : w)
        uv.setXY(i, u + (along ? b : a) / length, v + (along ? a : b) / (.67 * length))
      }
    }
    if (rotation) g.rotateX(rotation[0]).rotateY(rotation[1]).rotateZ(rotation[2])
    this.ao.add(x, y, z, w, h, d)
    return this.add(g.translate(x, y, z), color, finish)
  }

  rod(a: Point, b: Point, r1: number, color: number, r2 = r1, finish: Finish = 'plain', sides = 10) {
    const start = new T.Vector3(...a)
    const end = new T.Vector3(...b)
    const center = start.clone().lerp(end, .5)
    const length = start.distanceTo(end)
    const dir = end.sub(start).normalize()
    const g = new T.CylinderGeometry(r2, r1, length, sides)
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), dir))
    this.add(g.translate(center.x, center.y, center.z), color, finish)
  }

  ball(x: number, y: number, z: number, w: number, h: number, d: number, color: number, finish: Finish = 'plain', lean = 0) {
    const g = new T.SphereGeometry(1, w > 2 ? 24 : 8, w > 2 ? 16 : 5)
    this.add(g.scale(w, h, d).rotateZ(lean).translate(x, y, z), color, finish)
  }

  finish(scene: T.Scene, redraw: () => void) {
    const loader = new T.TextureLoader(new T.LoadingManager(redraw))
    const load = (src: string) => {
      const texture = loader.load(src)
      texture.colorSpace = T.SRGBColorSpace
      texture.wrapS = texture.wrapT = T.MirroredRepeatWrapping
      texture.anisotropy = 4
      return texture
    }
    const maps = { plain: null, stone: load(limestone), wood: load(this.east ? oak : walnut), cloth: load(linen) }
    const leaves = load(canopy)
    const ao = this.ao.finish()
    const sun = daylight(scene, this.east)
    const apartment = new T.Group()
    if (!this.east) { apartment.scale.x = -1; apartment.position.x = 400 }
    scene.add(apartment)
    const meshes: T.Mesh<T.BufferGeometry, T.Material>[] = []
    for (const [key, parts] of this.groups) {
      const material = key === 'lit' ? new T.MeshBasicMaterial({ vertexColors: true }) : finishMaterial(maps[key], ao, leaves, this.east)
      const geometry = mergeGeometries(parts)!
      const mesh = new T.Mesh(geometry, material)
      mesh.receiveShadow = mesh.castShadow = key !== 'lit'
      apartment.add(mesh)
      meshes.push(mesh)
      for (const item of parts) item.dispose()
    }
    this.groups.clear()

    const grove = load(canopy)
    grove.repeat.set(3, 1)
    grove.offset.x = .18
    const view = new T.Mesh(
      new T.CylinderGeometry(520, 520, 790, 64, 1, true, Math.PI),
      new T.MeshBasicMaterial({ map: grove, color: this.east ? 0xffffff : 0xffd9ae, side: T.BackSide }),
    )
    view.position.set(190, 26, 130)
    apartment.add(view)
    meshes.push(view)
    scene.background = new T.Color(0xe4eafa)

    return () => {
      for (const mesh of meshes) {
        mesh.geometry.dispose()
        mesh.material.dispose()
      }
      for (const texture of [...Object.values(maps), grove, leaves, ao]) texture?.dispose()
      sun.shadow.dispose()
    }
  }
}
