import { env } from 'cloudflare:workers'
import { decimal, grades, localDate, maxVolume, prices, uzbekPhone, type Grade } from '../../../lib/concrete'

const fail = (status: number) => Response.json({ok: false}, {status})
const clean = (value: unknown) => typeof value === 'string' ? value.trim().replace(/\s+/g, ' ') : ''

export async function POST(request: Request) {
  if (!request.headers.get('content-type')?.startsWith('application/json')) return fail(415)
  if (request.headers.get('sec-fetch-site') === 'cross-site') return fail(403)
  if (Number(request.headers.get('content-length')) > 4096) return fail(413)
  let body
  try {
    const raw = await request.text()
    if (raw.length > 4096) return fail(413)
    body = JSON.parse(raw)
  } catch { return fail(400) }
  if (!body || typeof body !== 'object' || body.website) return fail(400)
  const name = clean(body.name), phone = uzbekPhone(clean(body.phone))
  const address = clean(body.address), date = clean(body.date), grade = clean(body.grade) as Grade
  const volume = decimal(clean(body.volume), maxVolume)
  if (!phone || name.length < 2 || name.length > 70 || address.length > 180 ||
      (grade && !grades.includes(grade)) || (body.volume && !volume) ||
      (date && (!/^\d{4}-\d{2}-\d{2}$/.test(date) || date < localDate() ||
       !Number.isFinite(Date.parse(date)) || new Date(date).toISOString().slice(0,10) !== date))) return fail(400)
  // Keep historical quotes in the original, two-grade column. New cash
  // quotes use cash_grade and never add a delivery charge to estimate_uzs.
  const unit = grade ? prices[grade] : null
  const sum = unit && volume ? Math.round(unit * volume) : null
  const id = crypto.randomUUID()
  try {
    const result = await env.DB.prepare(`
      INSERT INTO orders (id, name, phone, address, delivery_date, cash_grade, volume_m3, unit_price_uzs, estimate_uzs, language)
      SELECT ?, ?, ?, ?, ?, ?, ?, ?, ?, ?
      WHERE NOT EXISTS (SELECT 1 FROM orders WHERE phone = ? AND created_at >= datetime('now','-30 seconds'))
    `).bind(id, name, phone, address || null, date || null, grade || null, volume, unit, sum, body.lang === 'ru' ? 'ru' : 'uz', phone).run()
    if (!result.success) return fail(503)
    if (!result.meta.changes) return fail(429)
    return Response.json({ok:true, id: id.split('-')[0].toUpperCase()}, { status: 201 })
  } catch { return fail(503) }
}