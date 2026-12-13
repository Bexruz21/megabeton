import { saveOrder } from "#order-store";
import { prices, today } from "../../data";
import { z } from "zod";

const schema = z.object({
  id: z.string().uuid(),
  name: z.string().trim().min(2).max(70),
  phone: z.string().regex(/^\+998[1-9]\d{8}$/),
  grade: z.string().refine((v) => Object.hasOwn(prices, v)),
  m3: z.number().finite().min(0.001).max(999999),
  address: z.string().trim().max(160),
  date: z.union([
    z.literal(""),
    z
      .string()
      .date()
      .refine((d) => d >= today()),
  ]),
  lang: z.enum(["ru", "uz"]),
  website: z.literal(""),
});
export async function POST(req: Request) {
  const fail = (status: number) => Response.json({ ok: false }, { status });
  if (!req.headers.get("content-type")?.startsWith("application/json"))
    return fail(415);
  if (req.headers.get("sec-fetch-site") === "cross-site") return fail(403);
  if (Number(req.headers.get("content-length")) > 4096) return fail(413);
  const input = await req.text().catch(() => "");
  if (input.length > 4096) return fail(413);
  let body: unknown;
  try {
    body = JSON.parse(input);
  } catch {
    return fail(400);
  }
  const data = schema.safeParse(body);
  if (!data.success) return fail(400);
  const { id, name, phone, grade, m3, address, date, lang } = data.data;
  try {
    const saved = await saveOrder({
      id,
      name,
      phone,
      address: address || null,
      delivery_date: date || null,
      cash_grade: grade,
      volume_m3: m3,
      unit_price_uzs: prices[grade],
      estimate_uzs: Math.round(prices[grade] * m3),
      language: lang,
    });
    return saved
      ? Response.json({ ok: true, id }, { status: 201 })
      : fail(429);
  } catch {
    return fail(503);
  }
}
