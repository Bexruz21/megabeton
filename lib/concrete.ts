// Bir kub metr uchun naqd narx, so‘mda. Yetkazish alohida hisoblanadi.
export const prices = {
  M100: 380_000,
  M150: 395_000,
  M200: 430_000,
  M250: 460_000,
  M300: 500_000,
  M350: 540_000,
  M400: 560_000,
  M450: 580_000,
} as const
export type Grade = keyof typeof prices
export const grades = Object.keys(prices) as Grade[]
export const reserves = [0, 5, 10] as const
export type Mode = 'area' | 'sides' | 'volume'
export const maxVolume = 1_000_000
export function decimal(value: string, max: number, digits = 3) {
  const clean = value.trim().replace(',', '.')
  if (!/^\d+(?:\.\d+)?$/.test(clean) || (clean.split('.')[1]?.length || 0) > digits) return null
  const n = Number(clean)
  return Number.isFinite(n) && n > 0 && n <= max ? n : null
}

export function quote(data: { mode: Mode, area: string, length: string, width: string, depth: string, volume: string, grade: Grade, reserve: number }) {
  const { mode, grade, reserve } = data
  if (!grades.includes(grade) || !reserves.some(x => x === reserve)) return null
  const base = mode === 'area' ? decimal(data.area, 1_000_000)
    : (decimal(data.length, 10_000) ?? 0) * (decimal(data.width, 10_000) ?? 0)
  const depth = decimal(data.depth, 1000)
  const net = mode === 'volume' ? decimal(data.volume, maxVolume) : (base && depth ? base * depth / 100 : null)
  if (!net || net < 0.001 || net > maxVolume) return null
  // Round the volume up to one litre before multiplying by the unit price.
  const volume = Math.ceil(Number((net * (100 + reserve) * 10).toFixed(6))) / 1000
  if (volume > maxVolume) return null
  return { net, volume, price: prices[grade], total: Math.round(volume * prices[grade]) }
}

export function numberText(v: number, fraction = 3) {
  return new Intl.NumberFormat('ru-RU', { maximumFractionDigits: fraction }).format(v).replace(/[\s\u00a0\u202f]/g, ' ')
}
export const localDate = () => new Date(Date.now() + 5 * 3600_000).toISOString().slice(0, 10)
export function uzbekPhone(s: string) {
  const digits = s.replace(/\D/g, '')
  const local = digits.length > 9 && digits.startsWith('998') ? digits.slice(3) : digits
  return local.length === 9 && /^[1-9]/.test(local) ? '+998' + local : null
}
export function displayPhone(s: string) {
  const n = s.replace(/\D/g, '')
  const digits = (n.length > 9 && n.startsWith('998') ? n.slice(3) : n).slice(0, 9)
  return [digits.slice(0,2),digits.slice(2,5),digits.slice(5,7),digits.slice(7,9)].filter(Boolean).join(' ')
}