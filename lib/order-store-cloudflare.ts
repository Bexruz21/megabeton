import { env } from 'cloudflare:workers'
import type { Order } from './order'

export async function saveOrder(order: Order) {
  const result = await env.DB.prepare(`
    INSERT INTO orders (id, name, phone, address, delivery_date, cash_grade, volume_m3, unit_price_uzs, estimate_uzs, language)
    SELECT ?, ?, ?, ?, ?, ?, ?, ?, ?, ?
    WHERE NOT EXISTS (SELECT 1 FROM orders WHERE phone = ? AND created_at >= datetime('now','-30 seconds'))
  `).bind(
    order.id, order.name, order.phone, order.address, order.delivery_date, order.cash_grade,
    order.volume_m3, order.unit_price_uzs, order.estimate_uzs, order.language, order.phone,
  ).run()
  if (!result.success) throw new Error('Order insert failed')
  return result.meta.changes > 0
}
