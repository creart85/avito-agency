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

function wheel(x, y, size) {
  return `<g transform="translate(${x} ${y}) scale(${size})">
    <ellipse cx="-8" rx="33" ry="37" fill="#060f21"/>
    <ellipse rx="29" ry="37" fill="#182944" stroke="#384863" stroke-width="3"/>
    <ellipse rx="19" ry="25" fill="#bed0e6"/>
    <ellipse rx="14" ry="19" fill="#586e8b" stroke="#eff8ff" stroke-width="3"/>
    <ellipse rx="10" ry="14" fill="none" stroke="#11233f" stroke-width="5" stroke-dasharray="4 5"/>
    <ellipse rx="6" ry="8" fill="#d9e8ff"/>
  </g>`;
}

// Original vector illustration, not a photograph of the client's fleet.
function trailer() {
  return `<svg class="cv-truck" viewBox="0 0 960 306" role="img" aria-label="Иллюстрация тягача с полуприцепом" xmlns="http://www.w3.org/2000/svg">
    <path d="M4 250 706 176l251 21-694 109z" fill="#081529"/>
    <path d="m94 243 778-64 75 13-702 99z" fill="#050f22"/>
    <path d="m130 182 804-41v50l-716 76z" fill="#091122"/>
    <path d="M220 41 355 8l582 37-606 13z" fill="#b9d1f6"/>
    <path d="m220 41 111 17v139l-111-6z" fill="#597eb8"/>
    <path d="m331 58 606-13v121l-606 40z" fill="#b6cbeb"/>
    <path d="m335 60 598-13v109l-598 38z" fill="#e1edfc"/>
    <path d="M335 194 476 57l36-1-141 136zm49-3L523 56l410-9v109z" fill="#c5dbf6"/>
    <path d="M598 178 729 51l204-4v109z" fill="#aecdf5"/>
    <path d="M766 167 890 48l43-1v109z" fill="#8fb5e5"/>
    <path d="M335 63 933 50M335 181l598-36" fill="none" stroke="#fff" stroke-width="3" opacity=".8"/>
    ${Array.from({length: 17},(_,i) => {
      const t=i/(20-i*.2), x=342+t*585;
      return `<path d="M${x.toFixed(1)} ${(64-13*t).toFixed(1)}v${(121-24*t).toFixed(1)}" stroke="#42638f" opacity=".23" stroke-width="2"/>`;
    }).join('')}
    <path d="M331 198l605-39v11l-605 41z" fill="#4a6387"/>
    <path d="m339 201 592-39" fill="none" stroke="#fb9b4f" stroke-width="4" stroke-dasharray="28 6"/>
    <path d="m450 208 246-17v19l-246 20zm-3 27 238-20v6l-238 21z" fill="#8ba6ca"/>
    <path d="m465 212 205-15v5l-205 16z" fill="#dcecff"/>
    <path d="m692 211 11-27 145-10 10 21z" fill="#1c2d45" stroke="#839cc1" stroke-width="4"/>
    ${wheel(728,212,.81)}${wheel(780,207,.78)}${wheel(830,201,.76)}
    <path d="m881 174 52-5v21l-52 4z" fill="#91abcb"/>
    <path d="m925 172 9-1v12l-9 1z" fill="#ff9944"/>
    <path d="m230 217 201-13 12 35-213 24z" fill="#415372"/>
    ${wheel(333,251,1)}${wheel(398,244,.98)}
    <path d="m295 253 12-36 110-10 18 28" stroke="#849bbd" stroke-width="6" fill="none"/>
    <path d="M52 133 65 57Q68 29 99 24L193 9q28-3 47 15l41 37 2 154-65 25-32 31-139-20z" fill="#3377cf"/>
    <path d="M52 133 65 57Q68 29 99 24l103 8-17 116z" fill="#5397eb"/>
    <path d="m191 31 48-7 39 36-87 5z" fill="#2460b6"/>
    <path d="m185 141 11-74 82-6 2 155-36 7-22-12-34 9z" fill="#174685"/>
    <path d="m264 66 8 147m-74-79 54-3v75h-52z" stroke="#4678b9" stroke-width="2" fill="none"/>
    <path d="m64 62 126 7-6 8-122-8z" fill="#adcfff"/>
    <path d="m64 74 119 7-8 56-121-9z" fill="#0c2442"/>
    <path d="m71 79 66 5-49 42-29-2zm79 6 25 2-36 44-31-3z" fill="#31547a"/>
    <path d="m206 77 43-2v50l-50 9z" fill="#09223f" stroke="#4c83c9" stroke-width="3"/>
    <path d="m209 80 38-2-42 41z" fill="#446993"/>
    <path d="m242 139 8-1v6h-8zM53 136l127 10-1 6-124-9z" fill="#9ccaff"/>
    <path d="m53 149 130 10 1 98-135-12z" fill="#2056a9"/>
    <path d="m63 160 105 8-5 72-99-9z" fill="#0c1e39"/>
    <path d="m67 169 99 8m-99 4 98 8m-98 5 97 8m-96 5 94 8m-94 4 93 9" stroke="#547294" stroke-width="4"/>
    <path d="m45 225 145 13-1 33-145-15z" fill="#2c6bc6"/>
    <path d="m73 234 88 8-4 18-82-9z" fill="#101d32"/>
    <path d="m45 230 19 2 4 11-23-3zm124 11 20 1v11l-22-2z" fill="#f3f8ff"/>
    <path d="m46 245 18 2m108 9 14 2" stroke="#ff9d4c" stroke-width="4"/>
    <path d="m51 101-16-2v23m146-20 16 2-2 23" stroke="#09213a" stroke-width="5" fill="none"/>
    <path d="M30 105h10v22H30zm160 2h13v23h-13z" fill="#17355d"/>
    <path d="m116 44 12 1m13 1 12 1m12 1 12 1" stroke="#fff5c9" stroke-width="4"/>
    ${wheel(232,258,1.08)}
    <path d="M190 263q4-56 44-58 34-2 45 43l9-1v-12q-26-57-71-38l-27 15z" fill="#2e65b6"/>
    <path d="M191 258q7-51 41-53 34-1 47 42" stroke="#80aeeb" stroke-width="4" fill="none"/>
    <path d="m254 170 12-1v10l-12 1z" fill="#ff9944"/>
  </svg>`;
}

