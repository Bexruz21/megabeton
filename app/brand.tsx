"use client";
import { useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useScroll,
  useReducedMotion,
} from "motion/react";
import {
  Phone,
  Play,
  X,
  MapPin,
  AlignRight,
  House,
  Calculator,
  Banknote,
  Factory,
  CirclePlay,
  Clapperboard,
} from "lucide-react";
import { instagram, numbers } from "./data";

type T = (uz: string, ru: string) => string;
const phoneLink = (number: string) => "tel:" + number.replaceAll(" ", "");
const ease = [0.2, 0.84, 0.24, 1] as const;
const reels = { hero: "DcyrOHnNXvN", about: "DdGJA3ltol3" } as const;
export type Clip = { name: keyof typeof reels };

export function Insta() {
  return (
    <svg
      width="21"
      height="21"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      aria-hidden
    >
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4.1" />
      <circle cx="17.5" cy="6.5" r="1.1" stroke="none" fill="currentColor" />
    </svg>
  );
}
function Brand({ t, close }: { t: T; close?: () => void }) {
  return (
    <a
      className="brandLogo"
      href="#top"
      onClick={close}
      aria-label={t("Mega Beton • Bosh sahifa", "Mega Beton • Главная")}
    >
      <img src="/mega.webp" alt="Mega Beton Buxoro" width="375" height="238" />
    </a>
  );
}
function sections(t: T) {
  return [
    { id: "top", label: t("Bosh sahifa", "Главная"), icon: House },
    { id: "prices", label: t("Narxlar", "Цены"), icon: Banknote },
    {
      id: "calculator",
      label: t("Kalkulyator", "Калькулятор"),
      icon: Calculator,
    },
    { id: "about", label: t("Biz haqimizda", "О нас"), icon: Factory },
    { id: "contacts", label: t("Aloqa", "Контакты"), icon: Phone },
  ];
}
export function Navbar({
  t,
  ru,
  change,
}: {
  t: T;
  ru: boolean;
  change: (ru: boolean) => void;
}) {
  const [menu, open] = useState(false);
  const [active, setActive] = useState("top");
  const toggle = useRef<HTMLButtonElement>(null);
  const { scrollYProgress } = useScroll();
  const reduce = useReducedMotion();
  const links = sections(t);
  useEffect(() => {
    const parts = ["prices", "calculator", "about", "contacts"].map((id) =>
      document.getElementById(id),
    );
    let request = 0;
    function tick() {
      request = 0;
      const last =
        window.scrollY + window.innerHeight >=
        document.documentElement.scrollHeight - 5;
      const current = parts
        .filter(
          (el) =>
            el &&
            el.getBoundingClientRect().top <=
              Math.max(135, window.innerHeight * 0.28),
        )
        .pop();
      setActive(last ? "contacts" : (current?.id ?? "top"));
    }
    function onScroll() {
      if (!request) request = requestAnimationFrame(tick);
    }
    const wide = matchMedia("(min-width: 1051px)");
    const close = () => open(false);
    tick();
    wide.addEventListener("change", close);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      wide.removeEventListener("change", close);
      cancelAnimationFrame(request);
    };
  }, []);
  useEffect(() => {
    if (!menu) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        open(false);
        toggle.current?.focus();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menu]);
  return (
    <header
      className="mast"
      onBlur={(e) => {
        if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget))
          open(false);
      }}
    >
      <div className="mastBody">
        <div className="mastStart">
          <Brand t={t} close={() => open(false)} />
          <a
            className="callMain"
            aria-label={numbers[0]}
            href={phoneLink(numbers[0])}
          >
            <span>
              <Phone size={17} />
            </span>
            <b>{numbers[0]}</b>
          </a>
        </div>
        <nav
          className="mainLinks"
          aria-label={t("Asosiy menyu", "Основное меню")}
        >
          {links.map(({ id, label }) => (
            <a
              key={id}
              href={"#" + id}
              aria-current={active === id ? "location" : undefined}
            >
              {label}
              {active === id && (
                <motion.i
                  layoutId="currentSection"
                  transition={{ duration: reduce ? 0 : 0.36, ease }}
                />
              )}
            </a>
          ))}
        </nav>
        <div className="mastActions">
          <div className="langs" role="group" aria-label={t("Til", "Язык")}>
            {["UZ", "RU"].map((s, i) => (
              <button
                key={s}
                aria-pressed={ru === !!i}
                lang={s.toLowerCase()}
                onClick={() => change(!!i)}
              >
                {ru === !!i && (
                  <motion.i
                    layoutId="activeLanguage"
                    transition={{ duration: reduce ? 0 : 0.23, ease }}
                  />
                )}
                <b>{s}</b>
              </button>
            ))}
          </div>
          <a
            className="btn mastOrder"
            href="#contacts"
            onClick={() => open(false)}
          >
            {t("Buyurtma berish", "Оставить заявку")}
          </a>
          <button
            className="toggleMenu"
            ref={toggle}
            aria-label={menu ? t("Yopish", "Закрыть") : t("Menyu", "Меню")}
            aria-expanded={menu}
            aria-controls={menu ? "compactNav" : undefined}
            onClick={() => open(!menu)}
          >
            {menu ? <X size={24} /> : <AlignRight size={24} />}
          </button>
        </div>
        <motion.div
          aria-hidden
          className="reading"
          style={{ scaleX: scrollYProgress }}
        />
        <AnimatePresence>
          {menu && (
            <motion.nav
              className="compactNav"
              id="compactNav"
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ ease, duration: 0.23 }}
              aria-label={t("Sayt bo‘limlari", "Разделы сайта")}
            >
              {links.map(({ id, label, icon: Icon }) => (
                <a
                  key={id}
                  href={"#" + id}
                  aria-current={active === id ? "location" : undefined}
                  onClick={() => open(false)}
                >
                  <Icon size={19} />
                  {label}
                </a>
              ))}
              <a href="#contacts" className="btn" onClick={() => open(false)}>
                {t("Buyurtma berish", "Оставить заявку")}
              </a>
            </motion.nav>
          )}
        </AnimatePresence>
      </div>
      {menu && (
        <div className="menuShade" aria-hidden onClick={() => open(false)} />
      )}
    </header>
  );
}

