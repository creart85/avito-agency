import test from 'node:test';
import assert from 'node:assert/strict';
import { services, packages } from '../dist/data.js';

// A missing implementation must fail an assertion, not hide behind a mock.
let api = {};
try { api = await import('../dist/calculator.js'); }
catch (error) { if (error.code !== 'ERR_MODULE_NOT_FOUND') throw error; }
const catalog = { services, packages };
function calculate(state) {
  assert.equal(typeof api.calculateEstimate, 'function', 'Расчёт ещё не реализован');
  return api.calculateEstimate(state, catalog);
}

test('empty selections do not charge a default package', () => {
  const result = calculate({ mode: 'packages' });
  assert.equal(result.valid, true);
  assert.equal(result.firstMonth, 0);
  assert.equal(result.hasSelection, false);
});

test('all three monthly rates are fixed, including when combined with a launch', () => {
  const rates = [
    ['monthly-range', 'Базовый', 35000],
    ['monthly-volume', 'Масштабирование', 50000],
    ['monthly-scale', 'Интенсивный', 70000]
  ];
  const monthly = packages.filter(item => item.type === 'monthly');
  assert.deepEqual(monthly.map(item => [item.id, item.name, item.price]), rates);
  assert.deepEqual(monthly.map(item => item.limits.match(/\d[\d ]*\d/g)), [
    ['1 000'], ['1 001', '4 000', '100'], ['4 001', '8 000']
  ]);
  assert.deepEqual(monthly.filter(item => item.recommended).map(item => item.id), ['monthly-volume']);
  for (const { id, price } of monthly) {
    const solo = calculate({ mode: 'packages', monthlyId: id });
    assert.deepEqual([solo.oneTime, solo.monthly, solo.firstMonth, solo.from], [0, price, price, false]);
    for (const [launchId, launchPrice] of [['launch-basic', 25000], ['launch-expanded', 45000]]) {
      const result = calculate({ mode: 'packages', launchId, monthlyId: id });
      assert.deepEqual([result.oneTime, result.monthly, result.firstMonth], [launchPrice, price, launchPrice + price]);
      assert.deepEqual(result.lines.map(line => line.from), [true, false]);
      assert.ok(api.buildEstimateText(result).includes(`Ежемесячно: ${api.formatMoney(price)}`));
    }
  }
});

test('the first paid consultation counts once towards the first month of management', () => {
  const consultation = services.find(item => item.id === '01');
  assert.equal(consultation.price, 5000);
  assert.equal(consultation.unit, '60 минут');
  assert.equal(services.find(item => item.id === '02').price, 6000);
  for (const { id, price } of packages.filter(item => item.type === 'monthly')) {
    const state = { mode: 'packages', monthlyId: id, consultationPaid: true };
    const estimate = calculate(state);
    assert.deepEqual([estimate.consultationCredit, estimate.monthly, estimate.firstMonth], [5000, price, price - 5000]);
    const text = api.buildEstimateText(estimate);
    assert.ok(text.includes(`Зачёт оплаченной консультации: −${api.formatMoney(5000)}`));
    assert.ok(text.includes(`Остаток за первый месяц: ${api.formatMoney(price - 5000)}`));
    const withLaunch = calculate({ ...state, launchId: 'launch-basic' });
    assert.deepEqual([withLaunch.oneTime, withLaunch.monthly, withLaunch.firstMonth], [25000, price, price + 20000]);
  }
});

test('a consultation credit requires explicit confirmation and a monthly package', () => {
  for (const [state, expected] of [
    [{ consultationPaid: true }, 0],
    [{ consultationPaid: true, launchId: 'launch-basic' }, 25000],
    [{ consultationPaid: 'false', monthlyId: 'monthly-range' }, 35000],
    [{ monthlyId: 'monthly-range', quantities: { '01': 1 } }, 35000],
    [{ mode: 'services', consultationPaid: true, monthlyId: 'monthly-range', quantities: { '01': 1, '25': 1 } }, 20000]
  ]) {
    const result = calculate(state);
    assert.equal(result.firstMonth, expected);
    assert.equal(result.consultationCredit, 0);
    assert.doesNotMatch(api.buildEstimateText(result), /Зачёт оплаченной/);
  }
});