function schedule() {
  const days = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт'];
  return `<div class="cv-week" role="img" aria-label="Пример плотного расписания занятий без имён и времени уроков">
    <div class="week-heading">Пример учебной недели</div>
    <div class="week-days" aria-hidden="true">${days.map(day =>
      `<div><b>${day}</b><i></i><i></i><i></i></div>`).join('')}</div>
  </div>`;
}

const visuals = {
  semitrailers: () => `
    ${metric('≈36 млн ₽', 'Расчётный оборот за первый месяц')}
    <div class="cv-equation">9 сделок × 4 млн ₽ <span>средний чек</span></div>
    ${trailer()}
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
      ${schedule()}
    </div>
    <div class="cv-note">3 апреля – 3 июня<span class="cv-details"> · Авито<br>78 контактов за 63 755 ₽</span></div>`,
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
  'gates-crimea': ['32', 'контакта за неделю по 124,1 ₽', bars([['28 янв. – 3 фев.',32,'32'],['5 янв. – 3 фев.',98,'98']]), 'Неделя входит в общий период'],
  cosmetology: ['41', 'контакт на мезотерапию за 4 648 ₽', bars([['Мезотерапия',41,'41'],['Другие процедуры',29,'29']]), 'Два объявления · 17 фев. – 18 марта'],
  'water-drilling': ['28', 'контактов по 910,5 ₽ за 17–25 июля', flow('18 просмотров','7 контактов'), 'Одно объявление · 22–28 июля'],
  'furniture-novosibirsk': ['608', 'контактов по 489,1 ₽ за два месяца', bars([['Октябрь',357,'357'],['Ноябрь',251,'251']]), '28 295 просмотров'],
  'electricians-recruitment': ['588', 'контактов по 206,9 ₽', bars([['7–13 мая',86,'86'],['7–27 мая',361,'361'],['7 мая – 11 июня',588,'588']]), 'Нарастающим итогом · 2026 год'],
  'ozon-recruitment': ['−29%', 'Стоимость контакта', bars([['7–21 августа',124.1,'124,1 ₽'],['29 авг. – 3 сент.',88.1,'88,1 ₽']]), '1 263 контакта за последние 6 дней'],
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
    ${trailer()}
    <div class="cv-deal"><div><b>47 000 ₽</b> за привлечение одной сделки с учётом расходов на Авито, ведение и менеджера</div></div>`,
  'retail-recruitment': () => `
    ${outcome('С 80% до 98%', 'укомплектованности штата')}
    ${bars([['Было',80,'80%'],['Стало',98,'98%']],100)}
    <div class="cv-positions">Около <b>608</b> дополнительно закрытых рабочих мест</div>`,
  'math-tutor': () => `
    ${outcome('<small>Более</small> 100 000 ₽', 'дополнительного дохода в месяц с Авито')}
    ${schedule()}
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
  'gates-crimea': () => `
    ${outcome('32 контакта', 'за неделю')}
    ${flow('Цена контакта','124,1 ₽')}`,
  cosmetology: () => `
    ${outcome('41 контакт', 'по объявлению о мезотерапии')}
    ${flow('Расходы на Авито','4 648 ₽')}`,
  'water-drilling': () => `
    ${outcome('28 контактов', 'на старте продвижения')}
    ${flow('Цена контакта','910,5 ₽')}`,
  'furniture-novosibirsk': () => `
    ${outcome('608 контактов', 'за два месяца')}
    ${bars([['Первый месяц',357,'357'],['Второй месяц',251,'251']])}`,
  'electricians-recruitment': () => `
    ${outcome('588 контактов', 'по вакансиям электромонтажников')}
    ${flow('Цена контакта','206,9 ₽')}`,
  'ozon-recruitment': () => `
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
