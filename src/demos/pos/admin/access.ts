import { useTillState } from '../TillSession.tsx'
import { seeds, type Kind, type Role } from './data.ts'
import type { Section } from './business.ts'

export const rights = {
  discount:'套用折扣', cancel:'取消單據', kitchen:'接單與出餐', catalog:'商品與服務設定',
  booking:'預約管理', members:'會員管理', stock:'庫存與配方', sales:'營運數據與報表',
  export:'下載報表', invoice:'發票與對帳', close:'交班結算', team:'人員及排班', settings:'門市及設備設定',
} as const
export type Right = keyof typeof rights
export const roles: Role[] = ['店長','領班','收銀員']
const initial: Record<Role,Right[]> = {
  店長: Object.keys(rights) as Right[],
  領班:['discount','cancel','kitchen','booking','members','stock','sales','invoice','close','team'],
  收銀員:['kitchen','booking'],
}
const requirement: Partial<Record<Section,Right>> = {
  overview:'sales',reports:'sales', orders:'kitchen', kitchen:'kitchen', pickup:'kitchen', bookings:'booking',
  calendar:'booking', designers:'team', services:'catalog', products:'catalog', menu:'catalog', bom:'stock',
  crm:'members', billing:'invoice', settlement:'close', stock:'stock', hq:'settings', devices:'settings', settings:'settings',
}
export function useAccess(kind: Kind) {
  const [staff,setStaff] = useTillState('staff', seeds[kind].staff)
  const [user, login] = useTillState('user', staff[0][0])
  const [matrix,configure] = useTillState('matrix', initial)
  const roleOf = Object.fromEntries(staff) as Record<string,Role>
  const role = roleOf[user]
  const can = (key: Right) => matrix[role].includes(key)
  const allowed = (id: Section) => {
    if(id==='staff' || id==='access') return true
    if(id==='settings' || id==='hq' || id==='devices') return role==='店長'
    const key=requirement[id]
    return key === undefined || can(key)
  }
  function add(name:string, position:Role='收銀員') {
    setStaff(prev=>[...prev,[name,position]])
  }
  return { staff, setStaff, user, login, role, roleOf, matrix, configure, can, allowed, add }
}
