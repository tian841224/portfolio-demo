import { Reflector } from 'three/addons/objects/Reflector.js'
import { LightAtlas } from './irradiance'
import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { finishMaterial, type Finish } from './daylight'
import eastLight from './light-east.webp'
import westLight from './light-west.webp'
import canopy from './canopy.webp'
import limestone from './limestone.webp'
import linen from './linen.webp'
import oak from './oak.webp'
import walnut from './walnut.webp'

export type Point = [number, number, number]
export const ink = 0x33312c
export const brass = 0xb58b51
export const paper = 0xfff3dd
export const taupe = 0xd8c5ac
const grain = { wood: 55, cloth: 12, stone: 54, plain: 1, lit: 1, metal: 1, glass: 1, sheer: 1, leaf: 1 }

// Merge static geometry by finish rather than drawing one object at a time.
// All modelling takes place in A-plan coordinates, including the lighting grid.
export class Atelier {
  east: boolean
  height: number
  private groups = new Map<Finish, T.BufferGeometry[]>()
  atlas = new LightAtlas()
  readonly finishing: Array<() => void> = []
  private seed = 733

  constructor(east: boolean) {
    this.east = east
    this.height = east ? 94 : 85
  }

  // Author recurring furniture in local coordinates. Apply its real footprint
  // to every surface before collecting geometry for lighting and rendering.
  place(origin: Point, yaw: number, scale: Point, build: () => void) {
    const first = new Map([...this.groups].map(([name, list]) => [name, list.length]))
    build()
    for (const [name, list] of this.groups) {
      for (let i = first.get(name) ?? 0; i < list.length; i++)
        list[i]
          .scale(...scale)
          .rotateY(yaw)
          .translate(...origin)
    }
  }

  random() {
    this.seed = (1664525 * this.seed + 1013904223) >>> 0
    return this.seed / 4294967296
  }

