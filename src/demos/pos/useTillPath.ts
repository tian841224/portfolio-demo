import { useEffect } from 'react'
import { useLocation, useSearchParams } from 'react-router'
import { navigation } from './admin/sections'
import type { Section } from './admin/business'
import type { Register } from './useRegister'

export function useTillPath<const V extends string>(r: Register, routes: readonly V[]) {
  const [params, navigate] = useSearchParams()
  const { state, key } = useLocation()
  const requested = params.get('view')
  const view = routes.find((v) => v === requested) ?? routes[0]
  const tab = params.get('tab')
  const section = navigation(r.kind).find(([id]) => id === tab && id !== 'detail')?.[0]
  const page = section && section !== 'detail' ? section : r.section
  const change = (next: Record<string, string>, replace = false) => {
    if (new URLSearchParams(next).toString() !== params.toString()) navigate(next, { state, replace })
  }
  const open = (view: V, extra: Record<string, string> = {}, replace = false) => change({ view, ...extra }, replace)
  function admin(tab: Section = r.section) {
    r.go(tab)
    change({ view: 'admin', tab })
  }

  useEffect(() => {
    r.show(null)
    r.openBasket(false)
    document.documentElement.scrollTop = 0
    if (requested && requested !== view) open(view, {}, true)
    else if (view === 'admin' && (!tab || !section)) change({ view: 'admin', tab: page }, true)
    else if (view === 'admin' && r.section !== page) r.go(page)
  }, [key])

  return {
    view,
    params,
    open,
    admin,
    office: {
      ...r,
      section: page,
      go: (tab: React.SetStateAction<Section>) => admin(typeof tab === 'function' ? tab(page) : tab),
    },
  }
}