// The turns meet the centres of three equal-height rows, including when text wraps.
const processCurve =
  "M0 80 C0 172 135 160 300 160 C465 160 600 148 600 240 C600 332 465 320 300 320 C135 320 0 308 0 400";

export function About({ t, play }: { t: T; play: () => void }) {
  const reduceMotion = useReducedMotion();
  const steps = [
    {
      asset: "materials",
      title: t("Xomashyo nazorati", "Проверка сырья"),
      description: t(
        "Qorishdan oldin qum, shag‘al va sement sifatini tekshiramiz.",
        "Перед замесом проверяем качество песка, щебня и цемента.",
      ),
    },
    {
      asset: "batching",
      title: t("Zavodda tayyorlash", "Замес на заводе"),
      description: t(
        "Tanlangan markaga mos miqdorda xomashyoni o‘lchab, beton qoramiz.",
        "Отмеряем компоненты по рецептуре выбранной марки и замешиваем бетон.",
      ),
    },
    {
      asset: "mixer",
      title: t("Obyektga yetkazish", "Доставка на объект"),
      description: t(
        "Tayyor betonni mikserga yuklab, kelishilgan manzilga yetkazamiz.",
        "Загружаем готовый бетон в миксер и везём по согласованному адресу.",
      ),
    },
  ];
  return (
    <section id="about" className="wrap section mill">
      <motion.div
        className="millText"
        initial={{ y: 22 }}
        whileInView={{ y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.65, ease }}
      >
        <div className="eyebrow">{t("Biz haqimizda", "О нас")}</div>
        <h2>
          Mega Beton <em>{t("Buxoro", "Бухара")}</em>
        </h2>
        <p>
          {t(
            "7 yildan beri Buxoroda tayyor beton ishlab chiqaramiz. Shahar va uning atrofidagi qurilishlarga M100 dan M450 gacha bo‘lgan betonni yetkazib beramiz.",
            "Уже 7 лет производим бетон в Бухаре. Поставляем смеси от M100 до M450 на строительные площадки города и окрестностей.",
          )}
        </p>
      </motion.div>
      <motion.div
        className="millMedia"
        initial={{ y: 35 }}
        whileInView={{ y: 0 }}
        transition={{ duration: 0.75, ease }}
        viewport={{ once: true }}
      >
        <button
          onClick={play}
          className="filmCover"
          aria-label={t(
            "Zavod haqidagi videoni ko‘rish",
            "Смотреть видео о заводе",
          )}
        >
          <img
            alt={t(
              "Zavod xodimi beton mikseri yonida",
              "Сотрудник завода у бетономешалки",
            )}
            width={720}
            height={1280}
            loading="lazy"
            src="/about-film.webp"
          />
          <span className="filmTime">
            <Clapperboard size={16} />
            0:22
          </span>
          <span className="filmLabel">
            <span className="coverPlay">
              <Play size={22} fill="currentColor" />
            </span>
            <span>
              <small>Mega Beton Buxoro</small>
              <strong>
                {t("Zavodda sifat nazorati", "Контроль качества на заводе")}
              </strong>
            </span>
          </span>
        </button>
      </motion.div>
      <motion.div
        className="processRoute"
        initial="start"
        whileInView="finish"
        viewport={{ once: true, amount: 0.23 }}
      >
        <svg
          className="processLine"
          aria-hidden="true"
          viewBox="0 0 600 480"
          preserveAspectRatio="none"
          fill="none"
        >
          <defs>
            <mask
              id="process-draw"
              maskUnits="userSpaceOnUse"
              x="-10"
              y="0"
              width="620"
              height="480"
            >
              <motion.path
                d={processCurve}
                stroke="white"
                strokeWidth="14"
                strokeLinecap="round"
                variants={{
                  start: { pathLength: 0 },
                  finish: { pathLength: 1 },
                }}
                transition={{
                  duration: reduceMotion ? 0 : 1.65,
                  ease: "easeInOut",
                }}
              />
            </mask>
          </defs>
          <g strokeLinecap="round" strokeDasharray="5 7" strokeWidth="2">
            <path
              d={processCurve}
              stroke="#ececef"
              vectorEffect="non-scaling-stroke"
            />
            <path
              d={processCurve}
              stroke="#ec2637"
              mask="url(#process-draw)"
              vectorEffect="non-scaling-stroke"
            />
          </g>
        </svg>
        <ol className="process" aria-label={t("Ish jarayoni", "Этапы работы")}>
          {steps.map(({ asset, title, description }, i) => (
            <li key={asset}>
              <motion.span
                className="waypoint"
                aria-hidden="true"
                variants={{
                  start: { scale: 0.84 },
                  finish: { scale: [0.84, 1.14, 1] },
                }}
                transition={{
                  duration: reduceMotion ? 0 : 0.42,
                  delay: reduceMotion ? 0 : i * 0.74,
                  ease,
                }}
              >
                {i + 1}
              </motion.span>
              <motion.div
                className="modelThumb"
                variants={{
                  start: { x: i === 1 ? 12 : -12 },
                  finish: { x: 0 },
                }}
                transition={{
                  duration: reduceMotion ? 0 : 0.65,
                  delay: reduceMotion ? 0 : i * 0.62,
                  ease,
                }}
              >
                <img
                  loading="lazy"
                  alt=""
                  width={260}
                  height={202}
                  src={"/" + asset + ".webp"}
                />
              </motion.div>
              <div className="stepCopy">
                <h3>{title}</h3>
                <p>{description}</p>
              </div>
            </li>
          ))}
        </ol>
      </motion.div>
    </section>
  );
}

