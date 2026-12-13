"use client";
import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import {
  AnimatePresence,
  MotionConfig,
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import {
  Calculator,
  Phone,
  Play,
  MapPin,
  ChevronDown,
  ShieldCheck,
  Factory,
  Truck,
  Plus,
  Box,
  Banknote,
  Rotate3d,
  ClipboardList,
  RotateCcw,
  CircleCheck,
} from "lucide-react";
import {
  prices,
  grades,
  numbers,
  instagram,
  estimate,
  money,
  parse,
  today,
} from "./data";
import Foundation from "./foundation";
import { Navbar, About, Footer, ReelDialog, Insta, type Clip } from "./brand";

type T = (uz: string, ru: string) => string;
const curve = [0.16, 0.9, 0.2, 1] as const;
function Reveal({ children, cls = "" }: { children: ReactNode; cls?: string }) {
  return (
    <motion.div
      className={cls}
      initial={{ y: 30 }}
      whileInView={{ y: 0 }}
      viewport={{ once: true, margin: "0px 0px 70px" }}
      transition={{ duration: 0.65, ease: curve }}
    >
      {children}
    </motion.div>
  );
}
const phoneLink = (n: string) => "tel:" + n.replaceAll(" ", "");
function Hero({ t, play }: { t: T; play: () => void }) {
  const hero = useRef<HTMLElement>(null);
  const mx = useMotionValue(0),
    my = useMotionValue(0);
  const spring = { stiffness: 90, damping: 22 };
  const x = useSpring(mx, spring),
    y = useSpring(my, spring);
  const { scrollYProgress } = useScroll({
    target: hero,
    offset: ["start start", "end start"],
  });
  const depth = useTransform(scrollYProgress, [0, 1], ["0%", "15%"]);
  const roll = useTransform(scrollYProgress, [0, 1], ["0%", "-4%"]);
  const reduced = useReducedMotion();
  return (
    <section
      ref={hero}
      className="hero"
      onPointerMove={(e) => {
        if (e.pointerType !== "mouse" || reduced) return;
        const r = e.currentTarget.getBoundingClientRect();
        mx.set((e.clientX / r.width - 0.5) * 22);
        my.set(((e.clientY - r.top) / r.height - 0.5) * 10);
      }}
      onPointerLeave={() => {
        mx.set(0);
        my.set(0);
      }}
    >
      <motion.div className="sky" style={{ y: reduced ? 0 : depth }}>
        <img src="/plant.webp" alt="" fetchPriority="high" />
      </motion.div>
      <div className="heroFade" />
      <div className="wrap heroInner">
        <div className="heroText">
          <motion.div
            initial={{ y: -15 }}
            animate={{ y: 0 }}
            transition={{ ease: curve, duration: 0.75 }}
            className="location"
          >
            <MapPin size={18} strokeWidth={2.5} />
            {t("Buxoro, O‘zbekiston", "Бухара, Узбекистан")}
          </motion.div>
          <h1 key={t("uz", "ru")}>
            <span>
              <motion.b
                initial={{ y: "100%" }}
                animate={{ y: 0 }}
                transition={{ ease: curve, duration: 0.82 }}
              >
                {t("Zavoddan", "Готовый бетон")}
              </motion.b>
            </span>
            <span>
              <motion.b
                initial={{ y: "100%" }}
                animate={{ y: 0 }}
                transition={{ ease: curve, duration: 0.85, delay: 0.07 }}
              >
                {t("tayyor beton", "с завода")}
              </motion.b>
            </span>
          </h1>
          <p>
            {t("M100–M450. 1 m³ beton ", "M100–M450. Цена за 1 м³ ")}
            <b>{t("380 000 so‘mdan.", "от 380 000 сум.")}</b>
            <br />
            {t(
              "Buxoro bo‘ylab mikserda yetkazib beramiz.",
              "Доставляем миксером по Бухаре.",
            )}
          </p>
          <motion.div
            initial={{ y: 20 }}
            animate={{ y: 0 }}
            transition={{ duration: 0.85, ease: curve }}
            className="heroActions"
          >
            <a className="btn big" href="#calculator">
              <Calculator size={21} />
              {t("Betonni hisoblash", "Рассчитать объём")}
            </a>
            <button className="playBtn" onClick={play}>
              <span>
                <Play size={17} fill="currentColor" />
              </span>
              {t("Videoni ko‘rish", "Смотреть видео")}
            </button>
          </motion.div>
        </div>
        <motion.div className="scene" style={{ x: reduced ? 0 : roll }}>
          <motion.div
            className="rig"
            initial={{ x: "19%", scale: 0.94 }}
            animate={{ x: 0, scale: 1 }}
            transition={{ duration: 1.28, ease: curve }}
          >
            <motion.div className="mixer" style={{ x, y }}>
              <img
                src="/mixer.webp"
                fetchPriority="high"
                width="1536"
                height="1024"
                alt={t("Mega Beton mikseri", "Автобетоносмеситель Mega Beton")}
                draggable={false}
              />
              <i className="headlight" />
            </motion.div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}

function PriceList({ t, choose }: { t: T; choose: (g: string) => void }) {
  return (
    <section className="prices wrap section" id="prices">
      <Reveal cls="heading">
        <div>
          <div className="eyebrow">{t("Markalar", "Марки бетона")}</div>
          <h2>{t("Beton narxlari", "Цены на бетон")}</h2>
        </div>
        <p className="fine">
          <Banknote size={25} />
          {t(
            "1 m³ uchun naqd narx. Yetkazib berish alohida hisoblanadi.",
            "Цены за 1 м³ при оплате наличными. Доставка оплачивается отдельно.",
          )}
        </p>
      </Reveal>
      <div className="catalog">
        {grades.map((g, i) => (
          <motion.a
            href="#calculator"
            key={g}
            className="grade"
            aria-label={
              g +
              " · " +
              money(prices[g]) +
              " · " +
              t("Hisoblash", "Рассчитать")
            }
            onClick={() => choose(g)}
            initial={{ y: 24 }}
            whileInView={{ y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: (i % 4) * 0.06, duration: 0.6, ease: curve }}
          >
            <div className="sample">
              <img
                alt=""
                width="357"
                height="357"
                src="/cube.webp"
                loading="lazy"
              />
              <em>{g}</em>
            </div>
            <div>
              <h3>{g}</h3>
              <span>
                {money(prices[g])} <small>{t("so‘m", "сум")}</small>
              </span>
            </div>
            <div className="pick">
              <Calculator size={17} />
            </div>
          </motion.a>
        ))}
      </div>
    </section>
  );
}
function GradeSelect({
  grade,
  choose,
  t,
}: {
  grade: string;
  choose: (g: string) => void;
  t: T;
}) {
  return (
    <label>
      {t("Beton markasi", "Марка бетона")}
      <span className="field">
        <select value={grade} onChange={(e) => choose(e.target.value)}>
          {grades.map((g) => (
            <option key={g} value={g}>
              {g} · {money(prices[g])} {t("so‘m/m³", "сум/м³")}
            </option>
          ))}
        </select>
        <ChevronDown className="end" size={18} />
      </span>
    </label>
  );
}

function Calc({
  t,
  grade,
  choose,
  order,
}: {
  t: T;
  grade: string;
  choose: (g: string) => void;
  order: (m: string) => void;
}) {
  const [strip, setStrip] = useState(false);
  const [extra, add] = useState(0);
  const [dims, setDims] = useState(["10", "8", "20", "40"]);
  const [reset, key] = useState(0);
  const amount = estimate(dims, strip, extra);
  const cost = money(prices[grade] * amount);
  const labels = [
    t("Uzunligi", "Длина"),
    t("Eni", "Ширина"),
    strip ? t("Balandligi", "Высота ленты") : t("Qalinligi", "Толщина"),
    t("Lenta eni", "Ширина ленты"),
  ];
  const decimal = (n: number) => String(n).replace(".", ",");
  const cm = t("sm", "см"),
    metre = t("m", "м");
  return (
    <section className="calc section" id="calculator">
      <div className="wrap">
        <Reveal cls="heading">
          <div>
            <div className="eyebrow">
              {t("3D kalkulyator", "3D-калькулятор")}
            </div>
            <h2>{t("Qancha beton kerak?", "Сколько нужно бетона?")}</h2>
          </div>
        </Reveal>
        <div className="panel">
          <div className="settings">
            <div className="tabs">
              {[
                t("Plita", "Плита"),
                t("Lentali poydevor", "Ленточный фундамент"),
              ].map((v, i) => (
                <button
                  key={i}
                  aria-pressed={strip === !!i}
                  onClick={() => setStrip(!!i)}
                >
                  {v}
                </button>
              ))}
            </div>
            <div className="dimensions">
              {labels.slice(0, strip ? 4 : 3).map((label, i) => (
                <label key={i}>
                  {label}
                  <span className="field">
                    <input
                      inputMode="decimal"
                      maxLength={9}
                      value={dims[i]}
                      onChange={(e) => {
                        const val = e.target.value;
                        setDims((old) =>
                          old.map((s, j) => (i === j ? val : s)),
                        );
                      }}
                      aria-invalid={!parse(dims[i])}
                    />
                    <span className="end">{i < 2 ? metre : cm}</span>
                  </span>
                </label>
              ))}
            </div>
            <GradeSelect grade={grade} choose={choose} t={t} />
            <div className="extra">
              <span>{t("Zaxira", "Запас")}</span>
              {[0, 5, 10].map((n) => (
                <button
                  key={n}
                  aria-pressed={extra === n}
                  onClick={() => add(n)}
                >
                  {n ? "+" + n + "%" : "0%"}
                </button>
              ))}
            </div>
            <p className={amount ? "hint" : "hint error"}>
              {!amount
                ? t(
                    "Musbat o‘lchamlarni kiriting. Lenta eni har bir tomonning yarmidan kichik bo‘lsin.",
                    "Проверьте размеры. Они должны быть больше нуля, а ширина ленты — меньше половины каждой стороны.",
                  )
                : strip
                  ? t(
                      "Tashqi o‘lchamlarni kiriting. Hisob faqat tashqi perimetr uchun, ichki lentalarsiz.",
                      "Укажите наружные размеры. Расчёт по внешнему периметру, без внутренних лент.",
                    )
                  : t(
                      "Plita hajmi uzunlik, en va qalinlikni ko‘paytirib hisoblanadi.",
                      "Объём плиты равен произведению длины, ширины и толщины в метрах.",
                    )}
            </p>
          </div>
          <div className="visual">
            <div className="vhead">
              <span>
                <Rotate3d size={20} />
                {t("Modelni aylantiring", "Вращайте модель")}
              </span>
              <button
                aria-label={t("Ko‘rinishni tiklash", "Сбросить вид")}
                onClick={() => key(reset + 1)}
              >
                <RotateCcw size={18} />
              </button>
            </div>
            <Foundation
              dims={dims.map(parse)}
              strip={strip}
              reset={reset}
              valid={!!amount}
              cm={cm}
              m={metre}
            />
            <div className="vfoot">
              <span>{grade}</span>
              <span>
                {amount
                  ? decimal(parse(dims[0])) +
                    " × " +
                    decimal(parse(dims[1])) +
                    " " +
                    metre +
                    "  ·  " +
                    decimal(parse(dims[2])) +
                    (strip ? " × " + decimal(parse(dims[3])) : "") +
                    " " +
                    cm
                  : "—"}
              </span>
            </div>
          </div>
        </div>
        <div className="total">
          <div aria-live="polite">
            <span>{t("Beton hajmi", "Объём бетона")}</span>
            <strong>
              {amount ? decimal(amount) : "—"} <small>{metre}³</small>
            </strong>
          </div>
          <div aria-live="polite">
            <span>
              {t("Naqd narx, yetkazishsiz", "Наличными, без доставки")}
            </span>
            <strong>
              {amount ? cost : "—"} <small>{t("so‘m", "сум")}</small>
            </strong>
          </div>
          <button
            className="btn big"
            disabled={!amount}
            onClick={() => order(String(amount))}
          >
            <ClipboardList size={20} />
            {t("Buyurtma berish", "Оставить заявку")}
          </button>
        </div>
      </div>
    </section>
  );
}

function OrderForm({
  t,
  grade,
  choose,
  qty,
  setQty,
  ru,
}: {
  t: T;
  grade: string;
  choose: (g: string) => void;
  qty: string;
  setQty: (s: string) => void;
  ru: boolean;
}) {
  const [state, status] = useState<"idle" | "working" | "sent" | "fail">(
    "idle",
  );
  const [name, setName] = useState(""),
    [tel, setTel] = useState(""),
    [address, setAddress] = useState(""),
    [date, setDate] = useState("");
  const [error, setError] = useState("");
  const [minDate, setMin] = useState("");
  const token = useRef("");
  useEffect(() => setMin(today()), []);
  useEffect(() => {
    status("idle");
    setError("");
    token.current = "";
  }, [grade, qty, name, tel, address, date]);
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (state === "working") return;
    if (name.trim().length < 2) return setError("name");
    if (!/^[1-9]\d{8}$/.test(tel)) return setError("tel");
    if (!parse(qty) || parse(qty) > 999999) return setError("qty");
    if (date && date < today()) return setError("date");
    status("working");
    try {
      token.current ||= crypto.randomUUID();
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: token.current,
          name: name.trim(),
          phone: "+998" + tel,
          m3: parse(qty),
          grade,
          address,
          date,
          lang: ru ? "ru" : "uz",
          website: new FormData(e.currentTarget).get("website"),
        }),
      });
      if (!res.ok || !((await res.json()) as { ok?: boolean }).ok)
        throw Error();
      status("sent");
    } catch {
      status("fail");
    }
  }
  const errors: Record<string, string> = {
    name: t("Ismingizni kiriting.", "Введите ваше имя."),
    tel: t(
      "Telefon raqamingizni 9 ta raqam bilan kiriting.",
      "Введите 9 цифр номера после +998.",
    ),
    qty: t("Hajmni m³ da kiriting.", "Укажите объём в м³."),
    date: t(
      "Bugun yoki keyingi sanani tanlang.",
      "Выберите сегодня или более позднюю дату.",
    ),
  };
  if (state === "sent")
    return (
      <div role="status" className="orderForm sent">
        <CircleCheck size={52} />
        <h3>{t("Arizangiz qabul qilindi", "Заявка принята")}</h3>
        <p>
          {name},{" "}
          {t(
            "rahmat! Buyurtma tafsilotlarini kelishish uchun siz bilan bog‘lanamiz.",
            "спасибо! Свяжемся с вами, чтобы согласовать детали.",
          )}
        </p>
        <button
          className="btn"
          onClick={() => {
            setName("");
            setTel("");
            setAddress("");
            setDate("");
            setQty("");
            status("idle");
          }}
        >
          {t("Yangi ariza", "Новая заявка")}
        </button>
      </div>
    );
  return (
    <form className="orderForm" noValidate onSubmit={submit}>
      <fieldset disabled={state === "working"}>
        <input
          tabIndex={-1}
          autoComplete="off"
          aria-hidden
          className="trap"
          name="website"
        />
        <label>
          {t("Ismingiz", "Ваше имя")}
          <span className="field">
            <input
              placeholder={t("Ism", "Имя")}
              autoComplete="name"
              required
              value={name}
              maxLength={70}
              aria-invalid={error === "name"}
              onChange={(e) => setName(e.target.value)}
            />
          </span>
        </label>
        <label>
          {t("Telefon raqami", "Телефон")}
          <span className="field tel">
            <b>+998</b>
            <input
              type="tel"
              placeholder="97 000 00 00"
              autoComplete="tel-national"
              required
              value={[
                tel.slice(0, 2),
                tel.slice(2, 5),
                tel.slice(5, 7),
                tel.slice(7),
              ]
                .filter(Boolean)
                .join(" ")}
              aria-invalid={error === "tel"}
              onChange={(e) => {
                let v = e.target.value.replace(/\D/g, "");
                if (v.length > 9 && v.startsWith("998")) v = v.slice(3);
                setTel(v.slice(0, 9));
              }}
            />
          </span>
        </label>
        <GradeSelect grade={grade} t={t} choose={choose} />
        <label>
          {t("Beton hajmi", "Объём бетона")}
          <span className="field">
            <input
              inputMode="decimal"
              required
              placeholder="0"
              value={qty}
              maxLength={9}
              aria-invalid={error === "qty"}
              onChange={(e) => setQty(e.target.value)}
            />
            <span className="end">{t("m³", "м³")}</span>
          </span>
        </label>
        <label>
          {t("Obyekt manzili", "Адрес объекта")}
          <span className="field">
            <input
              value={address}
              maxLength={160}
              placeholder={t("Tuman, ko‘cha", "Район, улица")}
              onChange={(e) => setAddress(e.target.value)}
            />
          </span>
        </label>
        <label>
          {t("Quyish sanasi", "Дата заливки")}
          <span className="field">
            <input
              type="date"
              value={date}
              min={minDate}
              aria-invalid={error === "date"}
              onChange={(e) => setDate(e.target.value)}
            />
          </span>
        </label>
      </fieldset>
      {parse(qty) > 0 && (
        <p className="quote">
          {t("Yetkazishsiz", "Без доставки")}{" "}
          <b>
            {money(parse(qty) * prices[grade])} {t("so‘m", "сум")}
          </b>
        </p>
      )}
      {(error || state === "fail") && (
        <p role="alert" className="error">
          {error
            ? errors[error]
            : t(
                "Ariza yuborilmadi. Qayta urinib ko‘ring yoki bizga qo‘ng‘iroq qiling.",
                "Не удалось отправить. Повторите попытку или позвоните нам.",
              )}
        </p>
      )}
      <div className="send">
        <button
          type="submit"
          className="btn big"
          disabled={state === "working"}
        >
          {state === "working"
            ? t("Yuborilmoqda…", "Отправка…")
            : t("Ariza yuborish", "Отправить заявку")}
        </button>
        <small>
          {t(
            "Ma’lumotlaringizdan buyurtma bo‘yicha bog‘lanish uchun foydalanamiz.",
            "Используем ваши данные для связи по этой заявке.",
          )}
        </small>
      </div>
    </form>
  );
}

