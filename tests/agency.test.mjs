import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { renderRates } from '../build-cases.mjs';
import { profile, services } from '../dist/data.js';

const page = readFileSync(new URL('../dist/index.html',import.meta.url),'utf8');
test('hero, cases, diagnostic, audit and rates appear in order', () => {
  let index = -1;
  for (const id of ['hero-title','cases','problems','approach','consultation','packages','calculator','about','contact']) {
    const next = page.indexOf('id="'+id+'"');
    assert.ok(next > index,id);
    index = next;
  }
  assert.equal((page.match(/<h1 /g)||[]).length,1);
  assert.match(page,/Привожу клиентов/);
  assert.doesNotMatch(page,/Авито как система продаж/);
  const ids = [...page.matchAll(/\sid="([^"]+)"/g)].map(([,id])=>id);
  assert.equal(ids.length,new Set(ids).size);
  for (const [,id] of page.matchAll(/href="#([^"]+)"/g)) assert.ok(ids.includes(id),id);
});

test('real lead magnet and direct contact links, no form or false delivery', () => {
  const hero = page.slice(page.indexOf('<h1 '),page.indexOf('<!-- CASES:START -->'));
  assert.match(hero,/avito-account-checklist\.pdf[^>]*download=[^>]+>[\s\S]*Получить чек-лист бесплатно/);
  assert.match(hero,/20 пунктов/);
  assert.doesNotMatch(page, /<form|type="tel"|отправлю чек-лист|заявка отправлена|t\.me\//iu);
  assert.match(page,/class="quick-checklist"[^>]+download=/);
  assert.match(page,/href="https:\/\/vk.ru\/creart85"[^>]*>Записаться на бесплатный разбор/);
  for (const [,key,href] of page.matchAll(/data-contact="(\w+)" href="([^"]+)"/g))
    assert.equal(href,{vk:profile.vk,phone:'tel:'+profile.phone,email:'mailto:'+profile.email}[key]);
  for(const id of ['privacy','cookie-notice','payment','requisites','nav-materials','downloads','creatives','start']) assert.ok(page.includes('id="'+id+'"'));
  assert.ok(page.includes('https://disk.yandex.ru/i/RMxvPdBpujUudQ') && page.includes('https://aavito1.ru/#pay'));
});

test('published price table matches the calculator and the paid consultation is distinct', () => {
  const rates=page.match(/<!-- RATES:START -->\n([\s\S]*?)\n    <!-- RATES:END -->/)[1];
  assert.equal(rates,renderRates());
  assert.equal(rates.match(/data-monthly=/g).length,3);
  assert.deepEqual([...rates.matchAll(/class="rate-price">([\d\s]+) ₽/g)].map(([,n])=>Number(n.replace(/\s/g,''))),[35000,50000,70000]);
  assert.doesNotMatch(rates,/(?:20|55|85)\s?000|шести пакет/);
  assert.match(page,/<details id="calculator" class="budget-fold">/);
  assert.equal(services.find(s=>s.id==='01').price,5000);
  assert.equal(services.find(s=>s.id==='02').price,6000);
  assert.match(page,/Платная консультация<\/dt><dd>5 000 ₽ \/ 60 мин/);
  assert.match(page,/Первичный разбор<\/dt><dd><strong>0 ₽/);
  assert.match(page,/Экспресс-аудит аккаунта<\/h3><span>6 000 ₽/);
  assert.doesNotMatch(page, /из шести пакетов|0 ₽ вместо/);
});

test('only the introductory review compares the four list prices with a free session', () => {
  const section = page.match(/<section id="consultation"[\s\S]*?<\/section>/)[0];
  assert.match(section, /<h2 id="consult-title">Бесплатный разбор вашего продвижения на Авито<\/h2>/);
  const ids = ['02', '04', '26', '11'];
  const prices = ids.map(id => services.find(service => service.id === id).price);
  const rows = [...section.matchAll(/<li data-service-id="(\d+)">[\s\S]*?<span>([\d ]+) ₽<\/span>/g)];
  assert.deepEqual(rows.map(row => row[1]), ids);
  assert.deepEqual(rows.map(row => Number(row[2].replaceAll(' ', ''))), prices);
  const total = prices.reduce((sum, price) => sum + price, 0);
  assert.equal(total, 19000);
  assert.match(section, /Четыре работы по прайсу<\/dt><dd><s>19 000 ₽<\/s>/);
  assert.match(section, /Первичный разбор<\/dt><dd><strong>0 ₽<\/strong>/);
  assert.doesNotMatch(page.replace('<s>19 000 ₽</s>', ''), /<(?:del|s)\b/i);
  assert.ok(section.includes('Вы поймёте, что мешает вашим объявлениям привлекать клиентов и какие конкретные шаги помогут это изменить'));
  assert.ok(section.includes('data-contact="vk" href="' + profile.vk + '"'));
  assert.match(section, /Записаться на бесплатный разбор/);
});
