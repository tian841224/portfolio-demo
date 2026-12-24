import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterAll, afterEach, beforeAll, expect, test } from 'vitest'
import Linmu from './Linmu'

const dialog = HTMLDialogElement.prototype
const native = !!dialog.showModal
beforeAll(()=>{
  if (!native) {
    dialog.showModal = function () { this.open = true }
    dialog.close = function () { this.open = false }
  }
})
afterAll(()=>{
  if (!native) {
    Reflect.deleteProperty(dialog,'showModal')
    Reflect.deleteProperty(dialog,'close')
  }
})
afterEach(cleanup)
const click = (name:string) => fireEvent.click(screen.getByRole('button',{name}))
const change = (name:string,value:string) => fireEvent.change(screen.getByLabelText(name),{target:{value}})

test('展開頁與接觸印樣沿用分類，大圖只在此分類中循環，支援方向鍵和單指滑動',()=>{
  render(<Linmu/>)
  expect(screen.getAllByRole('figure')).toHaveLength(8)
  click('時尚')
  click('接觸印樣')
  expect(screen.getAllByRole('figure')).toHaveLength(2)
  click('放大觀看・立領')
  const viewer=screen.getByRole('dialog')
  const img=()=>within(viewer).getByRole('img')
  click('拍攝筆記')
  expect(viewer.textContent).toContain('風的形狀')
  fireEvent.keyDown(viewer,{key:'ArrowLeft'})
  expect(img().getAttribute('alt')).toContain('跨步躍起')
  fireEvent.touchStart(img(),{touches:[{clientX:220,clientY:30}]})
  fireEvent.touchEnd(img(),{changedTouches:[{clientX:90,clientY:55}]})
  expect(img().getAttribute('alt')).toContain('抬起下巴')
  click('加入選片夾')
  click('關閉作品')
  click('展開頁')
  expect(screen.getByRole('button',{name:'移出選片夾・立領'}).getAttribute('aria-pressed')).toBe('true')
})

test('選片跨分類保存，修改現有選片不會更動快照，委託僅供預覽',()=>{
  render(<Linmu/>)
  click('加入選片夾・換氣')
  click('紀實')
  click('加入選片夾・回家的人')
  click('選片夾 02')
  click('存為選片組')
  click('移除・換氣')
  click('存為選片組')
  change('套用選片組','0')
  expect(screen.getAllByRole('listitem')).toHaveLength(2)
  change('拍攝用途','雜誌專題')
  change('拍攝構想（選填）','夏季海岸專題')
  click('預覽委託內容')
  const preview=screen.getByRole('dialog',{name:'委託預覽'})
  for(const text of ['雜誌專題','夏季海岸專題','換氣','回家的人','沒有寄出郵件']){
    expect(preview.textContent).toContain(text)
  }
  click('返回編輯')
  click('刪除這組')
  click('關閉側欄')
  click('選片夾 02')
  expect(screen.getByRole('textbox')).toHaveProperty('value','夏季海岸專題')
  expect(screen.getByLabelText('套用選片組').children).toHaveLength(2)
})

test('無選片也能透過關於林沐進入委託，離開作品即清除資料',()=>{
  const {unmount}=render(<Linmu/>)
  click('關於林沐')
  fireEvent.click(within(screen.getByRole('dialog')).getByRole('button',{name:'委託拍攝'}))
  change('拍攝構想（選填）','測試草稿')
  click('預覽委託內容')
  expect(screen.getByRole('dialog').textContent).toContain('測試草稿')
  unmount()
  render(<Linmu/>)
  click('選片夾 00')
  expect(screen.getByRole('textbox')).toHaveProperty('value','')
})
