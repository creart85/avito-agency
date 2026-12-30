// Card charts summarize the approved studies. Only comparable units share a scale.
function bars(rows, max = Math.max(...rows.map(([, value]) => value))) {
  return `<div class="cv-bars">${rows.map(([label, value, display]) =>
    `<div><span>${label}</span><b>${display}</b><i aria-hidden="true" style="--cv-part:${(value / max * 100).toFixed(3)}%"></i></div>`
  ).join('')}</div>`;
}

function metric(value, caption) {
  return outcome(value, caption);
}

function flow(first, last) {
  return `<div class="cv-flow"><span>${first}</span><svg width="26" height="18" viewBox="0 0 26 18" aria-hidden="true"><path d="M1 9h23m-7-7 7 7-7 7" fill="none" stroke="currentColor" stroke-width="2"/></svg><span>${last}</span></div>`;
}

const visuals = {
  semitrailers: () => `
    ${metric('≈36 млн ₽', 'Расчётный оборот за первый месяц')}
    <div class="cv-equation">9 сделок × 4 млн ₽ <span>средний чек</span></div>
    ${flow('58 контактов', '9 сделок')}
    <div class="cv-deal">
      <div><b>47 000 ₽</b>за сделку с учётом Авито, ведения и менеджера</div>
      <div class="cv-details"><b>65 000 ₽</b>ведение за месяц</div>
    </div>
    <div class="cv-note"><span class="cv-details">Запуск с нуля · </span>Апрель 2025 · По данным Артура</div>`,
  'retail-recruitment': () => `
    ${metric('+18 п. п.', 'Укомплектованность по данным HR')}
    ${bars([['Было',80,'80%'],['Стало',98,'98%']],100)}
    <div>≈608 дополнительно занятых рабочих мест по расчёту</div>
    <div class="cv-note">1 сент. – 10 фев.<span class="cv-details"> · Часть данных расчётная<br>≈6 318 контактов · Авито ≈1,25 млн ₽<br>Ведение 50 000 ₽/мес.</span></div>`,
  'math-tutor': () => `
    <div class="cv-tutor">
      <div>${metric('&gt;100 000 ₽', 'Дополнительный доход в месяц')}
        <div>Расписание на год вперёд по данным Артура</div>
      </div>
      <div class="cv-flow"><b>78 контактов за 2 месяца</b></div>
    </div>
    <div class="cv-note">3 апреля – 3 июня<span class="cv-details"> · Расходы на Авито 63 755 ₽</span></div>`,
  'online-business-lawyer': () => `
    ${metric('×1,5', 'Доход к затратам по оценке клиента')}
    ${bars([['Денежные вложения',53637.34,'53,6 тыс. ₽'],['Оценочный доход',80456,'80–81 тыс. ₽']])}
    <div class="cv-note">Запуск с нуля · 7 марта – 6 апреля 2026</div>`,
  accounting: () => `
    ${metric('69 000 ₽', 'Сумма договоров по данным клиента')}
    ${flow('978 просмотров','199 контактов')}
    <div class="cv-details">106,1 ₽ за контакт</div>
    <div class="cv-note">Авито · 1–30 апреля</div>`,
  'car-alarms': () => `
    ${metric('≈330 000 ₽', 'Заработок со слов клиента за два месяца')}
    <div class="cv-split" aria-hidden="true"><i style="width:${104657.5/330000*100}%"></i></div>
    <div class="cv-cost"><span>Авито и ведение</span><b>104 657,50 ₽</b></div>
    <div class="cv-cost"><span>Остаток до прочих расходов и налогов</span><b>≈225 000 ₽</b></div>
    <div class="cv-note">18 января – 17 марта · 383 контакта<br>За 14 дней запись на месяц по словам клиента</div>`,
  'medical-equipment': () => `
    ${metric('−75%', 'Стоимость контакта в 2025 году')}
    ${bars([['12 авг. – 11 сент.',1682.9,'1 682,9 ₽'],['1–21 октября',413.6,'413,6 ₽']])}
    <div class="cv-note">38 контактов за 21 день</div>`,
  'event-entertainment': () => `
    ${metric('123 150 ₽', 'Сумма заказов за 17 дней по данным клиента')}
    <div class="cv-funnel">
      <div>132 контакта</div>
      <svg viewBox="0 0 220 54" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 0H220V8H0zM100 46H120V54H100z" fill="currentColor"/>
        <path d="M0 8H220C220 30 120 22 120 46H100C100 22 0 30 0 8Z" fill="#acc9f1"/>
      </svg>
      <b>12 заказов · 9,1%</b>
    </div>
    <div class="cv-note">7–23 декабря 2026</div>`,
  motorcycles: () => `
    ${metric('+50%', 'Рост продаж по данным мотосалона')}
    <div class="cv-columns">
      <div><b>10</b><i style="height:32px"></i>Июль</div>
      <div><b>15</b><i style="height:48px"></i>Август</div>
    </div>
    <div class="cv-note">Контакт на Авито<br>1–31 июля · 999,3 ₽<br>1–29 августа · 924,6 ₽</div>`
};