  add(shape: T.BufferGeometry, color: number, finish: Finish = 'plain', repeat = 1, faces?: number[][]) {
    const geometry = shape.index ? shape.toNonIndexed() : shape
    const { position, uv } = geometry.attributes
    if (finish === 'glass' || finish === 'sheer' || finish === 'lit') geometry.setAttribute('uv1', uv.clone())
    else this.atlas.add(geometry, faces)
    const tint = new T.Color(color)
    const colors = new Float32Array(position.count * 3)
    for (let i = 0; i < position.count; i++) tint.toArray(colors, i * 3)
    geometry.setAttribute('color', new T.BufferAttribute(colors, 3))
    if (repeat !== 1) for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * repeat, uv.getY(i) * repeat)
    if (!this.groups.has(finish)) this.groups.set(finish, [])
    this.groups.get(finish)!.push(geometry)
    return geometry
  }

  box(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    color = 0xffffff,
    finish: Finish = 'plain',
    radius = 0,
    rotation?: Point,
  ) {
    const g =
      radius > 0 ? new RoundedBoxGeometry(w, h, d, radius > 1 ? 2 : 1, radius) : new T.BoxGeometry(w, h, d)
    g.setAttribute('uv1', g.attributes.uv.clone())
    const { position: p, normal: n, uv } = g.attributes
    if (finish !== 'plain' && finish !== 'lit') {
      const u = this.random() * 2,
        v = this.random() * 2
      const length = grain[finish]
      for (let i = 0; i < uv.count; i++) {
        const side = Math.abs(n.getX(i)) > 0.55
        const top = Math.abs(n.getY(i)) > 0.55
        const a = top || !side ? p.getX(i) : p.getZ(i)
        const b = top ? p.getZ(i) : p.getY(i)
        const along = top ? d > w : h > (side ? d : w)
        uv.setXY(i, u + (along ? b : a) / length, v + (along ? a : b) / (0.67 * length))
      }
    }
    if (rotation) g.rotateX(rotation[0]).rotateY(rotation[1]).rotateZ(rotation[2])
    return this.add(g.translate(x, y, z), color, finish, 1, [
      [d, h],
      [d, h],
      [w, d],
      [w, d],
      [w, h],
      [w, h],
    ])
  }

  rod(a: Point, b: Point, r1: number, color: number, r2 = r1, finish: Finish = 'plain', sides = 10) {
    const start = new T.Vector3(...a)
    const end = new T.Vector3(...b)
    const center = start.clone().lerp(end, 0.5)
    const length = start.distanceTo(end)
    const dir = end.sub(start).normalize()
    const g = new T.CylinderGeometry(r2, r1, length, sides)
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), dir))
    const dia = Math.max(r1, r2) * 2
    this.add(g.translate(center.x, center.y, center.z), color, finish, 1, [
      [dia * 3.14, length],
      [dia, dia],
      [dia, dia],
    ])
  }

  ball(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    color: number,
    finish: Finish = 'plain',
    lean = 0,
  ) {
    const g = new T.SphereGeometry(1, w > 2 ? 24 : 8, w > 2 ? 16 : 5)
    this.add(g.scale(w, h, d).rotateZ(lean).translate(x, y, z), color, finish, 1, [
      [Math.max(w, d) * 4, h * 3],
    ])
  }

  finish(scene: T.Scene, redraw: () => void, failed: () => void) {
    this.atlas.pack()
    // Fine occlusion belongs to the display pass. Keep the albedo used by
    // the offline light collector independent of this secondary shading.
    for (const shade of this.finishing) shade()
    this.finishing.length = 0
    const loader = new T.TextureLoader(new T.LoadingManager(redraw, undefined, failed))
    const load = (src: string) => {
      const texture = loader.load(src)
      texture.colorSpace = T.SRGBColorSpace
      texture.wrapS = texture.wrapT = T.MirroredRepeatWrapping
      texture.anisotropy = 4
      return texture
    }
    const fabric = load(linen)
    const maps = {
      plain: null,
      stone: load(limestone),
      wood: load(this.east ? oak : walnut),
      cloth: fabric,
      sheer: fabric,
      metal: null,
      glass: null,
      leaf: null,
    }
    const light = loader.load(this.east ? eastLight : westLight)
    light.flipY = false
    light.generateMipmaps = false
    light.minFilter = T.LinearFilter
    const grove = load(canopy)
    const apartment = new T.Group()
    if (!this.east) {
      apartment.scale.x = -1
      apartment.position.x = 400
    }
    scene.add(apartment)
    const meshes: T.Mesh<T.BufferGeometry, T.Material>[] = []
    for (const [key, parts] of this.groups) {
      const material =
        key === 'lit'
          ? new T.MeshBasicMaterial({ vertexColors: true })
          : finishMaterial(key, maps[key], light, grove, this.east)
      const geometry = mergeGeometries(parts)!
      const mesh = new T.Mesh(geometry, material)
      if (key === 'glass') mesh.renderOrder = 1
      if (key === 'sheer') mesh.renderOrder = 2
      apartment.add(mesh)
      meshes.push(mesh)
      for (const item of parts) item.dispose()
    }
    this.groups.clear()

    grove.repeat.set(3, 1)
    grove.offset.x = 0.18
    const view = new T.Mesh(
      new T.CylinderGeometry(520, 520, 790, 64, 1, true, Math.PI),
      new T.MeshBasicMaterial({ map: grove, color: this.east ? 0xffffff : 0xffd9ae, side: T.BackSide }),
    )
    view.material.onBeforeCompile = (shader) => {
      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
        outgoingLight=vec3(.085,.083,.08)+vec3(.952)*(1.-exp(-outgoingLight*3.3));
        #include <opaque_fragment>
      `,
      )
    }
    view.position.set(190, 26, 130)
    apartment.add(view)
    meshes.push(view)
    scene.background = new T.Color(0xe4eafa)

    const mirror = new Reflector(new T.CircleGeometry(11.36, 48), {
      color: 0xb4b9b8,
      textureWidth: 480,
      textureHeight: 480,
      multisample: 4,
    })
    mirror.getRenderTarget().texture.type = T.UnsignedByteType
    mirror.rotation.y = Math.PI / 2
    mirror.position.set(201.55, 51, 175)
    apartment.add(mirror)

    function dispose() {
      mirror.geometry.dispose()
      mirror.dispose()
      for (const mesh of meshes) {
        mesh.geometry.dispose()
        mesh.material.dispose()
      }
      for (const texture of [...Object.values(maps), grove, light]) texture?.dispose()
    }
    return { dispose, mirror }
  }
}
