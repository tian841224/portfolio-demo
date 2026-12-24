import { fileURLToPath } from 'node:url'
import { registerHooks } from 'node:module'
import { createWriteStream } from 'node:fs'
import { extname } from 'node:path'
registerHooks({
  resolve(name, context, next) {
    return next(name.startsWith('./') && !extname(name) ? name + '.ts' : name, context)
  },
  load(url, context, next) {
    if (url.endsWith('.webp')) return { shortCircuit: true, format: 'module', source: "export default ''" }
    return next(url, context)
  },
})
const root = fileURLToPath(new URL('../', import.meta.url))
const { Atelier } = await import(root + 'atelier.ts')
const { shell } = await import(root + 'architecture.ts')
const { living, kitchen, bedrooms, bath } = await import(root + 'furnishings.ts')
for (const mode of ['east', 'west']) {
  const a = new Atelier(mode === 'east')
  for (const add of [shell, living, kitchen, bedrooms, bath]) add(a)
  const height = a.atlas.pack()
  if (height > 2048) throw new Error('Light atlas overflows: ' + height + ' rows')
  const stream = createWriteStream(mode + '.bin')
  let n = 0
  for (const [name, list] of a.groups) {
    if (name === 'lit' || name === 'sheer' || name === 'glass') continue
    const bounce =
      { plain: 0.74, cloth: 0.69, wood: mode === 'east' ? 0.49 : 0.31, stone: 0.8, metal: 0.32 }[name] ?? 0.6
    for (const mesh of list) {
      const { position: p, normal: nm, uv1: uv, color: c } = mesh.attributes
      const data = new Float32Array(p.count * 11)
      for (let i = 0; i < p.count; i++) {
        const offset = i * 11
        data[offset + 0] = p.getX(i)
        data[offset + 1] = p.getY(i)
        data[offset + 2] = p.getZ(i)
        data[offset + 3] = nm.getX(i)
        data[offset + 4] = nm.getY(i)
        data[offset + 5] = nm.getZ(i)
        data[offset + 6] = uv.getX(i) * 2048 - 0.5
        data[offset + 7] = uv.getY(i) * 2048 - 0.5
        data[offset + 8] = c.getX(i) * bounce
        data[offset + 9] = c.getY(i) * bounce
        data[offset + 10] = c.getZ(i) * bounce
      }
      n += p.count
      stream.write(Buffer.from(data.buffer))
    }
  }
  stream.end()
  console.log(mode, n / 3, 'triangles', height, 'rows')
}
