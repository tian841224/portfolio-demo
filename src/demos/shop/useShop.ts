import { isWomens, pieces } from './women.ts'
import { useEffect, useRef, useState } from 'react'
import type { Shop } from './catalog.tsx'
import { products, type Product } from './products.ts'
import { addLines, initial, remaining, setUnits, totals, units, type Line, type Order } from './commerce.ts'
import { clothingTerms } from './wardrobe.ts'
import { deviceTerms } from './devices.ts'
import { scrollTo } from '../shared.tsx'

type Panel = 'item' | 'saved' | 'bag' | 'checkout' | 'review' | 'receipt' | 'orders' | 'cancel' | 'reset' | 'search'

export function useShop(shop: Shop) {
  const items = products[shop]
  const [panel, show] = useState<Panel | null>(null)
  const [group, setGroup] = useState('')
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState('')
  const [selected, setSelected] = useState(items[0])
  const [selectedVariant, setSelectedVariant] = useState<number>()
  const [browseId, refreshBrowse] = useState(0)
  const [saved, setSaved] = useState<number[]>([])
  const [cart, setLines] = useState<Line[]>([])
  const [direct, setDirect] = useState<Line | null>(null)
  const lines = direct ? [direct] : cart
  function setPanel(next: Panel | null) {
    if (next !== 'checkout' && next !== 'review') setDirect(null)
    show(next)
  }
  const [applied, setApplied] = useState(false)
  const [checkout, setCheckout] = useState(initial)
  const [orders, setOrders] = useState<Order[]>([])
  const [orderId, setOrderId] = useState('')
  const [declined, setDeclined] = useState(false)
  const [busy, setBusy] = useState(false)
  const pending = useRef<number | null>(null)

  useEffect(() => {
    document.documentElement.scrollTop = 0
    return () => {
      if (pending.current !== null) window.clearTimeout(pending.current)
    }
  }, [])

  const groups = [...new Set(items.map((p) => p.group))]
  const count = cart.reduce((n, line) => n + line.qty, 0)
  const cost = totals(lines, applied, checkout.shipping)
  const order = orders.find((o) => o.id === orderId)
  const stock = (item: Product, variant: number) => remaining(orders, item, variant)
  const available = (item: Product, variant: number) => stock(item, variant) - units(cart, item, variant)
  const priceRange = (item: Product) => {
    const prices = item.variants.filter((_, index) => stock(item, index) > 0).map((v) => v.price)
    return prices.length ? { min: Math.min(...prices), max: Math.max(...prices) } : null
  }
  const normalize = (value: string) => value.toLowerCase().replace(/[\s-]/g, '')
  const keywords = query.toLowerCase().trim().split(/\s+/).filter(Boolean).map(normalize)
  const matches = (p: Product, index: number) => {
    const source = normalize(
      [
        p.name,
        shop === 'grid' ? '' : p.group,
        p.en,
        p.spec,
        p.variants[index].name,
        shop === 'grid' ? deviceTerms(p, index) : '',
        shop === 'shift' ? clothingTerms(p.id) : '',
        isWomens(shop) ? pieces[shop][p.id - 1].fabric : '',
        shop === 'friday' || shop === 'serie' ? pieces[shop][p.id - 1].colors[0] : '',
      ].join(' '),
    )
    return keywords.every(
      (word) =>
        source.includes(word) ||
        (normalize(p.description).includes(word) && !p.variants.some((v) => normalize(v.name).includes(word))),
    )
  }
  const results = items.filter((p) => (!group || group === p.group) && p.variants.some((_, i) => matches(p, i)))
  if (sort)
    results.sort((a, b) => {
      const first = priceRange(a)
      const second = priceRange(b)
      if (!first || !second) return Number(!!second) - Number(!!first)
      return (sort === 'low' ? 1 : -1) * (first.min - second.min)
    })

  function browse(category = '', search = '', home = false) {
    refreshBrowse((i) => i + 1)
    setGroup(category)
    setQuery(search)
    setPanel(null)
    requestAnimationFrame(() => {
      if (home) {
        window.scrollTo(0, 0)
        return
      }
      document.getElementById('shop-list')?.focus({ preventScroll: true })
      scrollTo('shop-list')
    })
  }
  function view(item: Product, variant?: number) {
    setSelectedVariant(variant)
    setSelected(item)
    setPanel('item')
  }
  function save(id: number) {
    setSaved((ids) => (ids.includes(id) ? ids.filter((i) => i !== id) : [...ids, id]))
  }
  function change(item: Product, variant: number, qty: number) {
    const next = setUnits(cart, orders, item, variant, qty)
    setLines(next)
    if (next.length === 0) {
      setApplied(false)
      setCheckout(initial)
      setDeclined(false)
    }
  }
  function addSet(items: Line[], pickup?: number) {
    const next = addLines(cart, orders, items)
    if (next === cart) return
    if (pickup !== undefined) setCheckout({ ...checkout, shipping: 'store', place: pickup })
    setLines(next)
    setPanel('bag')
  }
  function add(item: Product, variant: number, qty: number) {
    addSet([{ item, variant, qty }])
  }
  function buyNow(row: Line) {
    if (addLines(cart, orders, [row]) === cart) return
    setDirect(row)
    setPanel('checkout')
  }
  function submit() {
    if (panel !== 'review' || pending.current !== null || !lines.length) return
    setBusy(true)
    pending.current = window.setTimeout(() => {
      pending.current = null
      setBusy(false)
      if (checkout.method === 'decline') {
        setDeclined(true)
        setPanel('checkout')
        return
      }
      const id = shop.toUpperCase() + '-' + String(1001 + orders.length)
      setOrders([{ id, lines, checkout, cost, cancelled: false }, ...orders])
      setOrderId(id)
      setCheckout(initial)
      setApplied(false)
      if (!direct) setLines([])
      setPanel('receipt')
    }, 550)
  }
  function cancel() {
    setOrders(orders.map((o) => (o.id === orderId ? { ...o, cancelled: true } : o)))
    setPanel('receipt')
  }

  return {
    shop,
    items,
    groups,
    results,
    group,
    setGroup,
    query,
    setQuery,
    sort,
    setSort,
    browse,
    view,
    selected,
    selectedVariant,
    browseId,
    matches,
    panel,
    setPanel,
    saved,
    save,
    lines,
    count,
    stock,
    available,
    priceRange,
    change,
    add,
    addSet,
    buyNow,
    direct,
    applied,
    setApplied,
    checkout,
    setCheckout,
    cost,
    submit,
    busy,
    declined,
    setDeclined,
    order,
    orders,
    setOrderId,
    cancel,
  }
}

export type ShopState = ReturnType<typeof useShop>
export type ShopProps = { s: ShopState }
