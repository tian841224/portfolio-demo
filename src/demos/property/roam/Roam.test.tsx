import {afterEach, expect, test} from 'vitest'
import {cleanup, fireEvent, render, screen, within} from '@testing-library/react'
import Roam from './Roam'
import {destinations, homes, journey} from './routes'

afterEach(cleanup)
const button=(name:string|RegExp)=>screen.getByRole('button',{name}) as HTMLButtonElement
const press=(name:string|RegExp)=>fireEvent.click(button(name))
const select=(name:string,value:string)=>fireEvent.change(screen.getByLabelText(name),{target:{value}})

test('路程包含候車與轉乘，通勤費上限為月票，步行可免票',()=>{
  expect(journey(homes[0],'hub')).toMatchObject({duration:24,walk:8,leave:'8:36',fare:20,total:17600})
  expect(journey(homes[1],'hub')).toMatchObject({duration:33,fare:35,commuteCost:1200,total:14600})
  expect(journey(homes[0],'campus')).toMatchObject({duration:12,fare:0,commuteCost:0})
  for(const home of homes)for(const dest of destinations){
    const t=journey(home,dest)
    expect(t.rides.length).toBeLessThanOrEqual(2)
    expect(t.rides.every(r=>r.stops.length>1)).toBe(true)
    if(t.rides.length===2)expect(t.rides[0].end).toEqual(t.rides[1].start)
  }
})

test('地圖租金和詳情同步，變更目的地、月租與生活機能可還原空結果',()=>{
  render(<Roam/>)
  press(/^\$12,900，/)
  expect(button(/市圖旁的樹景套房\s*中城區/).getAttribute('aria-pressed')).toBe('true')
  press('詳情，市圖旁的樹景套房')
  expect(screen.getByText('NT$14,600')).toBeTruthy()
  press('關閉')
  select('通勤到','campus')
  select('通勤時間','15')
  select('月租上限','10000')
  expect(screen.getByText('1 間')).toBeTruthy()
  press('更多條件')
  press('有電梯')
  press('查看 0 間')
  expect(screen.getByText('沒有符合條件的房源')).toBeTruthy()
  press('查看全部房源')
  expect(screen.getByText('8 間')).toBeTruthy()
})

test('收藏後可比較成本，排序與地圖鍵盤導覽保留收藏',()=>{
  render(<Roam/>)
  const map=screen.getByRole('region',{name:/租屋地圖/})
  expect(button('縮小地圖').disabled).toBe(true)
  fireEvent.keyDown(map,{key:'+'})
  expect(button('縮小地圖').disabled).toBe(false)
  press('地圖全覽')
  press('收藏植栽陽台的老公寓')
  expect(button('比較').disabled).toBe(true)
  press('收藏市圖旁的樹景套房')
  press('收藏 2')
  expect(screen.getAllByRole('article').length).toBe(2)
  select('房源排序','總支出最低')
  expect(within(screen.getAllByRole('article')[0]).getByText('市圖旁的樹景套房')).toBeTruthy()
  press('比較')
  expect(screen.getByText(/每月支出相差 NT\$3,000/)).toBeTruthy()
  press('關閉')
  press('取消收藏市圖旁的樹景套房')
  expect(button('比較').disabled).toBe(true)
})
