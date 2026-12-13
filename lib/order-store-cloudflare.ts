import { env } from 'cloudflare:workers'
import type { Order } from './order'

export async function saveOrder(order: Order) {
  const result = await env.DB.prepare(`
    INSERT INTO orders (id, customer, phone, address, requested_date, grade, cubic_meters, cash_uzs, language)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT(id) DO NOTHING
  `).bind(
    order.id, order.name, order.phone, order.address, order.delivery_date, order.cash_grade,
    order.volume_m3, order.estimate_uzs, order.language,
  ).run()
  if (!result.success) throw new Error('Order insert failed')
  return true
}
