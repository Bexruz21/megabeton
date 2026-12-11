import {test} from 'node:test'
import assert from 'node:assert/strict'
import {quote, decimal, prices, uzbekPhone, displayPhone, localDate} from '../lib/concrete.ts'

const base={grade:'M300',mode:'area',area:'100',length:'10',width:'10',depth:'10',volume:'10',reserve:0}
test('100 m² × 10 sm, 80 m² × 12,5 sm va 5% zaxira',()=>{
  assert.equal(quote(base).volume,10)
  const r=quote({...base,grade:'M350',area:'80',depth:'12,5',reserve:5})
  assert.deepEqual(r,{volume:10.5,price:prices.M350,total:Math.round(10.5*prices.M350),net:10})
})
test('Uzunlik va en, uchta kasr xonasi, oldindan hisoblangan hajm',()=>{
  assert.equal(quote({...base,mode:'sides',length:'4.25',width:'5',depth:'20'}).volume,4.25)
  assert.equal(quote({...base,mode:'volume',volume:'2,125',reserve:10}).volume,2.338)
  assert.equal(quote({...base,mode:'area',area:'23.33',depth:'10'}).volume,2.333)
})
test('Noto‘g‘ri yoki bo‘sh qiymatlarda natija yo‘q',()=>{
  for(const v of ['0','-10','NaN','1.1.0','1e3','','.','0.0004','0x27','10000001']) assert.equal(quote({...base,area:v}),null)
  assert.equal(quote({...base,grade:'M500'}),null)
  assert.equal(quote({...base,reserve:3}),null)
  assert.equal(decimal('0,101',100),.101)
})
test('Mahalliy va xalqaro telefon formati',()=>{
  assert.equal(uzbekPhone(displayPhone('+998 90 000 00 00')),'+998900000000')
  assert.equal(uzbekPhone('90 000 00 00'),'+998900000000')
  assert.equal(uzbekPhone('123'),null)
  assert.match(localDate(),/^\d{4}-\d{2}-\d{2}$/)
})
test('Barcha 8 marka uchun naqd tarif, yetkazishsiz',()=>{
  const rates = {M100:380000, M150:395000, M200:430000, M250:460000, M300:500000, M350:540000, M400:560000, M450:580000}
  assert.deepEqual(prices,rates)
  for (const [grade,price] of Object.entries(rates)){
    assert.equal(quote({...base,grade,mode:'volume',volume:'1'}).total,price)
    assert.equal(quote({...base,grade,mode:'sides',length:'8',width:'10',depth:'12,5',reserve:5}).total,Math.round(price*10.5))
  }
})