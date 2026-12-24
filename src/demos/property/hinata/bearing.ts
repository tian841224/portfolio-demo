import { localX, walls, type Pose } from './floorplan'
import type { Layout } from './homes'

// 取視錐與隔間、外牆最先相交的位置，避免把隔壁房間也畫亮。
function limit(x:number,z:number,dx:number,dz:number) {
  const u=dx || 1e-9, v=dz || 1e-9
  let end=Math.min(64, ((u>0 ? 354 : 45)-x)/u, ((v>0 ? 240 : 28)-z)/v)
  for (const [x1,z1,x2,z2] of walls) {
    const near=Math.max(((u>0 ? x1:x2)-x)/u, ((v>0 ? z1:z2)-z)/v)
    const far=Math.min(((u>0 ? x2:x1)-x)/u, ((v>0 ? z2:z1)-z)/v)
    if (near>=0 && near<=far) end=Math.min(end,near)
  }
  return end
}

const spread=Array.from({length:42},(_,i)=>(i*2-41)*Math.PI/180)

export function bearing(layout:Layout, pose:Pose) {
  const x=localX(layout,pose.x)
  const flip=layout==='east'?1:-1
  return spread.map(angle=>{
    const heading=pose.yaw+angle
    const r=limit(x,pose.z,flip*Math.sin(heading),-Math.cos(heading))
    return [r*Math.sin(angle),-r*Math.cos(angle)]
  })
}