// For overlapping reports, compare the snapshots without adding them.
const archive = {
  'gates': ['32', 'контакта за неделю по 124,1 ₽', bars([['28 янв. – 3 фев.',32,'32'],['5 янв. – 3 фев.',98,'98']]), 'Неделя входит в общий период'],
  cosmetology: ['41', 'контакт на мезотерапию за 4 648 ₽', bars([['Мезотерапия',41,'41'],['Другие процедуры',29,'29']]), 'Два объявления · 17 фев. – 18 марта'],
  'water-drilling': ['28', 'контактов по 910,5 ₽ за 17–25 июля', flow('18 просмотров','7 контактов'), 'Одно объявление · 22–28 июля'],
  'furniture': ['608', 'контактов по 489,1 ₽ за два месяца', bars([['Октябрь',357,'357'],['Ноябрь',251,'251']]), '28 295 просмотров'],
  'electricians-recruitment': ['588', 'контактов по 206,9 ₽', bars([['7–13 мая',86,'86'],['7–27 мая',361,'361'],['7 мая – 11 июня',588,'588']]), 'Нарастающим итогом · 2026 год'],
  'warehouse-recruitment': ['−29%', 'Стоимость контакта', bars([['7–21 августа',124.1,'124,1 ₽'],['29 авг. – 3 сент.',88.1,'88,1 ₽']]), '1 263 контакта за последние 6 дней'],
  'food-production-recruitment': ['2 389', 'контактов по 76,9 ₽', flow('52 208 просмотров','4,6% в контакт'), '18 июня – 17 июля 2026'],
  'industrial-equipment': ['270', 'контактов по 465,3 ₽', flow('11 861 просмотр','270 контактов'), '16 января – 16 апреля'],
  'web-seo': ['В 4,3 раза', 'дешевле стал контакт в аккаунте', bars([['1–8 июня',5821.7,'5 821,7 ₽'],['16–22 июня',1342.7,'1 342,7 ₽']]), 'С 3 до 17 контактов за период'],
  'bankruptcy-law': ['175', 'контактов по 236,8 ₽', flow('1 669 просмотров','10,5% в контакт'), '11 октября – 10 ноября']
};

export function renderCaseVisual(study) {
  const { id } = study;
  const style = id === 'semitrailers' ? 'cv-feature' : id === 'retail-recruitment' ? 'cv-hiring' : '';
  if (Object.hasOwn(visuals,id)) return `<div class="cv-visual ${style}">${visuals[id]()}</div>`;
  if (!Object.hasOwn(archive,id)) throw Error('Missing case visual: '+id);
  const [value, caption, chart, period] = archive[id];
  return `<div class="cv-visual">${metric(value,caption)}${chart}<div class="cv-note">${period}</div></div>`;
}

// The cards highlight the outcome. Exact reporting periods, sources and calculations
// are rendered separately in the full report, including when JavaScript is unavailable.
function outcome(number, caption, lead = '') {
  return `<div class="cv-metric">${lead ? `<span>${lead}</span>` : ''}<strong>${number}</strong><span>${caption}</span></div>`;
}
const contactCost = (before, beforeText, after, afterText) =>
  bars([['Было', before, beforeText], ['Стало', after, afterText]]);

