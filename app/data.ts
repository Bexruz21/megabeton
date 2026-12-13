export const prices: Record<string, number> = {
  M100: 380000,
  M150: 395000,
  M200: 430000,
  M250: 460000,
  M300: 500000,
  M350: 540000,
  M400: 560000,
  M450: 580000,
};
export const grades = Object.keys(prices);
export const numbers = ["+998 97 296 07 07", "+998 97 854 07 07"];
export const instagram = "https://www.instagram.com/megabeton_buxoro/";
export const money = (n: number) =>
  String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, "\u00a0");
export function parse(s: string) {
  const val = s.trim().replace(",", ".");
  return /^(?:\d{1,6}(?:\.\d{0,3})?|\.\d{1,3})$/.test(val) ? Number(val) : 0;
}
export function estimate(values: string[], strip: boolean, extra: number) {
  const [l, w, h, t] = values.map(parse);
  const b = t / 100;
  if (!l || !w || !h || (strip && (!t || Math.min(l, w) <= 2 * b))) return 0;
  const area = strip ? 2 * b * (l + w - 2 * b) : l * w;
  const m3 =
    Math.ceil(((area * h * (100 + extra)) / 10000) * 1000 - 1e-8) / 1000;
  return m3 > 0 && m3 <= 999999 ? m3 : 0;
}
export const today = () =>
  new Date(Date.now() + 5 * 3600000).toISOString().slice(0, 10);
