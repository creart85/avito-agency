import { profile, services, packages } from './data.js?v=leads1';
import { calculateEstimate, buildEstimateText, parseQuantity, formatMoney } from './calculator.js?v=20261230';
import { initializePageNavigation } from './navigation.js?v=case-reports2';
import { initializeCaseGalleries } from './gallery.js?v=case-reports2';

const catalog = { services, packages };
const state = { mode: 'packages', launchId: '', monthlyId: '', quantities: {} };
const byId = id => document.getElementById(id);
const escapeHtml = value => String(value).replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);
let currentResult;
let previousGroupOpen = new Map();

document.querySelectorAll('[data-contact]').forEach(link => {
  const type = link.dataset.contact;
  link.href = type === 'vk' ? profile.vk : type === 'phone' ? `tel:${profile.phone}` : `mailto:${profile.email}`;
  if (type === 'phone') link.textContent = profile.phoneLabel || profile.phone;
  if (type === 'email') link.textContent = profile.email;
});

const packageGroups = [
  { type: 'launch', title: 'Разовый запуск', empty: 'Выберите вариант', none: 'Запуск пока не нужен' },
  { type: 'monthly', title: 'Ежемесячное ведение', empty: 'Выберите один из трёх пакетов', none: 'Ведение пока не нужно' }
];

function renderPackageOption(item) {
  const isLaunch = item.type === 'launch';
  return `
    <div class="plan-option">
      <label class="plan-label">
        <input type="radio" name="${item.type}" value="${item.id}">
        <span class="plan-name">${escapeHtml(item.name)}</span>
        <span class="plan-price">${formatMoney(item.price, isLaunch)}</span>
        <span class="plan-limit">${escapeHtml(item.limits)}</span>
      </label>
      ${isLaunch ? `<details class="package-details">
        <summary>Что входит</summary>
        <dl>
          <dt>Задача</dt><dd>${escapeHtml(item.description)}</dd>
          <dt>Состав работ</dt><dd>${escapeHtml(item.included)}</dd>
          <dt>Не включено</dt><dd>${escapeHtml(item.excluded)}</dd>
          <dt>Условия</dt><dd>${escapeHtml(item.note)}</dd>
        </dl>
      </details>` : ''}
    </div>`;
}

byId('package-options').innerHTML = packageGroups.map(({ type, title, none }) => `
  <details class="plan-picker" id="${type}-options">
    <summary><strong>${title}</strong><span id="${type}-selected"></span></summary>
    <fieldset>
      <legend class="sr-only">${title}</legend>
      <label class="plan-label"><input type="radio" name="${type}" value="" checked>${none}</label>
      ${packages.filter(item => item.type === type).map(renderPackageOption).join('')}
    </fieldset>
  </details>`).join('');

function syncPackageSelection() {
  for (const { type, empty } of packageGroups) {
    const item = packages.find(plan => plan.id === state[`${type}Id`]);
    byId(`${type}-selected`).textContent = item
      ? `${item.name} · ${formatMoney(item.price, type === 'launch')}`
      : empty;
    byId(`${type}-options`).classList.toggle('has-selection', Boolean(item));
  }
  for (const row of byId('monthly-rates').children) {
    row.classList.toggle('selected', row.querySelector('[data-monthly]').dataset.monthly === state.monthlyId);
  }
}