test('retired rates cannot be selected as management packages', () => {
  for (const monthlyId of ['monthly-local', 'monthly-regional', 'monthly-growth']) {
    const result = calculate({ monthlyId, consultationPaid: true });
    assert.equal(result.valid, false);
    assert.equal(result.firstMonth, null);
    assert.equal(api.buildEstimateText(result), '');
  }
});

test('individual work totals use rate times quantity and one month', () => {
  const result = calculate({ mode: 'services', quantities: { '01': 1, '10': 2, '25': 1 } });
  assert.deepEqual([result.oneTime, result.monthly, result.firstMonth], [9000, 15000, 24000]);
  assert.equal(result.from, false);
  assert.equal(result.lines.find(line => line.id === '10').amount, 4000);
});

test('creative bundles use the new price per set of ten images', () => {
  const result = calculate({ mode: 'services', quantities: { '16': 2 } });
  assert.equal(result.oneTime, 10000);
  assert.equal(result.lines[0].unit, '10 изображений / 1 продукт');
});

test('monthly service quantity counts account units in one month', () => {
  const result = calculate({ mode: 'services', quantities: { '25': 2 } });
  assert.deepEqual([result.oneTime, result.monthly, result.firstMonth], [0, 30000, 30000]);
});

test('switching modes cannot double-charge saved inactive selections', () => {
  const state = { launchId: 'launch-basic', monthlyId: 'monthly-range', quantities: { '01': 1 } };
  assert.equal(calculate({ ...state, mode: 'packages' }).firstMonth, 60000);
  assert.equal(calculate({ ...state, mode: 'services' }).firstMonth, 5000);
});

test('negative fractional nonnumeric and unsafe quantities cannot produce a quote', () => {
  for (const input of ['-1', '1.5', 'hello', 'Infinity', Infinity, Number.MAX_SAFE_INTEGER + 1, '1e3']) {
    const result = calculate({ mode: 'services', quantities: { '01': input } });
    assert.equal(result.valid, false, String(input));
    assert.equal(result.firstMonth, null);
    assert.ok(result.errors['01']);
  }
});

test('empty edited quantity is zero and numeric strings are accepted', () => {
  assert.equal(calculate({ mode: 'services', quantities: { '01': '' } }).firstMonth, 0);
  assert.equal(calculate({ mode: 'services', quantities: { '01': ' 2 ' } }).firstMonth, 10000);
});

test('safe quantity whose monetary product overflows cannot show a rounded total', () => {
  const result = calculate({ mode: 'services', quantities: { '01': Number.MAX_SAFE_INTEGER } });
  assert.equal(result.valid, false);
  assert.equal(result.firstMonth, null);
});

test('unknown package or service cannot silently disappear from the quote', () => {
  assert.equal(calculate({ mode: 'packages', launchId: 'missing' }).valid, false);
  assert.equal(calculate({ mode: 'packages', launchId: 'monthly-base' }).valid, false);
  assert.equal(calculate({ mode: 'services', quantities: { missing: 1 } }).valid, false);
  assert.equal(calculate({ mode: 'services', quantities: { '13': 1 } }).valid, false);
});

test('copied quote includes selected work periods totals and excluded budget', () => {
  const result = calculate({ mode: 'services', quantities: { '01': 1, '10': 2, '25': 1 } });
  assert.equal(typeof api.buildEstimateText, 'function');
  const text = api.buildEstimateText(result).replaceAll('\u00a0', ' ').replaceAll('\u202f', ' ');
  assert.match(text, /Консультация по продвижению на Авито/);
  assert.match(text, /Уникальное объявление/);
  assert.match(text, /2 × 2 000/);
  assert.match(text, /Разово: 9 000 ₽/);
  assert.match(text, /Ежемесячно: 15 000 ₽/);
  assert.match(text, /Первый месяц: 24 000 ₽/);
  assert.match(text, /Рекламный бюджет.*отдельно/);
});
