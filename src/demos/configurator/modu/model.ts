import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import oak from '../../property/hinata/oak.webp'
import walnut from '../../property/hinata/walnut.webp'
import { finishes, get, height, ids, type Cabinet } from './cabinet'

const PI = Math.PI

// A pair of vertical softboxes reflected in the satin-metal edges.
function metal(dark: boolean) {
  const mat = new T.MeshPhongMaterial({ color: dark ? '#323232' : '#a4a6a6', specular: '#a8a8a8', shininess: 52 })
  mat.onBeforeCompile = shader => {
    shader.fragmentShader = shader.fragmentShader.replace('#include <opaque_fragment>', `
      vec3 r = reflect(-normalize(vViewPosition),normal);
      float strip = pow(abs(dot(r,normalize(vec3(-1.,.18,.6)))),9.);
      strip += 1.3 * pow(max(0., 1.-abs(r.y-.22)),19.);
      float bounce = clamp(.35 + r.y * .6, .15, .8);
      outgoingLight = outgoingLight * (.59 + bounce * .85) + vec3(strip * ${dark ? '.17' : '.49'});
      #include <opaque_fragment>
    `)
  }
  mat.customProgramCacheKey = () => dark ? 'graphite' : 'silver'
  return mat
}

function shadowMap() {
  const layer = document.createElement('canvas')
  layer.width = layer.height = 256
  const ctx = layer.getContext('2d')!
  const blur = ctx.createRadialGradient(128,128,0,128,128,128)
  blur.addColorStop(0, '#1d1207ae')
  blur.addColorStop(.55, '#2d221252')
  blur.addColorStop(1, '#2d221200')
  ctx.fillStyle = blur
  ctx.fillRect(0, 0, 256, 256)
  return new T.CanvasTexture(layer)
}

