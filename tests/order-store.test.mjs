import assert from 'node:assert/strict'
import { once } from 'node:events'
import { createServer } from 'node:http'
import { test } from 'node:test'

test('Vercel arizalari yopiq saqlanadi va 30 soniya ichida takrorlanmaydi', async t => {
  // Exercise the Blob SDK against an in-memory server, including midnight UTC.
  const records = new Map()
  const server = createServer(async (request, response) => {
    const args = new URL(request.url, 'http://localhost').searchParams
    const send = (status, data) => response.writeHead(status, {
      'content-type': 'application/json',
    }).end(JSON.stringify(data))
    if (request.method === 'GET') {
      const record = records.get(args.get('url'))
      return record ? send(200, record.meta) : send(404, { error: { code: 'not_found' } })
    }
    const path = args.get('pathname')
    if (records.has(path)) return send(400, { error: { code: 'bad_request' } })
    let body = ''
    for await (const part of request) body += part
    const meta = { pathname: path, uploadedAt: new Date(Date.now()).toISOString() }
    records.set(path, { meta, order: JSON.parse(body), headers: request.headers })
    send(200, meta)
  })
  server.listen(0, '127.0.0.1')
  await once(server, 'listening')
  t.after(() => server.close())
  const local = 'http://127.0.0.1:' + server.address().port
  const env = { VERCEL_BLOB_API_URL: local, BLOB_READ_WRITE_TOKEN: 'vercel_blob_rw_test_local', VERCEL_BLOB_RETRIES: '0' }
  for (const [name, value] of Object.entries(env)) {
    const old = process.env[name]
    t.after(() => {
      if (old === undefined) delete process.env[name]
      else process.env[name] = old
    })
    process.env[name] = value
  }
  const { saveOrder } = await import('../lib/order-store.ts')
  let now = Date.parse('2026-12-11T23:59:55Z')
  t.mock.method(Date, 'now', () => now)
  const order = { id: 'test', phone: '+998900000000', cash_grade: 'M350', estimate_uzs: 5_670_000 }
  assert.equal(await saveOrder(order), true)
  const [record] = records.values()
  assert.equal(record.headers['x-vercel-blob-access'], 'private')
  assert.equal(record.headers['x-allow-overwrite'], '0')
  assert.ok(!record.meta.pathname.includes(order.phone.slice(1)))
  assert.equal(record.order.estimate_uzs, order.estimate_uzs)
  assert.equal(await saveOrder(order), false)
  now += 29_999
  assert.equal(await saveOrder(order), false)
  now += 1
  assert.equal(await saveOrder(order), true)
  assert.equal(records.size, 2)
})