export function Footer({
  t,
  play,
}: {
  t: T;
  play: (name: Clip["name"]) => void;
}) {
  const links = sections(t);
  return (
    <footer className="base">
      <div className="wrap">
        <div className="directory">
          <div className="identity">
            <Brand t={t} />
            <a target="_blank" rel="noopener noreferrer" href={instagram}>
              <Insta />
              @megabeton_buxoro
            </a>
          </div>
          <nav aria-label={t("Sahifalar", "Разделы")}>
            <h3>{t("Bo‘limlar", "Разделы")}</h3>
            {links.slice(1, 4).map((l) => (
              <a key={l.id} href={"#" + l.id}>
                {l.label}
              </a>
            ))}
            <a href="#faq">{t("Savol-javob", "Вопросы и ответы")}</a>
          </nav>
          <div className="baseReels">
            <h3>{t("Videolar", "Видео")}</h3>
            <button onClick={() => play("hero")}>
              <CirclePlay size={18} />
              {t("Beton tanlash", "Выбор бетона")}
            </button>
            <button onClick={() => play("about")}>
              <CirclePlay size={18} />
              {t("Zavodda sifat nazorati", "Контроль качества")}
            </button>
          </div>
          <div className="baseReach">
            <h3>{t("Buxoro filiali", "Филиал в Бухаре")}</h3>
            {numbers.map((n) => (
              <a key={n} href={phoneLink(n)}>
                {n}
              </a>
            ))}
            <a className="orderLink" href="#contacts">
              {t("Buyurtma berish", "Оставить заявку")}
            </a>
          </div>
        </div>
        <div className="baseEnd">
          <span>© {new Date().getFullYear()} Mega Beton Buxoro</span>
          <span>
            <MapPin size={16} />
            {t("Buxoro, O‘zbekiston", "Бухара, Узбекистан")}
          </span>
          <a href="#top">
            <House size={16} />
            {links[0].label}
          </a>
        </div>
      </div>
    </footer>
  );
}

