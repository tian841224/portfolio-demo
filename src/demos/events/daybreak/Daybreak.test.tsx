import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterAll, afterEach, beforeAll, expect, test } from 'vitest'
import Daybreak from './Daybreak'
import { course, locate, races, round } from './race'

const dialog=HTMLDialogElement.prototype
const mocked=!dialog.showModal
beforeAll(()=>{
  if(mocked){
    dialog.showModal=function(){this.open=true}
    dialog.close=function(){this.open=false}
  }
})
afterEach(cleanup)
afterAll(()=>{
  if(mocked){
    Reflect.deleteProperty(dialog,'showModal')
    Reflect.deleteProperty(dialog,'close')
  }
})
const click=(name:string|RegExp)=>fireEvent.click(screen.getByRole('button',{name}))
const modal=()=>within(screen.getByRole('dialog'))
const accept=()=>fireEvent.click(modal().getByRole('checkbox'))

test('每組折返點只出現一次，回程在相同路段可查到相同海拔',()=>{
  for(const r of races){
    const points=course(r.km)
    expect(points.filter(p=>p[0]===r.km/2)).toHaveLength(1)
    expect(points.at(-1)).toEqual([r.km,...points[0].slice(1)])
    expect(locate(points,.2)[3]).toBe(11)
    expect(locate(points,round(r.km-.2))[3]).toBeCloseTo(11)
  }
})

test('切換組別同步調整補給站、折返點與海拔圖',()=>{
  render(<Daybreak/>)
  expect(screen.getByRole('slider')).toHaveProperty('value','10.55')
  click(/漁港口/)
  expect(screen.getByRole('slider')).toHaveProperty('value','2.5')
  fireEvent.change(screen.getByRole('slider'),{target:{value:'18.6'}})
  expect(screen.getByRole('button',{name:/漁港口/}).getAttribute('aria-pressed')).toBe('true')
  click(/海風組/)
  expect(screen.getByRole('slider')).toHaveProperty('max','5')
  expect(screen.queryByRole('button',{name:/石壁坡/})).toBeNull()
  expect(screen.getByRole('button',{name:/報名海風組/}).textContent).toContain('620')
})

test('核對後才可報名，支援變更、放棄草稿及兩段式取消',()=>{
  render(<Daybreak/>)
  click('立即報名')
  fireEvent.change(modal().getByLabelText('示範跑者'),{target:{value:'1'}})
  fireEvent.change(modal().getByLabelText('路跑組別'),{target:{value:'10'}})
  click('XL')
  accept()
  click('檢查報名資料')
  expect(screen.getByRole('dialog').textContent).toContain('NT$ 1,100')
  click('確認報名')
  expect(screen.getByRole('alert')).toBeTruthy()
  accept()
  click('確認報名')
  expect(modal().getByRole('img',{name:'示範號碼布 B1373'})).toBeTruthy()
  click('變更報名')
  click('S')
  click('關閉報名視窗')
  fireEvent.click(screen.getAllByRole('button',{name:'我的號碼布'})[0])
  expect(screen.getByRole('dialog').textContent).toContain('紀念衣 XL')
  click('變更報名')
  fireEvent.change(modal().getByLabelText('路跑組別'),{target:{value:'5'}})
  click('檢查報名資料')
  accept()
  click('確認變更')
  expect(modal().getByRole('img',{name:'示範號碼布 C1373'})).toBeTruthy()
  click('取消報名')
  click('保留名額')
  click('取消報名')
  click('確認取消報名')
  expect(screen.queryByRole('dialog')).toBeNull()
  expect(screen.getByText(/已取消示範報名/)).toBeTruthy()
  click('立即報名')
  expect(modal().getByRole('button',{name:'M'}).getAttribute('aria-pressed')).toBe('true')
})
