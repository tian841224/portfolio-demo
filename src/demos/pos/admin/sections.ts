import { ChartColumn, LayoutDashboard, Package, Settings, ReceiptText, Inbox, CalendarDays, CookingPot, PanelsTopLeft, UsersRound, WalletCards, ClipboardList, Clock3, Network, MonitorSmartphone, ShieldCheck, Scissors, UserRoundPlus, Calculator, BellRing, BookOpen } from 'lucide-react'
import { hasKitchen, isCounter, type Section } from './business.ts'
import type { Kind } from './data.ts'

type Link = [id: Section | 'detail', title: string, short: string, icon: typeof Settings, group?: string]
const common: Link[] = [
  ['crm','會員與行銷','會員',UsersRound,'門市管理'],
  ['stock','進出貨','進出貨',Package],
  ['bom','配方與成本','配方',ClipboardList],
  ['staff','員工打卡','出勤',Clock3],
  ['reports','報表與匯出','報表',ChartColumn,'帳務分析'],
  ['detail','結帳明細','明細',ReceiptText],
  ['billing','發票與對帳','對帳',WalletCards],
  ['hq','連鎖總部','總部',Network,'系統管理'],
  ['devices','設備與串接','設備',MonitorSmartphone],
  ['settings','店務設定','設定',Settings],
]
export function navigation(kind: Kind) {
  const links: Link[] = [['overview','營運總覽','總覽',LayoutDashboard]]
  if (kind==='salon') links.push(
    ['calendar','預約管理','預約',CalendarDays,'預約服務'],
    ['designers','設計師管理','設計師',UserRoundPlus],
    ['services','服務項目','服務',Scissors])
  if (hasKitchen(kind)) {
    links.push(['orders','訂單中心','接單',Inbox,'餐飲營運'])
    links.push(isCounter(kind) ? ['pickup','取餐叫號','叫號',BellRing] : ['bookings','訂位管理','訂位',CalendarDays])
    links.push(['kitchen','廚房出單','廚房',CookingPot], ['products','商品管理','商品',BookOpen], ['menu','線上菜單','菜單',PanelsTopLeft])
  }
  return [...links, ...common.filter(([id])=>id!=='bom'||hasKitchen(kind))].flatMap<Link>(entry=>{
    if(entry[0]==='crm') return [['settlement',kind==='salon'?'業績與結算':'交班結算','結算',Calculator],entry]
    if(entry[0]==='staff') return [entry,['access','角色與權限','權限',ShieldCheck]]
    return [entry]
  })
}
