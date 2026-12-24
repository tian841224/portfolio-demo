import { test,expect } from 'vitest'
import { drivers,sample } from './work'
import { schedule } from './route'

test('所有收件點皆與河港轉運站連通，車次排除已簽收件，不重複加入同一單',()=>{
  for (const t of sample) {
    const trip=schedule(sample,undefined,t)
    expect(trip.stops[0].path.startsWith('M404 315L')).toBe(true)
    expect(trip.stops[0].path.endsWith(t.point.join(' '))).toBe(true)
    expect(Number(trip.km)).toBeGreaterThan(0)
  }
  drivers.forEach((_,i)=>{
    const trip=schedule(sample,i)
    expect(trip.stops.every(s=>!s.task.receipt)).toBe(true)
    expect(schedule(sample,i,trip.stops[0].task)).toEqual(trip)
  })
})

test('試排加入司機多站路線，依指定時段排序，里程與前一站終點銜接',()=>{
  const route=schedule(sample,0,sample[0])
  expect(route.stops.map(s=>s.task.id)).toEqual([3,1,4])
  expect(route.stops[1].path.startsWith('M644 213L')).toBe(true)
  expect(route.stops[1].arrival).toBe('14:30')
  expect(route.stops[2].arrival>'14:30').toBe(true)
  expect(route.km).toBe(route.stops.reduce((sum,s)=>sum+s.km,0).toFixed(1))
  expect(sample[0].driver).toBeUndefined()
})
