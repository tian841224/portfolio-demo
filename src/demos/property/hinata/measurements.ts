import { centre, chairFoot, dining, doors, fixtures, hall, jamb, units, walls } from './dimensions'
import { localX } from './floorplan'
import type { Layout } from './homes'

export type Clearance = {
  label: string
  from: [number, number]
  to: [number, number]
  cm: number
  offset: number
}

// Measure actual model edges first. Mirror only the endpoints for the floor plan.
// An offset moves the annotation into open space, never its measured endpoints.
export function measurements(layout: Layout, room: number): Clearance[] {
  const f = fixtures[layout]
  function line(label: string, x: number, z: number, x2: number, z2: number, offset = 0): Clearance {
    return {
      label,
      from: [localX(layout, x), z],
      to: [localX(layout, x2), z2],
      cm: Math.round((Math.hypot(x2 - x, z2 - z) * 100) / units(layout)),
      offset,
    }
  }
  function opening(label: string, { left, right, z, pocket }: typeof doors.main) {
    // Place the three interior door annotations on the hall side, clear of the camera.
    const offset = pocket ? centre(hall).z - z : 0
    return line(label, left + jamb, z, right - jamb, z, offset)
  }
  // Both sides of the bathroom partition are finished surfaces.
  const partition = walls.find(
    ([left, top, right]) => left > doors.bath.right && right < doors.study.left && top > doors.bath.z,
  )!
  switch (room) {
    case 0: {
      const chair = dining.chairs.find((c) => c.back < 0)!
      const edge = chairFoot(chair.x, chair.z, chair.back)
      const z = centre(f.coffee).z
      return [
        line('茶几至電視櫃', f.coffee[2], z, f.media[0], z),
        line('茶几至椅背', chair.x, f.coffee[3], chair.x, edge[1]),
      ]
    }
    case 1: {
      const chair = dining.chairs.find((c) => c.back > 0)!
      const edge = chairFoot(chair.x, chair.z, chair.back)
      return [
        line('椅背至爐台', chair.x, edge[3], chair.x, f.stove[1]),
        opening('玄關門淨寬', doors.entry),
      ]
    }
    case 2: {
      const z = centre(f.master).z
      return [line('床尾至衣櫃', f.closet[2], z, f.master[0], z), opening('房門淨寬', doors.main)]
    }
    case 3: {
      const x = centre(f.shelf).x + centre(f.shelf).w / 4
      const z = centre(f.secondary).z
      return [
        layout === 'east'
          ? line('書櫃至書桌', x, f.shelf[3], x, f.desk[1])
          : line('床尾至隔牆', partition[2], z, f.secondary[0], z),
        opening('房門淨寬', doors.study),
      ]
    }
    case 4: {
      const z = centre(f.vanity).z + centre(f.vanity).d / 5
      return [line('洗手台前方', f.vanity[2], z, partition[0], z), opening('衛浴門淨寬', doors.bath)]
    }
    case 5: {
      const x = (f.closet[0] + doors.bath.left - jamb) / 2
      return [line('走廊淨寬', x, hall[1], x, hall[3]), opening('主臥門淨寬', doors.main)]
    }
    default:
      return []
  }
}
