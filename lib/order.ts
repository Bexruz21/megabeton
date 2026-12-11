import type { Grade } from './concrete'

export type Order = {
  id: string
  name: string
  phone: string
  address: string | null
  delivery_date: string | null
  cash_grade: Grade | null
  volume_m3: number | null
  unit_price_uzs: number | null
  estimate_uzs: number | null
  language: 'uz' | 'ru'
}