const categories = [...new Set(services.map(item => item.category))];
byId('service-count').textContent = services.length;
byId('service-options').innerHTML = categories.map((category, index) => `
  <details class="service-group" data-group="${escapeHtml(category)}" ${index === 0 ? 'open' : ''}>
    <summary><span class="group-number">0${index + 1}</span>${escapeHtml(category)}<span class="group-count" aria-label="Количество выбранных услуг" hidden></span></summary>
    <div>${services.filter(item => item.category === category).map(item => `
      <article class="service-row" data-service-id="${item.id}"><div class="service-row-main"><div class="service-row-title"><h4>${escapeHtml(item.name)}</h4><span class="service-row-price">${formatMoney(item.price)}<small>/ ${escapeHtml(item.unit)}</small></span>${item.period === 'ежемесячно' ? '<span class="monthly-label">ЕЖЕМЕСЯЧНО</span>' : ''}</div>
        <div class="quantity-control"><button type="button" data-step="-1" data-id="${item.id}" aria-label="Уменьшить: ${escapeHtml(item.name)}" disabled>−</button><label class="sr-only" for="quantity-${item.id}">Количество: ${escapeHtml(item.name)}</label><input id="quantity-${item.id}" type="text" inputmode="numeric" pattern="[0-9]*" value="0" autocomplete="off" data-quantity="${item.id}" aria-describedby="unit-${item.id} error-${item.id}"><button type="button" data-step="1" data-id="${item.id}" aria-label="Добавить: ${escapeHtml(item.name)}">+</button></div>
      </div><span class="sr-only" id="unit-${item.id}">Единица: ${escapeHtml(item.unit)}. ${item.period === 'ежемесячно' ? 'Количество расчётных единиц за один месяц.' : 'Разовая работа.'}</span>
      <p>${escapeHtml(item.description)}</p><p class="service-error" id="error-${item.id}" hidden></p>
      <details><summary>Результат и ограничения</summary><dl><dt>Что получите</dt><dd>${escapeHtml(item.result)}</dd><dt>Ограничения и доплаты</dt><dd>${escapeHtml(item.limits)}</dd></dl></details></article>`).join('')}
    </div></details>`).join('');

function updateEstimate() {
  syncPackageSelection();
  if (!state.monthlyId) state.consultationPaid = false;
  byId('credit-choice').hidden = !state.monthlyId;
  byId('consultation-paid').checked = Boolean(state.consultationPaid);
  currentResult = calculateEstimate(state, catalog);
  const result = currentResult;
  byId('estimate-credit').hidden = !result.consultationCredit;
  document.querySelector('.estimate-main span').textContent = result.consultationCredit ? 'Остаток за первый месяц' : 'Первый месяц';
  document.querySelectorAll('[data-quantity]').forEach(input => {
    const id = input.dataset.quantity;
    const error = state.mode === 'services' ? result.errors[id] : '';
    input.setAttribute('aria-invalid', String(Boolean(error)));
    byId(`error-${id}`).hidden = !error;
    byId(`error-${id}`).textContent = error || '';
    const quantity = parseQuantity(state.quantities[id]);
    const row = input.closest('[data-service-id]');
    row.classList.toggle('is-selected', quantity.valid && quantity.value > 0);
    row.querySelector('[data-step="-1"]').disabled = !quantity.valid || quantity.value === 0;
  });
  document.querySelectorAll('.service-group').forEach(group => {
    const selected = services.filter(item => item.category === group.dataset.group && parseQuantity(state.quantities[item.id]).value > 0).length;
    const badge = group.querySelector('.group-count');
    badge.hidden = selected === 0;
    badge.textContent = `выбрано ${selected}`;
  });
  byId('estimate-selection').innerHTML = result.lines.length ? result.lines.map(line => `
    <div class="estimate-line"><div><strong>${escapeHtml(line.name)}</strong><small>${line.quantity} × ${formatMoney(line.price, line.from)}${line.period === 'ежемесячно' ? ' / мес.' : ''}</small></div><button type="button" class="remove-line" data-remove="${line.id}" aria-label="Убрать: ${escapeHtml(line.name)}">×</button></div>`).join('') : '';
  byId('total-onetime').textContent = result.valid ? formatMoney(result.oneTime, result.from) : '—';
  byId('total-monthly').textContent = result.valid ? formatMoney(result.monthly) : '—';
  byId('total-first').textContent = result.valid ? formatMoney(result.firstMonth, result.from) : '—';
  byId('estimate-quick').hidden = result.valid && !result.hasSelection;
  byId('quick-label').textContent = result.consultationCredit ? 'К оплате' : 'Первый месяц';
  byId('total-quick').textContent = byId('total-first').textContent;
  const otherModeHasSelection = state.mode === 'packages'
    ? Object.values(state.quantities).some(value => parseQuantity(value).value > 0)
    : Boolean(state.launchId || state.monthlyId);
  const modeNote = byId('calculator-mode-note');
  modeNote.hidden = !otherModeHasSelection;
  modeNote.textContent = state.mode === 'packages'
    ? 'Расчёт отдельных услуг сохранён в соседней вкладке.'
    : 'Расчёт пакетов сохранён в соседней вкладке.';
  byId('estimate-announcement').textContent = result.valid && result.hasSelection
    ? `Смета обновлена. Разово: ${byId('total-onetime').textContent}. Ежемесячно: ${byId('total-monthly').textContent}. Первый месяц: ${byId('total-first').textContent}.`
    : '';
  const estimateStatus = byId('estimate-status');
  if (!result.valid) {
    estimateStatus.textContent = 'Проверьте количество услуг. Введите целое число от 0 или уменьшите слишком большое значение.';
  } else {
    estimateStatus.textContent = result.hasSelection
      ? 'Предварительный расчёт. Рекламный бюджет и сторонние сервисы оплачиваются отдельно.'
      : 'Выберите пакет или услуги для расчёта.';
  }
  byId('estimate-actions').hidden = !result.hasSelection || !result.valid;
  byId('estimate-status').classList.toggle('is-error', !result.valid);
  byId('copy-estimate').disabled = !result.valid || !result.hasSelection;
  byId('reset-estimate').disabled = !result.hasSelection && result.valid;
  byId('manual-copy').hidden = !result.valid || !result.hasSelection;
  byId('estimate-text').value = buildEstimateText(result);
  byId('copy-status').textContent = '';
}