export function studio(scene: T.Scene, redraw: () => void) {
  const loader = new T.TextureLoader()
  const woods = [oak, walnut].map(src => {
    const map = loader.load(src, redraw, undefined, () => {
      const i = src === oak ? 4 : 5
      boards[i].map = null
      boards[i].color.set(finishes[i].hex)
      boards[i].needsUpdate = true
      redraw()
    })
    map.colorSpace = T.SRGBColorSpace
    map.anisotropy = 4
    return map
  })
  const boards = finishes.map(({ hex }, index) => new T.MeshPhongMaterial({
    color: index < 4 ? hex : 0xf6efe4, map: woods[index - 4] ?? null,
    shininess: 22, specular: 0x111111,
  }))
  // A local lighting approximation for shelf cavities. The upper edge and
  // back corners receive less ambient fill than the exposed front boards.
  const bounds = new T.Vector4()
  for (const board of boards) {
    board.onBeforeCompile = shader => {
      shader.uniforms.bounds = { value: bounds }
      shader.vertexShader = 'varying vec3 point;\n' + shader.vertexShader.replace('#include <project_vertex>', `
        point = (modelMatrix * vec4(transformed, 1.)).xyz;
        #include <project_vertex>`)
      shader.fragmentShader = 'varying vec3 point; uniform vec4 bounds;\n' + shader.fragmentShader.replace('#include <opaque_fragment>', `
        vec3 n = abs(inverseTransformDirection(normal, viewMatrix));
        float x = abs(mod(point.x + bounds.x/2., bounds.z) - bounds.z/2.);
        float y = abs(mod(point.y - 9.,37.) - 18.5);
        float depth = 1. - smoothstep(-bounds.w/2., bounds.w/2., point.z);
        float edge = smoothstep(bounds.z/2.-8.,bounds.z/2., x) * (1.-n.x);
        float seam = smoothstep(12.,18.5,y) * (1.-n.y);
        float outer = smoothstep(bounds.x/2.-2., bounds.x/2.,abs(point.x)) * n.x;
        float interior = (1.-outer) * (1.-smoothstep(bounds.y-2.,bounds.y,point.y));
        float occlusion = max(.17,1. - interior * (.42*depth + .26*edge + .26*seam));
        float sweep = clamp(.56 + point.y/bounds.y*.55 - point.x / (bounds.x*3.),.56,1.24);
        outgoingLight = outgoingLight * occlusion * sweep;
        outgoingLight += vec3(.032,.043,.056) * smoothstep(.21,1.,sweep-.18) * (1.-depth);
        #include <opaque_fragment>
      `)
    }
  }
  const frames = [metal(false), metal(true)]
  const shadow = shadowMap()
  const shade = new T.MeshBasicMaterial({ map: shadow, transparent: true, depthWrite: false, opacity: .65,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2 })
  const grey = new T.MeshPhongMaterial({ color: 0x565855 })
  const inside = new T.MeshPhongMaterial({ color: 0x8c9393 })
  const pick = new T.MeshBasicMaterial({ visible: false })
  const rim = new T.MeshBasicMaterial({ color: 0xff982b })
  const paper = new T.MeshPhongMaterial({ color: 0xe7dfd1 })
  const black = new T.MeshPhongMaterial({ color: 0x323231 })
  const sage = new T.MeshPhongMaterial({ color: 0x737b55 })
  const terracotta = new T.MeshPhongMaterial({ color: 0xb64214, specular: 0x795353, shininess: 24 })
  const glow = new T.MeshBasicMaterial({ color: 0xffefd7 })
  const key = new T.DirectionalLight(0xfff5ec, 1.77)
  key.position.set(-157, 320, 195)
  key.target.position.y = 44
  key.castShadow = true
  key.shadow.mapSize.set(1024,1024)
  key.shadow.radius = 4
  key.shadow.normalBias = .18
  key.shadow.bias = -.0002
  Object.assign(key.shadow.camera, { left: -205, right: 205, top: 187, bottom: -187, near: 120, far: 760 })
  key.shadow.camera.updateProjectionMatrix()
  const fill = new T.DirectionalLight(0xe4f1ff, .82)
  fill.position.set(97, 45, -72)
  scene.add(key, key.target, fill, new T.HemisphereLight(0xfffefd, 0xbdb7ad, 2.32))
  return {
    build(spec: Cabinet) {
      const root = new T.Group()
      const targets: T.Mesh[] = []
      const mechanisms = new Map<string, T.Group>()
      const positions = new Map<string, T.Vector3>()
      const geometries = new Map<string,T.BufferGeometry>()
      const { width: w, depth: d, columns: cols, rows } = spec
      const h = height(spec), width = w * cols
      // Keep the outside faces of the two end posts at the nominal width.
      // Slot centres remain evenly pitched, including after a column change.
      root.scale.x=width/(width+2.36)
      bounds.set(width*root.scale.x,h,w*root.scale.x,d)
      const frame = frames[spec.frame]
      scene.add(root)
      function mesh(parent: T.Object3D, geo: T.BufferGeometry, material: T.Material, x: number, y: number, z: number) {
        const obj = new T.Mesh(geo, material)
        obj.position.set(x,y,z)
        obj.receiveShadow = obj.castShadow = !(material instanceof T.MeshBasicMaterial)
        parent.add(obj)
        return obj
      }
      function geometry(id: string, create: () => T.BufferGeometry) {
        if (!geometries.has(id)) geometries.set(id, create())
        return geometries.get(id)!
      }
      function panel(x: number,y: number,z: number, sx: number,sy: number,sz: number, mat: T.Material, r = .18, group: T.Object3D = root) {
        const shape = geometry([sx,sy,sz,r].join('/'), () => r ? new RoundedBoxGeometry(sx,sy,sz,r > 1 ? 3 : 1,r) : new T.BoxGeometry(sx,sy,sz))
        return mesh(group,shape,mat,x,y,z)
      }
      function tube(x: number, y: number, z: number, radius: number, length: number, mat: T.Material, group: T.Object3D = root) {
        return mesh(group, geometry('tube'+radius+'/'+length, () => new T.CylinderGeometry(radius,radius,length,24)),mat,x,y,z)
      }
      function soft(x: number, y: number, z: number, sx: number, sz: number) {
        const shadow = mesh(root, geometry('shadow',() => new T.PlaneGeometry(1,1)),shade,x,y,z)
        shadow.scale.set(sx,sz,1)
        shadow.rotation.x = -PI / 2
      }
      function handle(group: T.Group, y: number) {
        for (const x of [-4.55,4.55]) tube(x,y,1.26,.45,2.45,frames[0],group).rotation.x = PI/2
        panel(0,y,2.6,10.4,1.24,1.17,frames[0],.51,group)
      }
      // Aluminium extrusions, recessed foot levellers and a cast top cap.
      soft(2,.01,-2,width * 1.48,d * 2.6)
      for (let i=0; i<=cols; i++) {
        const x = i * w - width / 2
        for (const z of [-1,1]) {
          const edge = z * (d / 2 - 1.17)
          panel(x,(h+2.6)/2,edge,2.36,h-2.6,2.34,frame,.59)
          tube(x,2,edge,.73,3,frames[0])
          tube(x,.64,edge,1.7,1.28,black)
          soft(x,.08,edge,15,11)
          soft(x,.06,edge,7.5,6.2)
          soft(x+.52,.04,edge-.35,5.2,4.1)
          for (let j = 0; j <= rows; j++) {
            const l = 9 + j * 37
            tube(x,l,z * (d / 2 + .03),.54,.2,grey).rotation.x = PI/2
            tube(x,l,z * (d / 2 + .14),.28,.04,frame).rotation.x = PI/2
          }
        }
        for (let j = 0; j <= rows; j++) panel(x,9+j*37,0,2,2,d-4.3,frame,.35)
        for (let j = 0; j < rows; j++) {
          const side = i === 0 || i === cols
          const color = boards[get(spec,(i === 0 ? 'A' : 'ABCDE'[i-1])+(j+1)).finish]
          panel(x,j*37+27.5,0,1.3,35,d-4.6,side ? color : inside)
        }
      }
      for (let i=0; i<cols; i++) {
        const x = -width / 2 + (i+.5)*w
        soft(x,.02,0,1.85*w,d*2.2)
        for(let j=0; j<=rows; j++) {
          const level = 9+j*37
          panel(x,level,0,w-1.85,1.62,d-3.3,frame)
          for (const z of [-1,1]) panel(x,level,z*(d/2-1.25),w-2.32,2,2.31,frame,.4)
        }
      }

      for (const id of ids(spec)) {
        const {type,finish} = get(spec,id)
        const mat = boards[finish]
        const x = (id.charCodeAt(0) - 65 + .5) * w - width/2
        const y = 27.5 + (Number(id[1]) - 1) * 37
        const z = d/2 - 1.33
        positions.set(id, new T.Vector3(x,y,z))
        const target = panel(x,y,0,w,37,d,pick,0)
        target.name=id
        targets.push(target)
        panel(x,y,-z,w-2,35,1.4,mat)
        panel(x,y-17.32,0,w-2,.65,d-3.6,mat)
        if (type === 0 || type === 1) {
          if (type === 1) panel(x,y,0,w-2.18,1.55,d-1.8,mat,.31)
          if (id === 'A2' && type === 0) {
            const palette = [paper,black,paper,terracotta,grey,paper]
            palette.forEach((m,j) => {
              const tall = [24,22,22,18,23,21][j]
              const cx = x - w/2 + 6 + j * 3
              panel(cx,y-17+tall/2,0,2.87,tall,16,m,.11)
              panel(cx,y-12,8.07,2.8,.58,.13,grey,0)
              panel(cx,y-7,8.07,.25,3,.13,m === black ? paper : black,0)
            })
            soft(x-w/2+14,y-16.9,0,38,31)
          }
          if (id === 'C2') {
            soft(x+4,y-16.9,0,39,30)
            for(let j=0;j<3;j++) panel(x+4,y-16+j*1.95,0,23,1.91,18,[paper,black,paper][j]).rotation.y = j*.11
          }
        } else {
          const front = new T.Group()
          mechanisms.set(id,front)
          root.add(front)
          if (type === 2) {
            front.position.set(x,y-17.1,z)
            panel(0,17.1,0,w-2.8,34.35,1.83,mat,.38,front)
            handle(front,29.7)
            panel(0,17.1,-1.02,w-6,31,.36,mat,.09,front)
          } else {
            front.position.set(x,y+8.76,z)
            const lower = new T.Group()
            lower.position.set(x,y-8.76,z)
            root.add(lower)
            for (const drawer of [lower,front]) {
              panel(0,0,0,w-2.8,16.94,1.8,mat,.36,drawer)
              panel(0,-6,-d/2+2,w-7,1,d-6,inside,.17,drawer)
              for (const sign of [-1,1]) panel(sign*(w-7)/2,0,-d/2+2,1,12,d-6,inside,.18,drawer)
              panel(0,0,-d+5,w-7,12,1,inside,.18,drawer)
              handle(drawer,0)
            }
          }
        }
      }
      // Studio styling. Decorative objects sit on the top, outside the quote.
      if (cols >= 2) {
        const x = width/2 - w*.54
        soft(x,h-.08,0,35,29)
        soft(x,h-.1,0,24,24)
        tube(x,h+.515,0,8,1.4,frame)
        tube(x,h+10,0,2.1,18,frame)
        const dome = new T.SphereGeometry(13,44,24,0,PI*2,0,PI/2)
        geometries.set('dome',dome)
        mesh(root,dome,terracotta,x,h+17,0).scale.y=.77
        tube(x,h+17,0,12.73,.58,glow)
        for(let j=0;j<2;j++) {
          const cx = -width/2+w*.56
          const cover = j === 0 ? sage : black
          panel(cx,h+1.19+j*2.65,0,26.8,2.5,18.7,paper).rotation.y=.16*j
          for (const dy of [.25,2.55]) panel(cx,h+dy-.29+j*2.65,0,27.2,.23,19,cover,.08).rotation.y=.16*j
        }
        soft(-width/2+w*.56,h-.065,0,48,32)
        soft(-width/2+w*.56,h-.08,0,39,25)
      }
      const marker = new T.Group()
      root.add(marker)
      for (const sx of [-1,1]) for (const sy of [-1,1]) {
        panel(sx * (w/2-2.6),sy*18.4,0,5.2,.64,.45,rim,.1,marker)
        panel(sx * (w/2-.2),sy*15.8,0,.64,5.6,.45,rim,.1,marker)
      }
      return {
        targets,
        show(id: string, amount: number,mark?:string) {
          marker.visible=Boolean(mark)
          marker.position.copy(positions.get(mark??id)!)
          marker.position.z += 2.23
          for (const [key,group] of mechanisms) {
            const value = key === id ? amount : 0
            if (get(spec,key).type === 2) group.rotation.x = value * 1.41
            else group.position.z = d/2 - 1.33 + value * (d-10)
          }
        },
        dispose() {
          scene.remove(root)
          for(const shape of geometries.values()) shape.dispose()
        },
      }
    },
    dispose() {
      for(const mat of [...boards,...frames,shade,grey,inside,pick,rim,paper,black,sage,terracotta,glow]) mat.dispose()
      for(const map of [...woods,shadow]) map.dispose()
      key.shadow.dispose()
    },
  }
}
