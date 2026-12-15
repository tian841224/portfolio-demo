import { useEffect, useRef, useState } from 'react'
import type { Shop } from './catalog.tsx'
import { products, type Product } from './products.ts'
import { initial, remaining, setUnits, totals, units, type Line, type Order } from './commerce.ts'
import { scrollTo } from '../shared.tsx'

type Panel = 'item' | 'saved' | 'bag' | 'checkout' | 'review' | 'receipt' | 'orders' | 'cancel' | 'reset' | 'search'

export function useShop(shop: Shop) {
  const items = products[shop]
  const [panel, setPanel] = useState<Panel | null>(null)
  const [group, setGroup] = useState('')
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState('')
  const [selected, setSelected] = useState(items[0])
  const [selectedVariant, setSelectedVariant] = useState<number>()
  const [caseColor, setCaseColor] = useState(items[0])
  const [saved, setSaved] = useState<number[]>([])
  const [lines, setLines] = useState<Line[]>([])
  const [applied, setApplied] = useState(false)
  const [checkout, setCheckout] = useState(initial)
  const [orders, setOrders] = useState<Order[]>([])
  const [orderId, setOrderId] = useState('')
  const [declined, setDeclined] = useState(false)
  const [busy, setBusy] = useState(false)
  const pending = useRef<number | null>(null)

  useEffect(() => {
    document.documentElement.scrollTop = 0
    return () => { if (pending.current !== null) window.clearTimeout(pending.current) }
  }, [])

  const groups = [...new Set(items.map(p => p.group))]
  const count = lines.reduce((n, line) => n + line.qty, 0)
  const cost = totals(lines, applied, checkout.shipping)
  const order = orders.find(o => o.id === orderId)
  const stock = (item: Product, variant: number) => remaining(orders, item, variant)
  const available = (item: Product, variant: number) => stock(item, variant) - units(lines, item, variant)
  const priceRange = (item: Product) => {
    const prices = item.variants.filter((_, index) => stock(item, index) > 0).map(v => v.price)
    return prices.length ? { min: Math.min(...prices), max: Math.max(...prices) } : null
  }
  const keywords = query.toLowerCase().trim().split(/\s+/)
  const results = items.filter(p => (!group || group === p.group) && keywords.every(word =>
    [p.name, p.group, p.en, ...p.variants.map(v => v.name)].join(' ').toLowerCase().includes(word)))
  if (sort) results.sort((a, b) => {
    const first = priceRange(a)
    const second = priceRange(b)
    if (!first || !second) return Number(!!second) - Number(!!first)
    return (sort === 'low' ? 1 : -1) * (first.min - second.min)
  })

  function browse(category = '', search = '') {
    setGroup(category)
    setQuery(search)
    setPanel(null)
    requestAnimationFrame(() => {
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
    setSaved(ids => ids.includes(id) ? ids.filter(i => i !== id) : [...ids, id])
  }
  function change(item: Product, variant: number, qty: number) {
    const next = setUnits(lines, orders, item, variant, qty)
    setLines(next)
    if (next.length === 0) {
      setApplied(false)
      setCheckout(initial)
      setDeclined(false)
    }
  }
  function add(item: Product, variant: number, qty: number) {
    if (qty < 1 || qty > available(item, variant)) return
    change(item, variant, qty + units(lines, item, variant))
    setPanel('bag')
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
      setLines([])
      setPanel('receipt')
    }, 550)
  }
  function cancel() {
    setOrders(orders.map(o => o.id === orderId ? { ...o, cancelled: true } : o))
    setPanel('receipt')
  }

  return {
    shop, items, groups, results, group, setGroup, query, setQuery, sort, setSort, browse, view, selected, selectedVariant, caseColor, setCaseColor,
    panel, setPanel, saved, save, lines, count, stock, available, priceRange, change, add, applied, setApplied,
    checkout, setCheckout, cost, submit, busy, declined, setDeclined, order, orders, setOrderId, cancel,
  }
}

export type ShopState = ReturnType<typeof useShop>
export type ShopProps = { s: ShopState }