export function ReelDialog({
  t,
  clip,
  close,
}: {
  t: T;
  clip: Clip;
  close: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [failure, failed] = useState(false);
  const id = reels[clip.name];
  const title =
    clip.name === "about"
      ? t("Zavodda sifat nazorati", "Контроль качества на заводе")
      : t("Beton tanlash", "Выбор бетона");
  const url = "https://www.instagram.com/p/" + id + "/";
  useEffect(() => {
    const el = ref.current!;
    el.showModal();
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);
  return (
    <dialog
      ref={ref}
      className="reel"
      aria-label={title}
      onClose={close}
      onClick={(e) => {
        if (e.target === e.currentTarget) e.currentTarget.close();
      }}
    >
      <div className="player">
        <button
          className="close"
          aria-label={t("Yopish", "Закрыть")}
          onClick={() => ref.current?.close()}
        >
          <X size={21} />
        </button>
        {failure ? (
          <iframe
            src={url + "embed/"}
            title={title}
            allow="autoplay; fullscreen; encrypted-media; picture-in-picture"
            allowFullScreen
          />
        ) : (
          <video
            key={id}
            aria-label={title}
            controls
            playsInline
            autoPlay
            src={"/" + id + ".mp4"}
            poster={
              clip.name === "about" ? "/about-film.webp" : "/buxoro-film.webp"
            }
            onError={() => failed(true)}
          />
        )}
        <a href={url} target="_blank" rel="noopener noreferrer">
          <Insta />
          {t("Instagramda ko‘rish", "Посмотреть в Instagram")}
        </a>
      </div>
    </dialog>
  );
}