const previews = {
  semitrailers: () => `
    ${outcome('<small>Около</small> 36 млн ₽', 'продаж за первый месяц')}
    <div class="cv-equation">9 сделок × 4 млн ₽ <span>средний чек</span></div>
    ${flow('58 контактов', '9 сделок')}
    <div class="cv-deal"><div><b>47 000 ₽</b> за привлечение одной сделки с учётом расходов на Авито, ведение и менеджера</div></div>`,
  'retail-recruitment': () => `
    ${outcome('С 80% до 98%', 'укомплектованности штата')}
    ${bars([['Было',80,'80%'],['Стало',98,'98%']],100)}
    <div class="cv-positions">Около <b>608</b> дополнительно закрытых рабочих мест</div>`,
  'math-tutor': () => `
    ${outcome('<small>Более</small> 100 000 ₽', 'дополнительного дохода в месяц с Авито')}
    <div class="cv-flow"><b>78 контактов за 2 месяца</b></div>
    <div>Расписание занятий на год вперёд</div>`,
  'online-business-lawyer': () => `
    ${outcome('в 1,5 раза', 'больше, чем вложила', 'Заработала')}
    ${bars([['Вложено',53637.34,'53,6 тыс. ₽'],['Заработано',80456,'≈80–81 тыс. ₽']])}`,
  accounting: () => `
    ${outcome('69 000 ₽', 'договоры на постоянное ведение')}
    <div class="cv-flow"><b>199 контактов</b> за первый месяц продвижения</div>`,
  'car-alarms': () => `
    ${outcome('<small>Около</small> 225 000 ₽', 'за два месяца после расходов на Авито и ведение')}
    <div class="cv-split" aria-hidden="true"><i style="width:${104657.5/330000*100}%"></i></div>
    <div class="cv-key"><span>Расходы</span><span>Остаток</span></div>
    <div class="cv-gross">≈330 000 ₽ заработано за два месяца</div>
    <div class="cv-limit">Остаток до прочих расходов и налогов</div>`,
  'medical-equipment': () => `
    ${outcome('на 75%', 'в 2025 году', 'Снизил стоимость контакта')}
    ${contactCost(1682.9,'1 682,9 ₽',413.6,'413,6 ₽')}`,
  'event-entertainment': () => `
    ${outcome('123 150 ₽','заказов за 17 дней')}
    ${flow('132 контакта', '12 заказов')}`,
  motorcycles: () => `
    ${outcome('15 продаж', 'вместо 10')}
    <div class="cv-columns"><div>Было 10<i style="height:32px"></i></div><div>Стало 15<i style="height:48px"></i></div></div>
    <div class="cv-growth">Рост продаж на 50%</div>`,
  'gates': () => `
    ${outcome('32 контакта', 'за неделю')}
    ${flow('Цена контакта','124,1 ₽')}`,
  cosmetology: () => `
    ${outcome('41 контакт', 'по объявлению о мезотерапии')}
    ${flow('Расходы на Авито','4 648 ₽')}`,
  'water-drilling': () => `
    ${outcome('28 контактов', 'на старте продвижения')}
    ${flow('Цена контакта','910,5 ₽')}`,
  'furniture': () => `
    ${outcome('608 контактов', 'за два месяца')}
    ${bars([['Первый месяц',357,'357'],['Второй месяц',251,'251']])}`,
  'electricians-recruitment': () => `
    ${outcome('588 контактов', 'по вакансиям электромонтажников')}
    ${flow('Цена контакта','206,9 ₽')}`,
  'warehouse-recruitment': () => `
    ${outcome('на 29%', 'по вакансиям на складах', 'Снизил стоимость контакта')}
    ${contactCost(124.1,'124,1 ₽',88.1,'88,1 ₽')}`,
  'food-production-recruitment': () => `
    ${outcome('2 389 контактов', 'по вакансиям на производстве')}
    ${flow('Цена контакта','76,9 ₽')}`,
  'industrial-equipment': () => `
    ${outcome('270 контактов', 'по оборудованию и услугам')}
    ${flow('Цена контакта','465,3 ₽')}`,
  'web-seo': () => `
    ${outcome('в 4,3 раза', 'по всему аккаунту', 'Снизил стоимость контакта')}
    ${contactCost(5821.7,'5 821,7 ₽',1342.7,'1 342,7 ₽')}`,
  'bankruptcy-law': () => `
    ${outcome('175 контактов', 'по услугам банкротства и реструктуризации')}
    ${flow('Цена контакта','236,8 ₽')}`
};

export function renderCasePreview({ id }) {
  if (!Object.hasOwn(previews, id)) throw Error('Missing case preview: ' + id);
  const theme = id === 'semitrailers' ? ' cv-feature' : id === 'retail-recruitment' ? ' cv-hiring' : '';
  return `<div class="cv-visual${theme}">${previews[id]()}</div>`;
}
