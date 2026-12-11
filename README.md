# MegaBeton Buxoro

Buxoro shahri uchun tayyor beton landing sahifasi. O‘zbekcha va ruscha interfeys, kalkulyator va buyurtma formasi.

## Narxlar

`lib/concrete.ts` boshidagi `prices` obyektida M100 dan M450 gacha sakkizta markaning naqd narxlarini alohida tahrirlang. Barcha qiymatlar 1 m³ uchun so‘mda. Beton summasiga yetkazib berish haqi kirmaydi. Yangilagach, saytni qayta yig‘ib nashr qiling. Oldingi so‘rovlarda o‘sha paytdagi narx saqlanadi.

## Hisoblash

Tekis qatlam uchun maydon (m²) × qalinlik (sm) / 100. Maydon uzunlik × en orqali ham topiladi. O‘lchamlar aniq bo‘lsa geometrik hajm aniq hisoblanadi. Notekislik yoki to‘kilish sababli amaldagi sarf farq qilishi mumkin. Ixtiyoriy 0, 5 yoki 10 foiz zaxira qo‘shilgach, summa hisoblanishidan oldin hajm yuqoriga 0,001 m³ gacha yaxlitlanadi.

## Vercel

`master` tarmog‘i Vercel’da `vercel.json` orqali `npm run build:vercel` buyrug‘i bilan yig‘iladi. Bu Next.js uchun `.next` katalogini yaratadi. Lokal sinov uchun `npm ci`, `npm run build:vercel` va `npm run start:vercel` buyruqlarini ketma-ket bajaring.

Vercel’dagi arizalarni loyiha panelining **Storage → megabeton-orders → orders** papkasidan ko‘rish mumkin. Yopiq Blob omborida har bir ariza alohida JSON faylida saqlanadi. Sana va vaqt UTC bo‘yicha. Ariza raqami fayldagi `id` maydonining dastlabki 8 belgisiga mos keladi.

Forma uchun loyihaga **Private** turidagi Vercel Blob omborini ulang. Server `BLOB_READ_WRITE_TOKEN` o‘zgaruvchisidan foydalanadi. Uni Git’ga yoki brauzer kodiga qo‘shmang. Ombor ishlamasa, sayt so‘rov qabul qilinganini tasdiqlamaydi. Vercel va Sites arizalari alohida saqlanadi.

## Sites so‘rovlari

Sites ma’lumotlar bazasidagi `orders` jadvalini egasi ko‘ra oladi. Chat orqali ham “MegaBeton saytidagi yangi buyurtmalarni ko‘rsat” deb so‘rash mumkin. Vaqt bazada UTC bo‘yicha. Ochiq ro‘yxat API yo‘q. Telefon yoki messenjerga avtomatik xabar yuborilmaydi. Yangi so‘rovda narx serverda qayta hisoblanadi. Naqd narxdagi marka `cash_grade` ustunida saqlanadi. Avvalgi buyurtmalarning `grade` ustuni o‘zgarishsiz qoladi. Umumiy hisobotda `COALESCE(cash_grade, grade)` ishlating.

## Sites versiyasini lokal ishga tushirish

Node.js 22.13 yoki yangiroq versiya. Loyiha katalogidan quyidagilarni bajaring.

```sh
npm run install:ci
npm run build
node --import ./scripts/sites-env.mjs ./node_modules/wrangler/bin/wrangler.js d1 execute DB --local --config dist/server/wrangler.json --persist-to .wrangler/state --file drizzle/0000_orders.sql
node --import ./scripts/sites-env.mjs ./node_modules/wrangler/bin/wrangler.js d1 execute DB --local --config dist/server/wrangler.json --persist-to .wrangler/state --file drizzle/0001_cash_grades.sql
npm run dev
```

Har bir SQL migratsiyasi tartib bilan bir marta bajariladi. Lokal va Sites bazalari mustaqil.

Kalkulyator va ariza saqlash sinovlari uchun Node.js 24 yoki yangiroq versiyada `node --test tests/*.test.mjs` buyrug‘ini ishlating. Sinovlar haqiqiy omborga ariza yozmaydi.

## Manbalar

- https://www.instagram.com/megabeton_buxoro/ — brend uslubi, tajriba, videolar va muqovalar
- https://www.instagram.com/megabeton_buxoro/reel/DgzO3ZiNkCj/ — Buxoro shahri bo‘ylab yetkazib berish, telefonlar
- https://2gis.uz/bukhara/firm/70000001082976939 — xarita, ish vaqti
- Mikser, beton quyish jarayoni va beton namunalari ImageGen orqali tayyorlangan illyustratsiyalar. Logotip Instagram namunasi asosida vektorda qayta chizilgan.
- Anton, Oswald va Manrope shriftlarining litsenziyalari public/fonts ichida.
