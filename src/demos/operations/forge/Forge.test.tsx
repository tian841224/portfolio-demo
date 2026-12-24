import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, test } from 'vitest'
import Forge from './Forge'
import { changed, check, earliest, finish, frozen, late, original, sheet, state, summarize, update } from './plan'

afterEach(cleanup)
const preview=original[1]
const click=(name:string|RegExp)=>fireEvent.click(screen.getByRole('button',{name}))

test('同機台時間不相撞，鎖定已開工的排程',()=>{
  expect(summarize(original).minutes).toBe(45)
  expect(summarize(original).delayed).toEqual([preview])
  for(const o of original){
    if(frozen(o))expect(check(original,o)).toContain('已開始')
    else expect(check(original,o)).toBe('')
    expect(finish(o)).toBeLessThanOrEqual(48)
  }
  expect(state(original[0])).toBe('加工中')
  expect(state(original[3])).toBe('已完工')
  expect(check(original,{...preview,machine:2})).toContain('不相容')
  expect(check(original,{...preview,start:17})).toBe('')
  expect(check(original,{...preview,start:18})).toContain('保養時段')
  expect(check(original,{...preview,machine:1})).toContain('F-251')
  expect(check(original,{...preview,start:37})).toContain('超過班次')
})

test('跨機台空檔優先、加時及無空檔條件',()=>{
  const first=earliest(original,preview)!
  expect([first.machine,first.start,finish(first),late(first)]).toEqual([1,9,21,0])
  const revised=update(original,first)
  expect(summarize(revised)).toMatchObject({shifts:1,minutes:0})
  expect(changed(original[1],revised[1])).toBe(true)
  expect(earliest(original,{...preview,extra:8})).toBeUndefined()
  expect(sheet(revised).slice(0,1)).toBe('\uFEFF')
  expect(sheet(revised)).toContain('V-02,F-248,軸承座,S45C,36,10:15,13:15,14:15,0,0,待加工')
  expect(sheet(revised).split('\r\n')).toHaveLength(19)
})

test('編輯中預覽衝突且不能匯出，移往建議時段，顯示比較後可復原',()=>{
  render(<Forge/>)
  click('延長 15 分鐘')
  click('延長 15 分鐘')
  expect(screen.getByRole('alert').textContent).toMatch(/保養時段/)
  expect(screen.getByRole('button',{name:'套用排程'})).toHaveProperty('disabled',true)
  expect(screen.getByRole('button',{name:'匯出派工表'})).toHaveProperty('disabled',true)
  click('取消')
  click(/最早空檔/)
  click('套用排程')
  expect(screen.getByText('全數準時')).toBeTruthy()
  click('比較')
  expect(screen.getByText('原 F-248')).toBeTruthy()
  click('復原上一步')
  expect(screen.getByText('逾期 45 分鐘')).toBeTruthy()
  expect(screen.queryByText('原 F-248')).toBeNull()
})

test('方向鍵預覽改派，Escape 放棄，Enter 套用',()=>{
  render(<Forge/>)
  const job=screen.getByRole('button',{name:/F-248 軸承座/})
  const key=(key:string)=>fireEvent.keyDown(job,{key})
  key('ArrowDown')
  expect(screen.getByRole('alert').textContent).toMatch(/F-251/)
  key('Escape')
  expect(screen.queryByRole('alert')).toBeNull()
  key('ArrowLeft')
  key('Enter')
  expect(screen.getByText('逾期 30 分鐘')).toBeTruthy()
  fireEvent.keyDown(window,{key:'z',ctrlKey:true})
  expect(screen.getByText('逾期 45 分鐘')).toBeTruthy()
})
