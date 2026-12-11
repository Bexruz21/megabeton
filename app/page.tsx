'use client'
import { useEffect, useRef, useState } from 'react'
import { Phone, Menu, X, MapPin, Calculator as CalcIcon, ChevronDown, Clock3, ShieldCheck, Award, Truck, Globe2, Play, Check, Headphones } from 'lucide-react'
import { prices, grades, numberText, type Grade } from '../lib/concrete'
import Calculator from './Calculator'
import { Guide, Questions } from './Guide'
import Order, { type OrderPreset } from './Order'

const instagram = 'https://www.instagram.com/megabeton_buxoro/'
const mapUrl = 'https://2gis.uz/bukhara/firm/70000001082976939'
const reels = [
  ['m300','DgzO3ZiNkCj','Qaysi biri M300?', 'Где М300?'],
  ['mikser','DdGJA3ltol3','Har bir mikser bizning nomimiz', 'Наше имя на каждом миксере'],
  ['sovuq','DgpSjEOxz0L','Sovuqda beton qorish shartmi?', 'Как замешивать бетон в холод?'],
  ['tosh','DgZsopjthLZ','Beton uchun qaysi tosh yaxshi?', 'Какой щебень выбрать для бетона?']
]
function Instagram() {
  return <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4.3"/><circle fill="currentColor" stroke="none" cx="17.5" cy="6.7" r="1.15"/></svg>
}
function Brand() {
  return <a className="brand" href="#bosh-sahifa" aria-label="MegaBeton Buxoro"><img src="/images/brand.svg" alt="MegaBeton" width="94" height="60"/></a>
}
export default function Home() {
  const [ru,setRu]=useState(false)
  const t=(uz:string, russian:string)=>ru?russian:uz
  const [grade,setGrade]=useState<Grade>('M300')
  const [menu,setMenu]=useState(false)
  const [languageMenu,setLanguageMenu]=useState(false)
  const [active,setActive]=useState('bosh-sahifa')
  const [order,setOrder]=useState<OrderPreset|null>(null)
  const header = useRef<HTMLElement>(null)
  const picker = useRef<HTMLDivElement>(null)
  function closeMenus(){setMenu(false);setLanguageMenu(false)}
  function open(preset:OrderPreset){closeMenus();setOrder(preset)}
  function changeLanguage(russian:boolean){
    setRu(russian);closeMenus();document.documentElement.lang=russian?'ru':'uz'
    try { localStorage.setItem('megabeton-language',russian?'ru':'uz') } catch {}
  }
  useEffect(()=>{
    try {if(localStorage.getItem('megabeton-language')==='ru')changeLanguage(true)} catch {}
    const close = (e:PointerEvent) => {
      if(!header.current?.contains(e.target as Node)) setMenu(false)
      if(!picker.current?.contains(e.target as Node)) setLanguageMenu(false)
    }
    const key=(e:KeyboardEvent)=>{if(e.key==='Escape')closeMenus()}
    const links=Array.from(document.querySelectorAll<HTMLElement>('[data-nav]'))
    const scroll = () => {
      const position=window.scrollY+Math.max(100,window.innerHeight*.29)
      let current=links[0]?.id
      for (const section of links) if (section.offsetTop<=position) current=section.id
      if (document.body.scrollHeight-window.innerHeight-window.scrollY<4) current='aloqa'
      setActive(current)
    }
    document.addEventListener('pointerdown',close)
    document.addEventListener('keydown',key)
    window.addEventListener('scroll',scroll,{passive:true})
    scroll()
    return ()=>{document.removeEventListener('pointerdown',close);document.removeEventListener('keydown',key);window.removeEventListener('scroll',scroll)}
  },[])
  const nav=[['bosh-sahifa',t('Bosh sahifa','Главная')],['markalar',t('Narxlar','Цены')],['kalkulyator',t('Kalkulyator','Калькулятор')],['buyurtma',t('Buyurtma','Заказ')],['biz-haqimizda',t('Zavod','Завод')],['savollar',t('Savollar','Вопросы')],['aloqa',t('Aloqa','Контакты')]]
  const benefits=[
    {icon:Award,heading:t('7 yillik tajriba','7 лет опыта'),sub:t('Beton ishlab chiqarishda','В производстве бетона')},
    {icon:ShieldCheck,heading:t('Sifat nazorati','Контроль качества'),sub:t('Har bir bosqichda','На каждом этапе')},
    {icon:Truck,heading:t('Yetkazib berish','Доставка'),sub:t('Alohida hisoblanadi','Оплачивается отдельно')},
    {icon:Clock3,heading:t('24/7 ish tartibi','Работаем 24/7'),sub:t('Dam olish kunlarisiz','Без выходных')}
  ]
  return <div className={ru?'site ru':'site'} lang={ru?'ru':'uz'}>
    <header ref={header}>
      <div className="wrap topbar">
        <div onClick={closeMenus}><Brand/></div>
        <nav id="main-nav" aria-label={t('Asosiy menyu','Главное меню')} className={menu?'expanded':''}>
          {nav.map(([id,text])=><a href={'#'+id} key={id} className={active===id?'active':''} onClick={closeMenus} aria-current={active===id?'location':undefined}>{text}</a>)}
          <button className="btn primary menu-order" onClick={()=>open({})}>{t('Buyurtma berish','Оставить заявку')}</button>
        </nav>
        <div className="nav-tools">
          <div className="language" ref={picker}>
            <button className="lang-trigger" aria-label={t('Tilni tanlash','Выбрать язык')} aria-expanded={languageMenu} onClick={()=>{setLanguageMenu(!languageMenu);setMenu(false)}}><Globe2 size={18}/>{ru?'RU':'UZ'}<ChevronDown size={15}/></button>
            {languageMenu&&<div className="languages">
              <button onClick={()=>changeLanguage(false)} lang="uz">O‘zbekcha {!ru&&<Check size={16}/>}</button>
              <button onClick={()=>changeLanguage(true)} lang="ru">Русский {ru&&<Check size={16}/>}</button>
            </div>}
          </div>
          <a href="tel:+998972960707" className="btn primary header-phone" aria-label="+998 97 296 07 07"><Phone size={18} strokeWidth={2.3}/><span>+998 97 296 07 07</span></a>
          <button className="burger" onClick={()=>{setMenu(!menu);setLanguageMenu(false)}} aria-controls="main-nav" aria-expanded={menu} aria-label={t('Menyu','Меню')}>{menu?<X/>:<Menu/>}</button>
        </div>
      </div>
    </header>
    <main>
      <section className="hero" id="bosh-sahifa" data-nav>
        <div className="hero-art"><img src="/images/megabeton.webp" alt="" fetchPriority="high" width="1881" height="836"/></div>
        <div className="wrap hero-inner">
          <div className="headline">
            <div className="eyebrow"><i/>{t('To‘g‘ridan to‘g‘ri zavoddan','Напрямую с завода')}</div>
            <h1>{t('Buxoroda','Готовый бетон')}<em>{t('Tayyor beton','в Бухаре')}</em></h1>
            <p>{t('M100 dan M450 gacha. Naqd narx 1 m³ uchun ','Бетон М100–М450 за наличные от ')}<strong>{numberText(Math.min(...Object.values(prices)))} {t('so‘mdan','сум за 1 м³')}</strong>. {t('Yetkazish alohida hisoblanadi.','Доставка оплачивается отдельно.')}</p>
            <div className="actions">
              <button className="btn primary" onClick={()=>open({})}><Phone size={20}/>{t('Buyurtma berish','Оставить заявку')}</button>
              <a href="#kalkulyator" className="btn outline"><CalcIcon size={21}/>{t('Narxni hisoblash','Рассчитать цену')}</a>
            </div>
          </div>
        </div>
      </section>
      <div className="benefits grid-bg"><div className="wrap">{benefits.map(({icon:Icon,heading,sub})=>
        <div className="benefit" key={heading}><Icon strokeWidth={1.65}/><div><b>{heading}</b><span>{sub}</span></div></div>)}</div>
      </div>
      <section className="section wrap grades" id="markalar" data-nav>
        <div className="grade-intro">
          <h2>{t('Beton','Цены на')} <em>{t('narxlari','бетон')}</em></h2>
          <p>{t('1 m³ betonning naqd narxi. Yetkazib berish haqi manzilga qarab alohida hisoblanadi.', 'Стоимость 1 м³ при оплате наличными. Доставка рассчитывается отдельно по адресу объекта.')}</p>
          <img className="samples" src="/images/markalar.webp" loading="lazy" alt={t('M300 va M350 beton namunalari','Образцы бетона М300 и М350')} width="1774" height="887"/>
        </div>
        <div className="rate-list">
          <div className="rate-head"><span>{t('Marka','Марка')}</span><span>{t('Naqd narx / 1 m³','Наличные / 1 м³')}</span></div>
          {grades.map(g=><a key={g} className="rate-row" aria-label={g + ' · ' + numberText(prices[g]) + t(' so‘m. Hisoblash',' сум. Рассчитать')} href="#kalkulyator" onClick={()=>setGrade(g)}>
            <b>{g}</b>
            <span><strong>{numberText(prices[g])}</strong> {t('so‘m','сум')}</span>
            <span className="rate-action"><CalcIcon size={17}/><span>{t('Hisoblash','Рассчитать')}</span></span>
          </a>)}
        </div>
      </section>
      <Calculator ru={ru} grade={grade} choose={setGrade} open={open}/>
      <Guide ru={ru} onOrder={()=>open({})}/>
      <section id="biz-haqimizda" data-nav className="wrap section about">
        <div className="section-head">
          <h2>{t('Zavod','Жизнь')} <em>{t('hayoti','завода')}</em></h2>
          <a className="social" href={instagram} target="_blank" rel="noopener noreferrer"><Instagram/>@megabeton_buxoro</a>
        </div>
        <p className="intro">{t('Buxoroda 7 yildan beri tayyor beton ishlab chiqaramiz. Xomashyoni tanlashdan tortib mikserga yuklashgacha har bir bosqichda sifatni tekshiramiz.','Уже 7 лет производим готовый бетон в Бухаре. Проверяем качество на каждом этапе, от выбора сырья до загрузки в миксер.')}</p>
        <div className="reels">
          {reels.map(([img,id,uz,russian])=><a key={img} href={instagram+'reel/'+id+'/'} target="_blank" rel="noopener noreferrer" aria-label={t(uz,russian)+' · Instagram'}>
            <img src={'/images/'+img+'.jpg'} alt={t(uz,russian)} width="360" height="640" loading="lazy"/><span><Play size={15} fill="white" strokeWidth={1.5}/></span>
          </a>)}
        </div>
      </section>
      <Questions ru={ru}/>
      <section id="aloqa" data-nav className="contact">
        <div className="wrap contact-grid">
          <div><h2>{t('Beton kerakmi?','Нужен бетон?')}</h2>
            <p>{t('Manzil, beton hajmi va quyish sanasini qoldiring. Buyurtmangizni birga aniqlashtiramiz.', 'Укажите адрес, объём и дату заливки. Мы свяжемся с вами для уточнения заказа.')}</p>
            <button className="btn primary" onClick={()=>open({})}><Phone size={20}/>{t('Buyurtma berish','Оставить заявку')}</button>
          </div>
          <div className="contacts">
            <div><Headphones/><span><a href="tel:+998972960707">+998 97 296 07 07</a><a href="tel:+998978540707">+998 97 854 07 07</a></span></div>
            <div><MapPin/><span>{t('Buxoro shahri, Razzoq Hamroyev ko‘chasi','Бухара, улица Раззока Хамроева')}<a href={mapUrl} className="map" target="_blank" rel="noopener noreferrer">{t('2GIS xaritasida ochish','Открыть в 2ГИС')}</a></span></div>
            <div><Clock3/><span>{t('Har kuni, 24 soat','Ежедневно, круглосуточно')}</span></div>
          </div>
        </div>
      </section>
    </main>
    <footer><div className="wrap"><Brand/><span>© {new Date().getUTCFullYear()} MegaBeton Buxoro</span><a className="social" href={instagram} target="_blank" rel="noopener noreferrer"><Instagram/>Instagram</a></div></footer>
    {order&&<Order preset={order} close={()=>setOrder(null)} ru={ru}/>}
  </div>
}