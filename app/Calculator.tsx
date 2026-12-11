'use client'
import { useState } from 'react'
import { Truck, Info, Calculator as CalculatorIcon } from 'lucide-react'
import { grades, numberText, prices, quote, reserves, type Grade, type Mode } from '../lib/concrete'
import type { OrderPreset } from './Order'

export default function Calculator({ru, grade, choose, open}: {ru:boolean, grade:Grade, choose:(g:Grade)=>void, open:(preset:OrderPreset)=>void}) {
  const t = (uz:string, russian:string) => ru ? russian : uz
  const [mode,setMode] = useState<Mode>('area')
  const [reserve,setReserve] = useState(0)
  const [values,setValues] = useState({area:'100',depth:'10',length:'10',width:'10',volume:'10'})
  const result=quote({mode,reserve,grade,...values})
  const unit = t('m³','м³'), money = t('so‘m','сум')
  const modes: [Mode,string][] = [['area',t('Maydon','Площадь')],['sides',t('Uzunlik × eni','Длина × ширина')],['volume',t('Tayyor hajm','Объём')]]
  function field(key:keyof typeof values, label:string, unit:string) {
    return <label className="field">{label}<span className="measurement">
      <input type="text" inputMode="decimal" autoComplete="off" aria-label={label+' ('+unit+')'} maxLength={12}
        value={values[key]} onChange={e=>setValues({...values,[key]:e.target.value})}/>
      <span>{unit}</span>
    </span></label>
  }
  return <section id="kalkulyator" data-nav className="calc-section section">
    <div className="wrap">
      <h2>{t('Beton','Калькулятор')} <em>{t('kalkulyatori','бетона')}</em></h2>
      <div className="calculator">
        <div className="inputs">
          <div className="tabs" role="group" aria-label={t('Hisoblash usuli','Способ расчёта')}>{modes.map(([m,name])=><button key={m} type="button" aria-pressed={mode===m} onClick={()=>setMode(m)}>{name}</button>)}</div>
          <div className={'measurements '+mode}>
            {mode==='area' && field('area',t('Quyish maydoni','Площадь заливки'),t('m²','м²'))}
            {mode==='sides' && <>{field('length',t('Uzunligi','Длина'),t('m','м'))}{field('width',t('Eni','Ширина'),t('m','м'))}</>}
            {mode==='volume' ? field('volume',t('Beton hajmi','Объём бетона'),unit) : field('depth',t('Qatlam qalinligi','Толщина слоя'),t('sm','см'))}
          </div>
          <fieldset>
            <legend>{t('Beton markasi','Марка бетона')}</legend>
            <div className="grade-options">{grades.map(g=>
              <button key={g} onClick={()=>choose(g)} aria-pressed={g===grade}>{g}</button>
            )}</div>
          </fieldset>
          <fieldset className="reserve">
            <legend>{t('Qo‘shimcha zaxira','Запас бетона')}</legend>
            <div>{reserves.map(r=><button key={r} aria-pressed={r===reserve} onClick={()=>setReserve(r)}>{r?'+'+r+'%':t('Zaxirasiz','Без запаса')}</button>)}</div>
          </fieldset>
        </div>
        <div className="result grid-bg">
          <div className="result-top"><CalculatorIcon size={23}/>{t('Hisob natijasi','Результат расчёта')}</div>
          <div className="total" aria-live="polite">
            <div className="net unit-price"><span>{grade} · 1 {unit}</span><b>{numberText(prices[grade])} {money}</b></div>
            <div className="net">{t('Sof hajm','Объём без запаса')} <b>{result?numberText(result.net):'—'} {unit}</b></div>
            <div className="net">{t('Zaxira','Запас')} <b>{reserve}%</b></div>
            <div className="net">{t('Jami hajm','Итоговый объём')} <b>{result?numberText(result.volume):'—'} {unit}</b></div>
            <hr/>
            <span>{t('Beton uchun naqd to‘lov','Стоимость бетона за наличные')}</span>
            <strong>{result?numberText(result.total):'—'} <small>{money}</small></strong>
          </div>
          {result?<p><Truck size={20}/>{t('Yetkazish narxi manzilga qarab alohida hisoblanadi.','Доставку рассчитаем отдельно по адресу объекта.')}</p>:<p role="alert">{t('O‘lchamlarni tekshiring. Noldan katta son kiriting, kasr qismi 3 xonagacha.','Проверьте размеры. Введите положительные числа до 3 знаков после запятой.')}</p>}
          <button className="btn white wide" disabled={!result} onClick={()=>result&&open({grade,volume:result.volume})}>{t('Buyurtma berish','Оставить заявку')}</button>
        </div>
      </div>
      <div className="note"><Info size={18}/><span>{t('Tekis qatlam uchun hajm maydonni metrdagi qalinlikka ko‘paytirib hisoblanadi. Asos notekis bo‘lsa, haqiqiy sarf farq qilishi mumkin. Yakuniy narxni operator tasdiqlaydi.','Для ровного слоя площадь умножается на толщину в метрах. Из-за неровностей основания фактический расход может отличаться. Итоговую стоимость подтвердит оператор.')}</span></div>
    </div>
  </section>
}