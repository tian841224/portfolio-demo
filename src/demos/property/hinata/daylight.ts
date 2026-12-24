import * as T from 'three'

// Store the occupancy of the apartment in 6 cm cells. A short and a long
// separable blur approximate contact shadows without a screen-space pass.
const nx = 168, ny = 56, nz = 116
export class Occlusion {
  private voxels = new Uint8Array(nx * ny * nz)

  add(x: number, y: number, z: number, width: number, height: number, depth: number) {
    if (Math.min(width, height, depth) < .9) return
    const x1 = Math.max(0, Math.round((x - width / 2 - 32) / 2))
    const x2 = Math.min(nx, Math.round((x + width / 2 - 32) / 2))
    const y1 = Math.max(0, Math.round((y - height / 2 + 8) / 2))
    const y2 = Math.min(ny, Math.round((y + height / 2 + 8) / 2))
    const z1 = Math.max(0, Math.round((z - depth / 2 - 18) / 2))
    const z2 = Math.min(nz, Math.round((z + depth / 2 - 18) / 2))
    if (x2 <= x1) return
    for (let k = z1; k < z2; k++) {
      for (let j = y1; j < y2; j++) {
        const offset = (k * ny + j) * nx
        this.voxels.fill(255, offset + x1, offset + x2)
      }
    }
  }

  finish() {
    let input = this.voxels, output = new Uint8Array(input.length)
    function blur(radius: number) {
      for (const [step, count] of [[1, nx], [nx, ny], [nx * ny, nz]]) {
        for (let b = 0; b < input.length; b += count * step) {
          for (let channel = b; channel < b + step; channel++) {
            let sum = 0
            for (let j = -radius; j < count; j++) {
              if (j + radius < count) sum += input[channel + step * (j + radius)]
              if (j > radius) sum -= input[channel + step * (j - radius - 1)]
              if (j >= 0) output[channel + step * j] = sum / (2 * radius + 1)
            }
          }
        }
        const temp = input
        input = output
        output = temp
      }
    }
    blur(1)
    const close = input.slice()
    blur(4)
    const packed = new Uint8Array(input.length * 2)
    for (let i = 0; i < input.length; i++) {
      packed[i * 2] = close[i]
      packed[i * 2 + 1] = input[i]
    }
    const map = new T.Data3DTexture(packed, nx, ny, nz)
    map.format = T.RGFormat
    map.minFilter = map.magFilter = T.LinearFilter
    map.needsUpdate = true
    return map
  }
}

export function daylight(scene: T.Scene, east: boolean) {
  const sun = new T.DirectionalLight(east ? 0xffedca : 0xffcca0, east ? 10.8 : 13.5)
  sun.target.position.set(200, 30, 132)
  sun.position.set(east ? 49 : 365, east ? 338 : 217, -255)
  sun.castShadow = true
  sun.shadow.mapSize.setScalar(2048)
  Object.assign(sun.shadow.camera, { left: -205, right: 205, top: 168, bottom: -168, near: 120, far: 770 })
  sun.shadow.camera.updateProjectionMatrix()
  sun.shadow.normalBias = .16
  sun.shadow.bias = -.00008
  sun.shadow.radius = 2.4
  scene.add(sun, sun.target, new T.HemisphereLight(0xfff8ed, 0xe8c399, east ? 2.9 : 2.6))
  return sun
}

// A single sun casts real shadows through the window frames. The stipple
// mask is fixed in light space, so patches do not swim as the camera moves.
export function finishMaterial(map: T.Texture | null, occlusion: T.Data3DTexture, leaves: T.Texture, east: boolean) {
  const material = new T.MeshLambertMaterial({ map, vertexColors: true })
  material.onBeforeCompile = shader => {
    shader.uniforms.volume = { value: occlusion }
    shader.uniforms.leafMap = { value: leaves }
    shader.vertexShader = 'varying vec3 planPos; varying vec3 planNormal;\n' + shader.vertexShader
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n planPos = position; planNormal = normal;')
    shader.fragmentShader = `
      varying vec3 planPos;
      varying vec3 planNormal;
      uniform highp sampler3D volume;
      uniform sampler2D leafMap;
      float lamp(vec3 offset) { return 82.0 / (85.0 + dot(offset, offset)); }
    ` + shader.fragmentShader.replace('#include <aomap_fragment>', `
      vec3 p = planPos;
      vec3 n = normalize(planNormal);
      vec3 cell = (p - vec3(32.,-8.,18.)) / vec3(336.,112.,232.);
      float contact = texture(volume, cell + n / vec3(145.,49.,100.)).r;
      float ambient = texture(volume, cell + n / vec3(61.,21.,43.)).g;
      float visibility = max(.15, (1.0 - .91 * contact) * (1.0 - .93 * ambient));
      float fill = .55 + .29 * max(0., 1. - abs(p.z-30.) / 122.) + .13 * max(0., 1. - abs(p.x-47.) / 117.);
      float glow = lamp(p-vec3(81.,52.,43.)) + lamp(p-vec3(107.,57.,196.))
        + lamp(p-vec3(275.,28.,42.)) + lamp(p-vec3(334.,43.,228.)) + lamp(p-vec3(207.,62.,191.));
      reflectedLight.indirectDiffuse *= fill * visibility;
      reflectedLight.indirectDiffuse += vec3(1.,.51,.14) * glow * diffuseColor.rgb * visibility * 3.;
      vec2 ground = p.xz + p.y * ${east ? 'vec2(.49,1.256)' : 'vec2(.882,2.07)'};
      float branch = texture2D(leafMap, ground / vec2(191.,137.)).g;
      float light = smoothstep(.081, .4, branch);
      reflectedLight.directDiffuse *= (.29 + .71 * light) * (.65 + .35 * visibility);
    `).replace('#include <opaque_fragment>', `
      vec3 soft = max(outgoingLight - .77, 0.);
      outgoingLight = min(outgoingLight, vec3(.77)) + .23 * soft / (.23 + soft);
      #include <opaque_fragment>
    `)
  }
  return material
}
