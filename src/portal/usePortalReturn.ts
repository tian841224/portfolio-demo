import { createContext, useContext } from 'react'
import { useLocation } from 'react-router'

// 由路由提供作品身分。POS 收銀列不需要載入完整目錄或推測舊網址的分類。
export const DemoOrigin = createContext<{ id: string, type: string } | null>(null)

export function usePortalReturn(fallbackType?: string) {
  const origin = useContext(DemoOrigin)
  const { state } = useLocation()
  const type = origin?.type ?? fallbackType
  const search = state?.portalSearch ?? (type ? '?type=' + type : '')
  return {
    to: { pathname: '/', search },
    state: origin ? { focusDemo: state?.portalDemo ?? origin.id } : null,
  }
}
