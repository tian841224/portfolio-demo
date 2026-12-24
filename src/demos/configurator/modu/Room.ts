import * as T from 'three'
import oak from '../../property/hinata/oak.webp'
import { height, type Cabinet } from './cabinet'
import type { Space } from './planner'

// The right-hand oak panelling and the hem of the curtain mark the usable wall.
// All distances below are centimetres in the same coordinates as the cabinet.
const sunlight = `
  float hash(vec2 p) { return fract(52.982 * fract(dot(p,vec2(.06711056,.00583715)))); }
  float strip(float x,float edge,float end,float blur){
    return smoothstep(edge-blur,edge+blur,x) * (1.-smoothstep(end-blur,end+blur,x));
  }
  float daylight(vec3 p) {
    float x = p.x + p.z*.68;
    float y = p.y - p.z*.73;
    float beam = strip(x,-118.,49.,13.)*strip(y,-158.,148.,10.);
    float frame = 1.-.66*strip(x,-26.,-22.,7.)-.5*strip(y,58.,61.,7.);
    return beam*frame;
  }
`
function screenPrint() {
  const sheet = document.createElement('canvas')
  sheet.width = 512
  sheet.height = 650
  const ctx = sheet.getContext('2d')!
  ctx.fillStyle = '#faf8ec'
  ctx.fillRect(0, 0, 512, 650)
  ctx.fillStyle = '#202421'
  for (let i = 0; i < 12; i++) {
    ctx.beginPath()
    ctx.ellipse(250 + Math.sin(i * 0.42) * 52, 125 + 33 * i, 139, 23, -0.26, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.fillStyle = '#d04313'
  ctx.beginPath()
  ctx.arc(355, 405, 85, 0, 2 * Math.PI)
  ctx.fill()
  ctx.fillStyle = '#38352e'
  ctx.font = 'bold 13px sans-serif'
  ctx.fillText('STUDY   No.  06', 40, 598)
  ctx.font = '11px sans-serif'
  ctx.fillText('MODU    PRINT    SERIES', 335, 598)
  const print = new T.CanvasTexture(sheet)
  print.colorSpace = T.SRGBColorSpace
  return print
}

export function createRoom(scene: T.Scene, invalidate: () => void) {
  const room = new T.Group(),
    architecture = new T.Group()
  room.add(architecture)
  scene.add(room)
  const furniture = new T.Vector4()
  const plane = new T.PlaneGeometry(1, 1)
  const cube = new T.BoxGeometry(1, 1, 1)
  const print = screenPrint()
  const grain = new T.TextureLoader().load(oak, invalidate, undefined, () => {
    floor.map = null
    floor.color.set('#b79b7a')
    floor.needsUpdate = true
    invalidate()
  })
  grain.colorSpace = T.SRGBColorSpace
  grain.wrapS = grain.wrapT = T.RepeatWrapping
  grain.anisotropy = 4
  const wall = new T.MeshLambertMaterial({ color: '#efece5' })
  const floor = new T.MeshLambertMaterial({ map: grain, color: '#ded3c7' })
  const trim = new T.MeshLambertMaterial({ color: '#e1ddd4' })
  const dark = new T.MeshLambertMaterial({ color: '#34312c' })
  const artwork = new T.MeshLambertMaterial({ map: print })
  const glint = new T.MeshBasicMaterial({ color: '#fffdfa', transparent: true, opacity: 0.09 })
  const oakWall = new T.MeshLambertMaterial({ color: '#997459' })
  const cloth = new T.MeshLambertMaterial({ color: '#f2eee1', side: T.DoubleSide })
  const daylightWall = new T.MeshBasicMaterial({ color: '#fffdf6' })
  const fabrics = new T.PlaneGeometry(270, 470, 250, 20)
  const drape = fabrics.attributes.position
  for (let i = 0; i < drape.count; i++) {
    let u = drape.getX(i) + 135
    const v = (drape.getY(i) + 235) / 470
    const slump = (1 - v) ** 3
    const fold = 0.88 * u + 0.46 * Math.sin(0.31 * u) + slump * 0.6 * Math.sin(0.08 * u)
    drape.setXYZ(
      i,
      u - 270 + slump * (Math.sin(0.18 * u) + 1.45),
      v * 470 + 1.5 + 0.75 * Math.sin(fold - 0.2),
      2.15 * Math.sin(fold) + 0.4 * Math.sin(fold * 2 + 0.26) + 0.1 * Math.cos(u + v),
    )
  }
  fabrics.computeVertexNormals()
  fabrics.computeBoundingSphere()

  for (const surface of [wall, floor, trim, artwork, oakWall, cloth]) {
    const isFloor = surface === floor
    surface.customProgramCacheKey = () =>
      isFloor
        ? 'modu-floor'
        : surface === oakWall
          ? 'modu-reeds'
          : surface === cloth
            ? 'modu-woven'
            : 'modu-plaster'
    surface.onBeforeCompile = (shader) => {
      shader.uniforms.furniture = { value: furniture }
      shader.vertexShader =
        'varying vec3 worldPos;\n' +
        shader.vertexShader.replace(
          '#include <project_vertex>',
          `
        worldPos=(modelMatrix*vec4(transformed,1.)).xyz;
        #include <project_vertex>
      `,
        )
      shader.fragmentShader =
        'varying vec3 worldPos; uniform vec4 furniture;\n' + sunlight + shader.fragmentShader
      if (isFloor) {
        shader.fragmentShader = shader.fragmentShader.replace(
          '#include <map_fragment>',
          `
          float course = floor(worldPos.z/15.);
          vec2 board = vec2(worldPos.x/110.+fract(course*.618),worldPos.z/15.);
          vec2 panel = floor(board);
          vec2 grainUV = vec2(board.x,board.y*.26)+vec2(hash(panel),hash(panel+17.));
          #ifdef USE_MAP
            diffuseColor *= texture2D(map,grainUV);
          #endif
          vec2 gap=abs(fract(board)-.5);
          float seam = max(smoothstep(.494,.5,gap.x),smoothstep(.475,.5,gap.y));
          diffuseColor.rgb *= (.91+.17*hash(panel))*(1.-.25*seam);
        `,
        )
      }
      const floorShade = `
        float edge=abs(worldPos.z+furniture.z+2.);
        float corner=1.-.38*exp(-edge*.19);
        vec2 footprint = max(abs(worldPos.xz)-vec2(furniture.x,furniture.z),vec2(0.));
        float ao=1.-.57*exp(-length(footprint)*.092);
        outgoingLight *= ao * corner;
        outgoingLight += vec3(.063,.058,.050)*pow(1.-abs(normalize(vViewPosition).y),2.)*ao;
      `
      const wallShade = `
        vec2 d=vec2(max(0.,abs(worldPos.x)-furniture.x),max(0.,worldPos.y-furniture.y));
        float contact=1.-.32*exp(-.083*length(d));
        float corner=1.-.23*exp(-worldPos.y*.12);
        float drape=1.-.28*exp(-.085*abs(worldPos.x+furniture.w));
        float edge=1.-.11*exp(-.12*abs(worldPos.x-furniture.w));
        outgoingLight *= contact*corner*drape*edge;
        vec2 lamp=vec2(worldPos.x-furniture.x*.66,worldPos.y-furniture.y-12.);
        outgoingLight+=vec3(.11,.059,.012)*exp(-length(lamp)*.062);
      `
      const detail =
        surface === oakWall
          ? `
        float grain=.5+.5*cos(worldPos.x*1.555);
        outgoingLight *= 1.-.25*pow(grain,5.)+.035*sin(worldPos.x*33.+.43*sin(.034*worldPos.y));
      `
          : surface === cloth
            ? `
        outgoingLight+=vec3(.3,.26,.22)*(.5+sin(worldPos.x*.83)*.15);
      `
            : ''
      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
        ${isFloor ? floorShade : wallShade}
        float cool=clamp((worldPos.x+135.)/250.,0.,1.);
        outgoingLight *= mix(vec3(.965,.959,.91),vec3(.69,.7,.698),cool);
        outgoingLight += daylight(worldPos)*vec3(.22,.192,.14);
        outgoingLight += (hash(gl_FragCoord.xy)-.5)*.016;
        ${detail}
        #include <opaque_fragment>
      `,
      )
    }
  }
  function mesh(geometry: T.BufferGeometry, material: T.Material, parent = architecture) {
    const part = new T.Mesh(geometry, material)
    part.receiveShadow = true
    parent.add(part)
    return part
  }
  const deck = mesh(plane, floor, room)
  deck.scale.set(2400, 2400, 1)
  deck.rotation.x = -Math.PI * 0.5
  const backdrop = mesh(plane, wall)
  backdrop.scale.set(2400, 700, 1)
  const base = mesh(cube, trim)
  base.scale.set(1500, 7, 0.71)
  const veneer = mesh(plane, oakWall)
  veneer.scale.set(700, 520, 1)
  const windowLight = mesh(plane, daylightWall)
  windowLight.scale.set(500, 520, 1)
  const drapes = mesh(fabrics, cloth)
  drapes.castShadow = true
  const picture = new T.Group()
  architecture.add(picture)
  const border = mesh(cube, dark, picture)
  border.castShadow = true
  border.scale.set(52, 66, 2)
  const ink = mesh(plane, artwork, picture)
  ink.position.z = 1.06
  ink.scale.set(50.2, 64.2, 1)
  const glass = mesh(plane, glint, picture)
  glass.scale.set(50.2, 64.2, 1)
  glass.position.z = 1.1
  return {
    set(spec: Cabinet, space: Space) {
      const w = spec.width * spec.columns
      const h = height(spec)
      const wallHalf = Math.max(space.wall / 2, w / 2 + 4)
      const back = -spec.depth / 2 - 2
      furniture.set(w / 2, h, spec.depth / 2, wallHalf)
      backdrop.position.set(0, 350, back)
      base.position.set(0, 3.5, back + 0.4)
      veneer.position.set(wallHalf + 350, 260, back + 0.15)
      windowLight.position.set(-wallHalf - 250, 260, back + 0.15)
      drapes.position.set(-wallHalf - 2, 0, back + 6)
      picture.visible = space.ceiling > h + 88 && spec.columns >= 2
      picture.scale.set(0.84, 0.84, 1)
      picture.position.set(w * 0.086, Math.max(h + 49, 108), back + 1.3)
    },
    angle(enabled: boolean, yaw: number) {
      room.visible = enabled
      architecture.visible = Math.cos(yaw) > 0.11
    },
    dispose() {
      scene.remove(room)
      for (const item of [
        plane,
        cube,
        fabrics,
        print,
        grain,
        wall,
        floor,
        trim,
        dark,
        artwork,
        glint,
        oakWall,
        cloth,
        daylightWall,
      ])
        item.dispose()
    },
  }
}
