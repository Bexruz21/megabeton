import { createHmac } from 'node:crypto'
import { BlobNotFoundError, head, put } from '@vercel/blob'
import type { Order } from './order'

const windowMs = 30_000

// A phone number must never appear in a storage URL. Concurrent submissions
// in the same window share a path and cannot overwrite the first order.
function orderPath(phone: string, start: number, key: string) {
  const time = new Date(start).toISOString()
  const hash = createHmac('sha256', key).update(`${time}:${phone}`).digest('hex')
  return `orders/${time.slice(0, 10)}/${time.slice(11, 19).replaceAll(':', '-')}-${hash}.json`
}

async function uploadedAt(path: string) {
  try {
    return (await head(path)).uploadedAt.getTime()
  } catch (error) {
    if (error instanceof BlobNotFoundError) return null
    throw error
  }
}

export async function saveOrder(order: Order) {
  const key = process.env.BLOB_READ_WRITE_TOKEN
  if (!key) throw new Error('Private order storage is not configured')
  const now = Date.now()
  const start = now - now % windowMs
  const previous = await uploadedAt(orderPath(order.phone, start - windowMs, key))
  if (previous !== null && now - previous < windowMs) return false

  const path = orderPath(order.phone, start, key)
  try {
    await put(path, JSON.stringify({ ...order, created_at: new Date(now).toISOString() }), {
      access: 'private', contentType: 'application/json', addRandomSuffix: false, allowOverwrite: false,
    })
    return true
  } catch (error) {
    if (await uploadedAt(path) !== null) return false
    throw error
  }
}
