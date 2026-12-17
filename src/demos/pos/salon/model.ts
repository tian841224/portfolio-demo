import { useState } from 'react'
import { line, ticket, type Product } from '../../../features/pos.ts'
import type { Register } from '../useRegister.ts'

const staff = ['Nina', 'Kai', 'Zoe']
export const hours = Array.from({ length: 9 }, (_, i) => 10 + i)
export const time = (hour: number) => Math.floor(hour) + (hour % 1 ? ':30' : ':00')
export const menu = [
  ['設計剪髮', 900, 1, '剪髮'], ['質感染髮', 2400, 2, '染髮'], ['柔霧燙髮', 3200, 2, '燙髮'],
  ['深層護髮', 1400, 1.5, '護理'], ['頭皮養護', 1200, 1, '護理'], ['洗髮造型', 650, 1, '造型'],
] as const
const services = [...menu, ['結構修護', 650, 0, '護理'], ['頭皮舒壓', 350, 0, '護理'], ['護色髮膜', 450, 0, '護理']] as const
export const products: Product[] = services.map(([name, price, , category], photo) => ({ name, price, photo, category, variants: [['單次', 0]] }))

export interface Booking { id: string, name: string, start: number, stylist: number, service: number,
  date?:string, length?:number, status?:'已預約'|'已到店'|'服務中'|'已取消'|'未到店', phone?:string, member?:string }
export type Stylist = {name:string, specialty:string, from:number, to:number, rate:number, initialRate:number, active:boolean, off:string[]}
export const today = () => localDate(new Date())
export function localDate(d:Date) {
  return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')
}
export function next(date:string, delta:number) {
  const day=new Date(date+'T12:00:00')
  day.setDate(day.getDate()+delta)
  return localDate(day)
}
const sample: Booking[] = [
  { id: 'L023', name: '陳佳穎', start: 10, stylist: 0, service: 1 },
  { id: 'L024', name: '林予安', start: 10.5, stylist: 1, service: 0 },
  { id: 'L025', name: '張舒涵', start: 10, stylist: 2, service: 3 },
  { id: 'L026', name: '吳家豪', start: 12, stylist: 1, service: 2 },
  { id: 'L027', name: '王詩雅', start: 12.5, stylist: 0, service: 0 },
  { id: 'L028', name: '劉宛庭', start: 12, stylist: 2, service: 5 },
  { id: 'L029', name: '宋佩珊', start: 14, stylist: 0, service: 3 },
  { id: 'L030', name: '江哲宇', start: 14.5, stylist: 1, service: 0 },
  { id: 'L031', name: '黃語彤', start: 13.5, stylist: 2, service: 1 },
  { id: 'L032', name: '李文靜', start: 16, stylist: 1, service: 4 },
  { id: 'L033', name: '蔡雨潔', start: 16.5, stylist: 0, service: 2 },
  { id: 'L034', name: '何子晴', start: 17, stylist: 2, service: 0 },
]
const duration = (service: number) => menu[service][2]
export const lengthOf = (b:Booking)=>b.length??duration(b.service)
export const period = (b: Booking) => time(b.start) + ' – ' + time(b.start + lengthOf(b))
const customer = (b: Booking) => b.name + ' · ' + staff[b.stylist]
export const orders = Object.fromEntries(sample.map(b => [b.id, { ...ticket(b.id, customer(b), [
  line(products[b.service]), ...(b.id === 'L023' ? [line(products[6])] : []),
]), stylist:staff[b.stylist] }]))

export const inactive=(b:Booking)=>b.status==='已取消'||b.status==='未到店'
export const dateOf=(b:Booking)=>b.date||today()
export function useSalon(r:Register) {
  const [team,setTeam]=useState<Stylist[]>(()=>staff.map((name,i)=>({
    name, specialty:['剪髮・染髮','燙髮・造型','護理・頭皮養護'][i],from:10,to:19,rate:[45,40,38][i],
    initialRate:[45,40,38][i],active:true,off:[],
  })))
  const [bookings,setBookings]=useState<Booking[]>(()=>sample.map(b=>({...b,date:today()})))
  const [services,saveServices]=useState(()=>products.map((item,i)=>({...item,length:servicesMenu(i),enabled:true})))
  const [date,pickDate]=useState(today)
  const [editor,open]=useState<Booking|'new'|'walk'|null>(null)
  const [cancel,ask]=useState<Booking|null>(null)
  const [designer,selectDesigner]=useState<number|'new'>(0)
  const active=bookings.find(b=>b.id===r.active&&!inactive(b))
  const onDay=(day:string)=>bookings.filter(b=>dateOf(b)===day&&!inactive(b))
  const customer=(b:Booking)=>b.name+' · '+team[b.stylist].name
  const visible=onDay(date)
  const pending=visible.filter(b=>r.orders[b.id]).sort((a,b)=>a.start-b.start)
  function selectDay(day:string) {
    if(!day)return
    pickDate(day)
    r.select(onDay(day).find(b=>r.orders[b.id])?.id||'')
    r.openBasket(false)
  }
  function slots(day:string,stylist:number,len:number,except?:string) {
    const person=team[stylist]
    if(!person?.active||person.off.includes(day))return []
    return hours.flatMap(h=>[h,h+.5]).filter(start=>start>=person.from&&start+len<=person.to&&
      !onDay(day).some(b=>b.id!==except&&b.stylist===stylist&&b.start<start+len&&start<b.start+lengthOf(b)))
  }
  function save(info:Omit<Booking,'id'>,previous?:Booking){
    const person=team[info.stylist]
    const service=services[info.service]
    const label=info.name+' · '+person.name
    const extra={stylist:person.name,member:info.member}
    const order=previous&&r.orders[previous.id]
    if(previous&&order) {
      const main=previous.service===info.service?order.lines[0]:line(service)
      r.setOrders({...r.orders,[previous.id]:{...order,...extra,service:label,lines:[main,...order.lines.slice(1)]}})
      setBookings(bookings.map(b=>b.id===previous.id?{...info,id:b.id}:b))
      r.select(previous.id)
    } else {
      const id=r.openService(label,line(service),extra)
      setBookings([...bookings,{...info,id}])
    }
    pickDate(info.date||today())
    open(null)
  }
  function status(b:Booking,state:Booking['status']) {
    setBookings(bookings.map(entry=>entry.id===b.id?{...entry,status:state}:entry))
    if(state==='已取消'||state==='未到店'){
      const remaining={...r.orders}
      delete remaining[b.id]
      r.setOrders(remaining)
      if(r.active===b.id){r.select(pending.find(p=>p.id!==b.id)?.id||'');r.openBasket(false)}
      ask(null)
    }
  }
  return {team,setTeam,bookings,services,saveServices,date,selectDay,editor,open,cancel,ask,active,customer,
    visible,pending,slots,save,status,designer,selectDesigner}
}
const servicesMenu=(i:number):number=>services[i][2]
export type SalonModel=ReturnType<typeof useSalon>
