import assert from 'node:assert/strict'
import { test } from 'node:test'
import { estimate, parse, prices } from '../app/data.ts'

test('Plita hajmi, zaxira va M300 narxi', () => {
  const slab = ['10', '5', '25']
  assert.equal(estimate(slab, false, 0), 12.5)
  assert.equal(estimate(slab, false, 0) * prices.M300, 6_250_000)
  assert.equal(estimate(slab, false, 5), 13.125)
  assert.equal(parse('12,5'), 12.5)
})

test('Lentali poydevor burchaklari bir marta hisoblanadi', () => {
  assert.equal(estimate(['10', '8', '50', '40'], true, 0), 6.88)
  assert.equal(estimate(['10', '0.8', '50', '40'], true, 0), 0)
  assert.equal(estimate(['10', '8', '-20', '40'], true, 0), 0)
})
