import assert from 'node:assert/strict'
import { test } from 'node:test'
import type { Product } from '../app/types/catalog.ts'
import type { Order } from '../app/types/order.ts'
import {
  buildReorderPlan,
  formatOrderTime,
  groupOrdersByDay,
  maximumReorderQuantity,
  orderDayLabel,
  splitCustomerOrders,
  summarizeOrders,
} from '../app/utils/orderHistory.ts'

const timeZone = 'America/Mexico_City'
const now = new Date('2026-11-30T20:00:00-06:00')

function makeOrder(overrides: Partial<Order> = {}): Order {
  return {
    id: 1,
    status: 'delivered',
    version: 4,
    createdAt: '2026-11-30T09:00:00-06:00',
    total: '42.50',
    items: [{ productId: 1, name: 'Café americano', quantity: 1, unitPrice: '42.50' }],
    ...overrides,
  }
}

const americano: Product = { id: 1, name: 'Café americano', price: '44.00', category: 'drinks' }
const croissant: Product = { id: 2, name: 'Croissant', price: '35.00', category: 'food' }

test('splitCustomerOrders separates orders in progress from delivered ones', () => {
  const orders = [
    makeOrder({ id: 4, status: 'pending' }),
    makeOrder({ id: 3, status: 'delivered' }),
    makeOrder({ id: 2, status: 'ready' }),
    makeOrder({ id: 1, status: 'delivered' }),
  ]
  const { active, history } = splitCustomerOrders(orders)

  assert.deepEqual(active.map((order) => order.id), [4, 2])
  assert.deepEqual(history.map((order) => order.id), [3, 1])
})

test('orderDayLabel says today, yesterday, or the full date without the time', () => {
  assert.equal(orderDayLabel(new Date('2026-11-30T07:15:00-06:00'), now, timeZone), 'Hoy')
  assert.equal(orderDayLabel(new Date('2026-11-29T23:50:00-06:00'), now, timeZone), 'Ayer')

  const lastWeek = orderDayLabel(new Date('2026-11-27T10:00:00-06:00'), now, timeZone)
  assert.match(lastWeek, /^Viernes,? 27 de noviembre$/)

  const lastYear = orderDayLabel(new Date('2025-12-24T10:00:00-06:00'), now, timeZone)
  assert.match(lastYear, /24 de diciembre de 2025$/)
})

test('groupOrdersByDay keeps newest first and uses the local day, not UTC', () => {
  const orders = [
    makeOrder({ id: 5, createdAt: '2026-11-30T09:00:00-06:00' }),
    // 23:30 in Mexico City is already the next day in UTC; it still belongs to the 29th.
    makeOrder({ id: 4, createdAt: '2026-11-29T23:30:00-06:00' }),
    makeOrder({ id: 3, createdAt: '2026-11-29T08:00:00-06:00' }),
    makeOrder({ id: 2, createdAt: '2026-11-27T10:00:00-06:00' }),
  ]
  const groups = groupOrdersByDay(orders, now, timeZone)

  assert.equal(groups[0]?.label, 'Hoy')
  assert.equal(groups[1]?.label, 'Ayer')
  assert.match(groups[2]?.label ?? '', /27 de noviembre$/)
  assert.deepEqual(groups.map((group) => group.orders.map((order) => order.id)), [[5], [4, 3], [2]])
  assert.deepEqual(groupOrdersByDay([], now, timeZone), [])
})

test('buildReorderPlan uses today\'s menu and reports products that are gone', () => {
  const order = makeOrder({
    items: [
      { productId: 1, name: 'Café americano', quantity: 2, unitPrice: '42.50' },
      { productId: 9, name: 'Pan de muerto', quantity: 1, unitPrice: '30.00' },
    ],
  })
  const plan = buildReorderPlan(order, [americano, croissant])

  assert.deepEqual(plan.lines, [{ product: americano, quantity: 2 }])
  assert.deepEqual(plan.missing, ['Pan de muerto'])
  assert.deepEqual(buildReorderPlan(order, []).lines, [])

  const bigOrder = makeOrder({ items: [{ productId: 2, name: 'Croissant', quantity: 80, unitPrice: '35.00' }] })
  assert.equal(buildReorderPlan(bigOrder, [croissant]).lines[0]?.quantity, maximumReorderQuantity)
})

test('history tickets show the time each order was placed', () => {
  assert.equal(formatOrderTime('2026-12-03T15:05:00Z', 'America/Mexico_City').replace(/\s/g, ' '), '9:05 a.m.')
  assert.equal(formatOrderTime('2026-12-03T22:40:00Z', 'America/Mexico_City').replace(/\s/g, ' '), '4:40 p.m.')
  assert.equal(formatOrderTime('not a date'), '')
})

test('summarizeOrders counts orders and adds their totals in cents', () => {
  const summary = summarizeOrders([
    makeOrder({ id: 1, total: '42.50' }),
    makeOrder({ id: 2, total: '0.10' }),
    makeOrder({ id: 3, total: '65' }),
  ])

  assert.deepEqual(summary, { count: 3, totalCents: 10760 })
  assert.deepEqual(summarizeOrders([]), { count: 0, totalCents: 0 })
})
