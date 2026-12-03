import type { Product } from '~/types/catalog'
import type { Order } from '~/types/order'
import { priceToCents } from './money.ts'

export type OrderDayGroup = {
  key: string
  label: string
  orders: Order[]
}

export type ReorderPlan = {
  lines: { product: Product, quantity: number }[]
  missing: string[]
}

export const maximumReorderQuantity = 50

export function splitCustomerOrders(orders: Order[]) {
  return {
    active: orders.filter((order) => order.status !== 'delivered'),
    history: orders.filter((order) => order.status === 'delivered'),
  }
}

function dayKey(date: Date, timeZone?: string) {
  // en-CA formats dates as YYYY-MM-DD, which sorts and compares as plain text.
  return new Intl.DateTimeFormat('en-CA', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' }).format(date)
}

function capitalize(text: string) {
  return text.charAt(0).toUpperCase() + text.slice(1)
}

export function orderDayLabel(date: Date, now: Date, timeZone?: string) {
  const key = dayKey(date, timeZone)

  if (key === dayKey(now, timeZone)) {
    return 'Hoy'
  }

  if (key === dayKey(new Date(now.getTime() - 24 * 60 * 60 * 1000), timeZone)) {
    return 'Ayer'
  }

  const sameYear = key.slice(0, 4) === dayKey(now, timeZone).slice(0, 4)
  const formatter = new Intl.DateTimeFormat('es-MX', {
    timeZone,
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: sameYear ? undefined : 'numeric',
  })

  return capitalize(formatter.format(date))
}

export function formatOrderTime(createdAt: string, timeZone?: string) {
  const date = new Date(createdAt)

  if (Number.isNaN(date.getTime())) {
    return ''
  }

  return new Intl.DateTimeFormat('es-MX', { timeZone, hour: 'numeric', minute: '2-digit' }).format(date)
}

export function summarizeOrders(orders: Order[]) {
  return {
    count: orders.length,
    totalCents: orders.reduce((sum, order) => sum + priceToCents(order.total), 0),
  }
}

// Keeps the incoming order (newest first) and starts a new group whenever the day changes.
export function groupOrdersByDay(orders: Order[], now: Date, timeZone?: string): OrderDayGroup[] {
  const groups: OrderDayGroup[] = []

  for (const order of orders) {
    const created = new Date(order.createdAt)
    const key = dayKey(created, timeZone)
    const last = groups.at(-1)

    if (last?.key === key) {
      last.orders.push(order)
    } else {
      groups.push({ key, label: orderDayLabel(created, now, timeZone), orders: [order] })
    }
  }

  return groups
}

// Matches a past order against today's menu. Prices come from the menu, and the API recalculates them anyway.
export function buildReorderPlan(order: Order, products: Product[]): ReorderPlan {
  const byId = new Map(products.map((product) => [product.id, product]))
  const plan: ReorderPlan = { lines: [], missing: [] }

  for (const item of order.items) {
    const product = byId.get(item.productId)

    if (product) {
      plan.lines.push({ product, quantity: Math.min(item.quantity, maximumReorderQuantity) })
    } else {
      plan.missing.push(item.name)
    }
  }

  return plan
}