export default function Home() {
  const [ru, setRu] = useState(false);
  const [grade, choose] = useState("M300");
  const [qty, setQty] = useState("");
  const [film, show] = useState<Clip | null>(null);
  const [opened, open] = useState(-1);
  const t: T = (uz, ruText) => (ru ? ruText : uz);
  useEffect(() => {
    try {
      setRu(localStorage.getItem("mb-lang") === "ru");
    } catch {}
  }, []);
  useEffect(() => {
    document.documentElement.lang = t("uz", "ru");
    document.title = t(
      "Mega Beton Buxoro — zavoddan tayyor beton",
      "Mega Beton Бухара — готовый бетон с завода",
    );
  }, [ru]);
  function setLanguage(next: boolean) {
    setRu(next);
    try {
      localStorage.setItem("mb-lang", next ? "ru" : "uz");
    } catch {}
  }
  const order = (val: string) => {
    setQty(val);
    document.getElementById("contacts")?.scrollIntoView({ block: "start" });
  };
  const faq = [
    [
      t("Narxga yetkazib berish kiradimi?", "Доставка входит в цену?"),
      t(
        "Yo‘q. Narxlar 1 m³ beton uchun naqd to‘lovda amal qiladi. Manzil, hajm va sanani aytsangiz, yetkazib berish bilan jami narxni hisoblaymiz.",
        "Нет. В прайсе указана стоимость 1 м³ при оплате наличными. Сообщите адрес, объём и дату, чтобы мы рассчитали итог с доставкой.",
      ),
    ],
    [
      t("Beton markasini qanday tanlayman?", "Как выбрать марку бетона?"),
      t(
        "Loyihangizda ko‘rsatilgan markani tanlang. Agar marka ko‘rsatilmagan bo‘lsa, avval loyihachi bilan aniqlashtiring. Kalkulyator hajm va narxni hisoblaydi.",
        "Выберите марку из проекта. Если её нет, уточните у проектировщика. Калькулятор считает объём и стоимость по указанным размерам.",
      ),
    ],
    [
      t(
        "Uy shakli murakkab bo‘lsa, hajmni qanday hisoblayman?",
        "Как посчитать объём дома сложной формы?",
      ),
      t(
        "Plitani bir-birini qoplamaydigan to‘g‘ri to‘rtburchaklarga bo‘ling. Har birini alohida hisoblab, hajmlarni qo‘shing. Lentali poydevorda ichki qismlar ham alohida hisoblanadi.",
        "Разделите плиту на прямоугольники без пересечений, рассчитайте каждый отдельно и сложите объёмы. Для ленточного фундамента внутренние ленты учитывайте отдельно.",
      ),
    ],
    [
      t("Quyish vaqtini qanday kelishamiz?", "Как согласовать время заливки?"),
      t(
        "Arizada kerakli sanani ko‘rsating yoki qo‘ng‘iroq qiling. Yetkazish vaqti va mikser uchun kirish yo‘lini birga aniqlashtiramiz.",
        "Укажите желаемую дату в заявке или позвоните. Вместе уточним время подачи и условия подъезда миксера к объекту.",
      ),
    ],
  ];
  return (
    <MotionConfig reducedMotion="user">
      <div id="top">
        <Navbar t={t} ru={ru} change={setLanguage} />
        <main>
          <Hero t={t} play={() => show({ name: "hero" })} />
          <div className="benefits">
            <div className="wrap facts">
              {[
                {
                  I: Factory,
                  a: t("7 yillik tajriba", "7 лет опыта"),
                  b: t("Buxoroda ishlab chiqarish", "Производство в Бухаре"),
                },
                {
                  I: Box,
                  a: t("8 xil marka", "8 марок бетона"),
                  b: t("M100 dan M450 gacha", "От M100 до M450"),
                },
                {
                  I: ShieldCheck,
                  a: t("Sifat nazorati", "Контроль качества"),
                  b: t("Zavodda tekshirish", "Проверка на заводе"),
                },
                {
                  I: Truck,
                  a: t("Yetkazib berish", "Доставка"),
                  b: t("Mikserda obyektgacha", "Миксером на объект"),
                },
              ].map(({ I, a, b }, i) => (
                <div key={i}>
                  <I size={38} strokeWidth={1.7} />
                  <div>
                    <strong>{a}</strong>
                    <span>{b}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <PriceList t={t} choose={choose} />
          <Calc t={t} grade={grade} choose={choose} order={order} />
          <About t={t} play={() => show({ name: "about" })} />
          <section className="wrap section questions" id="faq">
            <Reveal>
              <div className="eyebrow">
                {t("Savol-javob", "Вопросы и ответы")}
              </div>
              <h2>{t("Ko‘p so‘raladigan savollar", "Частые вопросы")}</h2>
            </Reveal>
            <div>
              {faq.map(([q, a], i) => (
                <div className="qa" key={i}>
                  <button
                    aria-expanded={opened === i}
                    onClick={() => open(i === opened ? -1 : i)}
                  >
                    {q}
                    <Plus size={22} />
                  </button>
                  <AnimatePresence initial={false}>
                    {opened === i && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.28 }}
                      >
                        <p>{a}</p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ))}
            </div>
          </section>
          <section className="section contact" id="contacts">
            <div className="wrap contactInner">
              <Reveal cls="reach">
                <div className="eyebrow">{t("Aloqa", "Контакты")}</div>
                <h2>{t("Buyurtma berish", "Оставить заявку")}</h2>
                <p>
                  {t(
                    "Ariza qoldiring yoki to‘g‘ridan to‘g‘ri Buxoro filialiga qo‘ng‘iroq qiling.",
                    "Оставьте заявку или позвоните напрямую в бухарский филиал.",
                  )}
                </p>
                {numbers.map((n) => (
                  <a key={n} href={phoneLink(n)}>
                    <Phone size={21} />
                    {n}
                  </a>
                ))}
                <a
                  href={instagram}
                  className="social"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Insta />
                  @megabeton_buxoro
                </a>
              </Reveal>
              <OrderForm {...{ t, grade, choose, qty, setQty, ru }} />
            </div>
          </section>
        </main>
        <Footer t={t} play={(name) => show({ name })} />
        {film && <ReelDialog t={t} clip={film} close={() => show(null)} />}
      </div>
    </MotionConfig>
  );
}
