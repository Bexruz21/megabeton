export type Order = {
  id: string
  name: string
  phone: string
  address: string | null
  delivery_date: string | null
  cash_grade: string
  volume_m3: number
  unit_price_uzs: number
  estimate_uzs: number
  language: 'uz' | 'ru'
}
