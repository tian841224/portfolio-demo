import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, test } from 'vitest'
import Railpass from './Railpass'
import { initialSearch, reserve, timetable } from './timetable'

afterEach(cleanup)

const press = (text: string) => fireEvent.click(screen.getByText(text))

test('兒童半價，依偏好配位，僅重疊區間須保留原票座位', () => {
  const search = { ...initialSearch(), children: 1, to: 3 }
  const [train] = timetable(search, [])
  expect(train.total).toBe(train.fare * 1.5)
  const legs = reserve([train], 2, '靠窗')
  expect(legs[0].seats).toEqual(['01A', '01D'])
  const tickets = [{ id: 1, search, legs, preference: '靠窗' }]
  expect(timetable({ ...search, from: 2, to: 5 }, tickets)[0].seats).not.toContain('01D')
  expect(timetable({ ...search, from: 3, to: 5 }, tickets)[0].seats).toContain('01D')
})

test('來回票檢查餘位、改成單程再退票', () => {
  render(<Railpass />)
  press('來回')
  fireEvent.change(screen.getByLabelText('全票'), { target: { value: '3' } })
  expect(screen.getByText('不足').closest('button')?.disabled).toBe(true)
  expect(screen.getByText('已滿').closest('button')?.disabled).toBe(true)
  press('07:15')
  expect(screen.getByText('回程班次')).toBeTruthy()
  press('07:35')
  press('走道')
  press('模擬購票')
  expect(screen.getAllByText(/示範票/)).toHaveLength(2)
  press('改票')
  press('單程')
  press('13:03')
  press('確認改票')
  expect(screen.getAllByText(/示範票/)).toHaveLength(1)
  press('退票')
  press('確認退票')
  expect(screen.getByText('目前沒有車票')).toBeTruthy()
})

test('同日回程無可乘班次，旅客可重選去程', () => {
  render(<Railpass />)
  press('來回')
  const day = screen.getByLabelText<HTMLInputElement>('去程日期').value
  fireEvent.change(screen.getByLabelText('回程日期'), { target: { value: day } })
  press('18:45')
  expect(screen.getByRole('alert').textContent).toMatch(/沒有合適班次/)
  press('重選去程')
  press('07:15')
  expect(screen.queryByRole('alert')).toBeNull()
  expect(screen.getByText('07:35').closest('button')?.disabled).toBe(true)
})
