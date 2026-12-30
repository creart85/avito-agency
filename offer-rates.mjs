import { packages, profile } from './dist/data.js';
import { formatMoney } from './dist/calculator.js';

const escape = value => String(value).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]);
const differences = {
  'monthly-range': ['Готовим объявления', 'Следим за ценой обращения'],
  'monthly-volume': ['Сравниваем города и товары', 'Перераспределяем бюджет'],
  'monthly-scale': ['Управляем автозагрузкой', 'Проверяем качество обращений']
};

export function renderRates() {
  return packages.filter(plan => plan.type === 'monthly').map(plan => {
    const points = differences[plan.id];
    if (!points) throw Error('Missing plan details for ' + plan.id);
    return `          <article class="rate${plan.recommended ? ' recommended' : ''}">
            <p class="rate-price">${formatMoney(plan.price)} <span>/ месяц</span></p>
            <h3>${escape(plan.name)}</h3>
            <p class="offer-for">${escape(plan.description)}</p>
            <p class="rate-limit">${escape(plan.limits)}</p>
            <ul class="offer-diff" role="list">${points.map(point => '<li>' + escape(point) + '</li>').join('')}</ul>
            <a class="offer-chat" data-contact="vk" href="${escape(profile.vk)}" target="_blank" rel="noopener noreferrer" aria-label="Обсудить пакет «${escape(plan.name)}» ВКонтакте">Обсудить пакет <svg width="20" height="20" aria-hidden="true"><use href="#i-diagonal"></use></svg></a>
            <a class="offer-calc" href="#calculator" data-monthly="${escape(plan.id)}" aria-label="Рассчитать бюджет для пакета «${escape(plan.name)}»">Рассчитать бюджет <svg width="18" height="18" aria-hidden="true"><use href="#i-next"></use></svg></a>
          </article>`;
  }).join('\n');
}
