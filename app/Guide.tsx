'use client'
import { useState } from 'react'
import { Calculator, ClipboardList, PhoneCall, Plus, Check } from 'lucide-react'

type Props = {ru:boolean}
export function Guide({ru,onOrder}:Props & {onOrder:()=>void}) {
  const t=(uz:string,russian:string)=>ru?russian:uz
  const [done,setDone]=useState<number[]>([])
  const steps=[
    {Icon: Calculator, title:t('Hajmni hisoblang','Рассчитайте объём'),
      body:t('Loyihadagi markani tanlang. Maydon va qalinlikni kiritsangiz, kalkulyator necha kub beton kerakligini ko‘rsatadi.',
        'Выберите марку по проекту. Введите площадь и толщину слоя, чтобы узнать объём бетона.')},
    {Icon: ClipboardList, title:t('So‘rov qoldiring','Оставьте заявку'),
      body:t('Hisoblangan hajm va marka formaga o‘tadi. Telefon raqamingizni, obyekt manzilini va quyish sanasini yozing.',
        'Объём и марка перенесутся в форму. Укажите телефон, адрес объекта и дату заливки.')},
    {Icon: PhoneCall, title:t('Yetkazishni kelishib oling','Согласуйте доставку'),
      body:t('Operator yetkazish haqini alohida hisoblaydi. Telefon orqali jami to‘lovni va mikser keladigan vaqtni kelishib olasiz.',
        'Оператор позвонит и отдельно рассчитает доставку. Вместе вы согласуете итоговую сумму и время приезда миксера.')}
  ]
  const items=[
    t('Loyihadagi beton markasi va hajmini tekshirdim.','Сверил марку и объём бетона с проектом.'),
    t('Mikser uchun kirish yo‘li va to‘xtash joyini tayyorladim.','Подготовил подъезд и место для миксера.'),
    t('Betonni qayerga tushirishni ustalar bilan kelishdim.','Согласовал с бригадой место разгрузки.'),
    t('Haydovchi uchun aniq manzil va aloqa raqami tayyor.','Подготовил точный адрес и телефон для водителя.')
  ]
  return <section className="section wrap guide" id="buyurtma" data-nav>
    <h2>{t('Buyurtma','Как сделать')} <em>{t('berish tartibi','заказ')}</em></h2>
    <ol className="steps">{steps.map(({Icon,title,body})=>
      <li key={title}><Icon size={34} strokeWidth={1.8}/><h3>{title}</h3><p>{body}</p></li>
    )}</ol>
    <div className="ready">
      <div className="pour-image"><img src="/images/quyish.webp" alt={t('Mikserdan beton quyish jarayoni','Заливка бетона из миксера')} width="1448" height="1086" loading="lazy"/></div>
      <div className="ready-copy">
        <h2>{t('Mikser kelishidan','До приезда')} <em>{t('oldin','миксера')}</em></h2>
        <div className="progress-line"><span aria-live="polite">{done.length===items.length?t('Hammasi tayyor','Всё готово'):t('Tayyor bandlarni belgilang','Отметьте выполненные пункты')}</span><b>{done.length} / {items.length}</b></div>
        <progress aria-label={t('Tayyorgarlik','Подготовка')} value={done.length} max={items.length}/>
        {items.map((item,i)=><label key={i} className="ready-check">
          <input type="checkbox" checked={done.includes(i)} onChange={e=>setDone(e.target.checked?[...done,i]:done.filter(x=>x!==i))}/>
          <span><Check size={15} strokeWidth={3}/></span>{item}
        </label>)}
        <button className="btn primary" onClick={onOrder}>{t('Buyurtma berish','Оставить заявку')}</button>
      </div>
    </div>
  </section>
}

export function Questions({ru}:Props) {
  const t=(uz:string,russian:string)=>ru?russian:uz
  const faqs=[
    [t('Narxga yetkazib berish ham kiradimi?', 'Доставка входит в цену?'),
     t('Yo‘q. Jadvalda 1 m³ betonning naqd narxi ko‘rsatilgan. Yetkazish haqini bilish uchun obyekt manzili va beton hajmini ayting. Operator jami summani siz bilan kelishadi.',
       'Нет. В таблице указана цена 1 м³ бетона при оплате наличными. Сообщите адрес объекта и объём, чтобы оператор рассчитал доставку и согласовал с вами общую сумму.')],
    [t('100 m² maydonga necha kub beton ketadi?', 'Сколько бетона нужно на 100 м²?'),
     t('Qalinlik 10 sm bo‘lsa, 100 × 0,10 = 10 m³ beton kerak. Qalinlik 15 sm bo‘lsa, shu maydon uchun 15 m³ ketadi. Bu misollarda qo‘shimcha zaxira hisobga olinmagan.',
       'При толщине 10 см потребуется 100 × 0,10 = 10 м³. Если слой составляет 15 см, на ту же площадь нужно 15 м³. Оба примера даны без запаса.')],
    [t('Qaysi beton markasini tanlashim kerak?', 'Какую марку бетона выбрать?'),
     t('Markani qurilish loyihasidan oling yoki muhandisingizdan aniqlashtiring. Hali bilmasangiz, formadagi «Hali bilmayman» tanlovini qoldirib, narx bo‘yicha maslahat so‘rashingiz mumkin.',
       'Уточните марку в проекте или у инженера. Если пока не знаете марку, оставьте в форме вариант «Пока не знаю» и запросите консультацию по стоимости.')],
    [t('Beton qalinligi har xil bo‘lsa, hajmni qanday hisoblayman?', 'Как считать объём при разной толщине слоя?'),
     t('Maydonni qalinligi bir xil qismlarga ajrating. Har bir qism hajmini alohida hisoblab, natijalarni qo‘shing. Yig‘indini «Tayyor hajm» bo‘limiga kiriting. Zaxirani jami hajmga bir marta qo‘shing.',
       'Разбейте площадь на участки с одинаковой толщиной. Рассчитайте каждый участок и сложите объёмы. Введите сумму в разделе «Объём». Запас добавляйте один раз к общему объёму.')],
    [t('Kechasi yoki dam olish kuni buyurtma bersam bo‘ladimi?', 'Можно ли оформить заказ ночью или в выходной?'),
     t('Ha, zavod har kuni 24 soat ishlaydi. So‘rovda quyish sanasini yozing. Mikserning kelish vaqtini operator bilan oldindan kelishib oling.',
       'Да, завод работает круглосуточно, без выходных. Укажите дату заливки в заявке и заранее согласуйте время приезда миксера с оператором.')]
  ]
  return <section id="savollar" className="section wrap faq" data-nav>
    <div><h2>{t('Ko‘p so‘raladigan','Частые')} <em>{t('savollar','вопросы')}</em></h2>
      <a className="call-help" href="tel:+998972960707"><PhoneCall size={19}/>+998 97 296 07 07</a></div>
    <div className="questions">{faqs.map(([q,a],i)=>
      <details key={i}><summary>{q}<Plus size={22}/></summary><p>{a}</p></details>
    )}</div>
  </section>
}