function setMode(mode) {
  state.mode = mode;
  document.querySelectorAll('[data-mode]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.mode === mode)));
  byId('packages-panel').hidden = mode !== 'packages';
  byId('services-panel').hidden = mode !== 'services';
  byId('manual-copy').open = false;
  updateEstimate();
}

function searchServices() {
  const query = byId('service-search').value.trim().toLocaleLowerCase('ru');
  if (query && previousGroupOpen.size === 0) document.querySelectorAll('.service-group').forEach(group => previousGroupOpen.set(group.dataset.group, group.open));
  let count = 0;
  document.querySelectorAll('[data-service-id]').forEach(row => {
    const item = services.find(item => item.id === row.dataset.serviceId);
    const matches = `${item.name} ${item.category}`.toLocaleLowerCase('ru').includes(query);
    row.hidden = !matches;
    if (matches) count++;
  });
  document.querySelectorAll('.service-group').forEach(group => {
    group.hidden = ![...group.querySelectorAll('[data-service-id]')].some(row => !row.hidden);
    if (query && !group.hidden) group.open = true;
    else if (!query && previousGroupOpen.has(group.dataset.group)) group.open = previousGroupOpen.get(group.dataset.group);
  });
  if (!query) previousGroupOpen.clear();
  byId('clear-search').hidden = !query;
  byId('no-results').hidden = count > 0;
  byId('search-status').textContent = query ? `Найдено услуг: ${count}. Выбранные скрытые услуги остаются в смете.` : `Показаны все услуги (${services.length}).`;
}

document.querySelectorAll('[data-mode]').forEach(button => button.addEventListener('click', () => setMode(button.dataset.mode)));
byId('monthly-rates').addEventListener('click', event => {
  const row = event.target.closest('[data-monthly]');
  if (!row || event.ctrlKey || event.shiftKey || event.metaKey) return;
  state.monthlyId = row.dataset.monthly;
  document.querySelector(`input[name="monthly"][value="${state.monthlyId}"]`).checked = true;
  setMode('packages');
  byId('monthly-options').open = false;
  byId('calculator').open = true;
  byId('calculator-title').focus({ preventScroll: true });
  byId('calculator').scrollIntoView({block: 'start'});
});

function followServicesLink() {
  if (['#services','#calculator','#estimate'].includes(location.hash)) {
    byId('calculator').open = true;
    if (location.hash === '#services') setMode('services');
    requestAnimationFrame(() => document.getElementById(location.hash.slice(1))?.scrollIntoView({block: 'start'}));
  }
}
window.addEventListener('hashchange', followServicesLink);
byId('package-options').addEventListener('change', event => {
  if (event.target.matches('input[type="radio"]')) {
    state[event.target.name === 'launch' ? 'launchId' : 'monthlyId'] = event.target.value;
    updateEstimate();
  }
});
byId('service-options').addEventListener('input', event => {
  if (!event.target.matches('[data-quantity]')) return;
  state.quantities[event.target.dataset.quantity] = event.target.value;
  updateEstimate();
});
byId('service-options').addEventListener('focusout', event => {
  if (event.target.matches('[data-quantity]') && event.target.value.trim() === '') event.target.value = '0';
});
byId('service-options').addEventListener('click', event => {
  const button = event.target.closest('[data-step]');
  if (!button) return;
  const id = button.dataset.id;
  const quantity = parseQuantity(state.quantities[id]);
  if (!quantity.valid) { byId(`quantity-${id}`).focus(); return; }
  state.quantities[id] = Math.max(0, quantity.value + Number(button.dataset.step));
  byId(`quantity-${id}`).value = state.quantities[id];
  updateEstimate();
});
byId('estimate-selection').addEventListener('click', event => {
  const button = event.target.closest('[data-remove]');
  if (!button) return;
  const id = button.dataset.remove;
  const index = [...byId('estimate-selection').querySelectorAll('[data-remove]')].indexOf(button);
  if (state.mode === 'packages') {
    const type = packages.find(item => item.id === id).type;
    state[type === 'launch' ? 'launchId' : 'monthlyId'] = '';
    document.querySelector(`input[name="${type}"][value=""]`).checked = true;
  } else { delete state.quantities[id]; byId(`quantity-${id}`).value = '0'; }
  updateEstimate();
  const remaining = byId('estimate-selection').querySelectorAll('[data-remove]');
  (remaining[Math.min(index, remaining.length - 1)] || byId('estimate-title')).focus({ preventScroll: true });
});
byId('reset-estimate').addEventListener('click', () => {
  if (state.mode === 'packages') {
    state.launchId = ''; state.monthlyId = '';
    document.querySelectorAll('#package-options input[value=""]').forEach(input => input.checked = true);
  } else {
    state.quantities = {};
    document.querySelectorAll('[data-quantity]').forEach(input => input.value = '0');
  }
  updateEstimate();
  byId('estimate-title').focus({ preventScroll: true });
});
byId('service-search').addEventListener('input', searchServices);
byId('clear-search').addEventListener('click', () => { byId('service-search').value = ''; searchServices(); byId('service-search').focus(); });
document.querySelectorAll('a[href="#services"]').forEach(link => {
  link.addEventListener('click', () => {
    byId('calculator').open = true;
    setMode('services');
  });
});
byId('consultation-paid').addEventListener('change', event => {
  state.consultationPaid = event.target.checked;
  updateEstimate();
});
byId('copy-estimate').addEventListener('click', async () => {
  const text = buildEstimateText(currentResult);
  if (!text) return;
  try {
    await navigator.clipboard.writeText(text);
    byId('copy-status').textContent = 'Расчёт скопирован. Можно вставить его в сообщение.';
  } catch {
    byId('manual-copy').open = true;
    byId('estimate-text').focus();
    byId('estimate-text').select();
    byId('copy-status').textContent = 'Браузер не разрешил копирование. Скопируйте выделенный текст ниже.';
  }
});
updateEstimate();
followServicesLink();
byId('calculator-layout').hidden = false;
initializePageNavigation();
initializeCaseGalleries();
