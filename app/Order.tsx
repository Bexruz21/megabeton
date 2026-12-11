'use client'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { X, CheckCircle2, ChevronDown, LoaderCircle } from 'lucide-react'
import { decimal, displayPhone, grades, localDate, maxVolume, numberText, prices, uzbekPhone, type Grade } from '../lib/concrete'

export type OrderPreset = { grade?: Grade, volume?: number }
export default function Order({ preset, close, ru }: {preset: OrderPreset, close: () => void, ru: boolean}) {
  const t = (uz:string, russian:string) => ru ? russian : uz
  const ref = useRef<HTMLDialogElement>(null)
  const [grade, setGrade] = useState<Grade | ''>(preset.grade || '')
  const [volume,setVolume] = useState(preset.volume?.toString().replace('.',',') ?? '')
  const [phone,setPhone] = useState('')
  const [pending,setPending] = useState(false)
  const [error,setError] = useState('')
  const [id,setId] = useState('')
  const m3 = decimal(volume,maxVolume)
  useEffect(() => {
    const dialog = ref.current!
    dialog.showModal()
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { dialog.close(); document.body.style.overflow = prev }
  }, [])
  async function send(e:FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (pending) return
    const data = Object.fromEntries(new FormData(e.currentTarget))
    if (String(data.name).trim().length < 2) return setError(t('Ismingizni kiriting.', 'Укажите имя.'))
    if (!uzbekPhone(phone)) return setError(t('Telefon raqamingizni to‘liq kiriting.', 'Введите номер телефона полностью.'))
    if (volume && !m3) return setError(t('Hajmni m³ da tekshiring.', 'Проверьте объём в м³.'))
    setError(''); setPending(true)
    try {
      const res = await fetch('/api/orders', {method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({...data,grade,volume,phone,lang:ru?'ru':'uz'}),signal:AbortSignal.timeout(15000)})
      if (res.status===429) {setError(t('Bu raqamdan hozirgina so‘rov kelib tushdi. 30 soniyadan keyin qayta urinib ko‘ring.', 'Заявка с этого номера уже поступила. Повторите через 30 секунд.'));return}
      if(res.status===400) {setError(t('Kiritilgan ma’lumotlarni tekshiring.', 'Проверьте введённые данные.'));return}
      if (!res.ok) throw new Error()
      const result = await res.json() as {id?: string}
      if (!result.id) throw new Error()
      setId(result.id)
    } catch {setError(t('So‘rovni tasdiqlab bo‘lmadi. Qayta urining yoki bizga qo‘ng‘iroq qiling.', 'Не удалось подтвердить отправку. Повторите попытку или позвоните нам.'))}
    finally {setPending(false)}
  }
  const dismiss = () => { if(!pending) close() }
  return <dialog className="modal" ref={ref} aria-labelledby="order-title" onCancel={e=>{e.preventDefault();dismiss()}} onClick={e=>{if (e.target===e.currentTarget) dismiss()}}>
    <div className="dialog-pad">
      <button className="close" onClick={dismiss} disabled={pending} aria-label={t('Yopish','Закрыть')}><X/></button>
      {id ? <div className="success" role="status">
        <CheckCircle2 size={56} color="var(--red)"/>
        <h2 id="order-title">{t('So‘rovingiz qabul qilindi', 'Заявка принята')}</h2>
        <p>{t('So‘rov raqami', 'Номер заявки')} <b>#{id}</b>. {t('Buyurtma tafsilotlarini kelishish uchun siz bilan telefon orqali bog‘lanamiz.', 'Свяжемся с вами по телефону, чтобы уточнить детали заказа.')}</p>
        <button className="btn primary" onClick={close}>{t('Yopish','Закрыть')}</button>
      </div> : <>
      <h2 id="order-title">{t('Buyurtma berish','Оставить заявку')}</h2>
      <p>{t('Ism va telefon raqamingizni qoldiring. Yetkazish narxi va vaqtini siz bilan kelishamiz.', 'Оставьте имя и номер телефона. Согласуем с вами стоимость и время доставки.')}</p>
      <form onSubmit={send} onChange={()=>setError('')}>
        <input type="text" className="honey" name="website" autoComplete="off" tabIndex={-1} aria-hidden="true"/>
        <div className="formrow">
          <label>{t('Ismingiz','Ваше имя')} *<input name="name" autoComplete="given-name" placeholder={t('Ism','Имя')} required minLength={2} maxLength={70}/></label>
          <label>{t('Telefon raqami','Телефон')} *<span className="phone-field"><span>+998</span><input type="tel" inputMode="tel" name="phone" required autoComplete="tel-national" value={phone} placeholder="97 000 00 00" onChange={e=>setPhone(displayPhone(e.target.value))}/></span></label>
        </div>
        <div className="formrow">
          <label>{t('Beton markasi','Марка бетона')}<span className="selectbox"><select value={grade} onChange={e=>setGrade(e.target.value as Grade | '')}>
            <option value="">{t('Hali bilmayman','Пока не знаю')}</option>
            {grades.map(g=><option key={g} value={g}>{g}</option>)}
          </select><ChevronDown size={17}/></span></label>
          <label>{t('Hajm','Объём')} ({t('m³','м³')})<input inputMode="decimal" value={volume} maxLength={11} onChange={e=>setVolume(e.target.value)} placeholder={t('Ixtiyoriy','Необязательно')}/></label>
        </div>
        <div className="formrow delivery">
          <label>{t('Obyekt manzili','Адрес объекта')}<input name="address" maxLength={180} placeholder={t('Buxoro, ko‘cha yoki mo‘ljal','Бухара, улица или ориентир')}/></label>
          <label>{t('Quyish sanasi','Дата заливки')}<input name="date" type="date" min={localDate()}/></label>
        </div>
        <div className="modal-price" aria-live="polite">
          {grade && <div><span>{grade} · 1 {t('m³','м³')}</span><strong>{numberText(prices[grade])} {t('so‘m','сум')}</strong></div>}
          {grade && m3 && <div><span>{t('Beton uchun naqd to‘lov','Бетон за наличные')}</span><strong>{numberText(Math.round(prices[grade]*m3))} {t('so‘m','сум')}</strong></div>}
          <span>{t('Narxlar naqd to‘lov uchun. Yetkazish alohida hisoblanadi.', 'Цены указаны при оплате наличными. Доставка оплачивается отдельно.')}</span>
        </div>
        <p className="small">{t('Ma’lumotlaringizdan faqat buyurtma bo‘yicha bog‘lanish uchun foydalanamiz.', 'Данные нужны только для связи с вами по заявке.')}</p>
        {error && <div className="error" role="alert">{error} <a href="tel:+998972960707">+998 97 296 07 07</a></div>}
        <button className="btn primary wide" type="submit" disabled={pending}>{pending?<><LoaderCircle className="spin"/>{t('Yuborilmoqda…','Отправляем…')}</>:t('So‘rovni yuborish','Отправить заявку')}</button>
      </form></>}
    </div>
  </dialog>
}