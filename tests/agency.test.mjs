import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { renderRates, renderTestimonials } from '../build-cases.mjs';
import { caseGalleries } from '../dist/gallery.js';
import { profile, services } from '../dist/data.js';

const page = readFileSync(new URL('../dist/index.html',import.meta.url),'utf8');
test('hero, cases, diagnostic, audit and rates appear in order', () => {
  let index = -1;
  for (const id of ['hero-title','trust','cases','problems','approach','consultation','packages','calculator','about','contact']) {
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
  const hero = page.slice(page.indexOf('<h1 '),page.indexOf('id="trust"'));
  assert.match(hero,/class="action" data-action="review"[^>]+>Получить бесплатный разбор[\s\S]*?data-action="checklist"[^>]+><span>Получить чек-лист бесплатно/);
  assert.match(hero,/Получить чек-лист бесплатно<\/span><small>20 пунктов проверки аккаунта<\/small><\/a>/);
  assert.match(hero.replace(/<[^>]+>/g,''),/Заявки стали дороже\? Бюджет вырос, а клиентов больше не стало\?/);
  assert.match(hero,/Найду, где вы теряете клиентов и деньги\./);
  assert.doesNotMatch(hero,/hero-proof|36 млн|80%|98%/);
  assert.match(hero,/avito-account-checklist\.pdf[^>]*download=[^>]+>Скачать PDF/);
  assert.doesNotMatch(page, /<form|type="tel"|отправлю чек-лист|заявка отправлена|t\.me\//iu);
  assert.match(page,/class="quick-review"[^>]*data-action="review"/);
  assert.equal(profile.vk,'https://vk.me/creart85');
  assert.match(page,/href="https:\/\/vk\.me\/creart85"[^>]*>Записаться на бесплатный разбор/);
  assert.doesNotMatch(page, /<a [^>]*href="https:\/\/vk\.ru\/creart85"/);
  for (const [,key,href] of page.matchAll(/data-contact="(\w+)"[^>]*? href="([^"]+)"/g))
    assert.equal(href,{vk:profile.vk,phone:'tel:'+profile.phone,email:'mailto:'+profile.email}[key]);
  for(const id of ['privacy','cookie-notice','payment','requisites','nav-materials','downloads','creatives','start']) assert.ok(page.includes('id="'+id+'"'));
  assert.ok(page.includes('https://disk.yandex.ru/i/RMxvPdBpujUudQ') && page.includes('https://aavito1.ru/#pay'));
});

test('the trust strip, funnel and budget diagram each present one distinct message', () => {
  const trust = page.match(/<section class="trust"[\s\S]*?<\/section>/)[0];
  assert.deepEqual([...trust.matchAll(/<li><strong>(.*?)<\/strong>/g)].map(m=>m[1]),['150+','10 457','Более 4 лет','Лично']);
  const funnel = page.match(/<section id="problems"[\s\S]*?<\/section>/)[0];
  assert.deepEqual([...funnel.matchAll(/<li[^>]*>(.*?)<\/li>/g)].map(m=>m[1]),['Показы','Просмотры','Обращения','Сделки']);
  assert.doesNotMatch(funnel,/work-matrix/);
  assert.match(funnel,/Моя цель — продажи, а не красивые цифры в отчёте/);
  assert.match(funnel,/Получить бесплатный разбор/);
  for(const name of ['work-steps','work-economics']) {
    const block=page.slice(page.indexOf(name));
    assert.equal(block.slice(0,block.search(/<\/(?:ul|ol)>/)).match(/<li\b/g).length,6);
  }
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
  assert.match(section, /четыре полные работы при отдельном заказе/);
  assert.match(section, /На разборе вы поймёте, почему теряете заявки, куда уходит рекламный бюджет и что исправить в первую очередь/);
  assert.match(section, /зачту 5 000 ₽ в оплату первого месяца/);
});

test('each client creative opens the corresponding project report', () => {
  const examples = page.slice(page.indexOf('id="approach-examples"'),page.indexOf('class="proof-total work-economics"'));
  const reports = [...examples.matchAll(/class="ad-report" href="([^"]+)" data-gallery="([^"]+)" data-gallery-index="(\d+)"/g)];
  assert.equal(reports.length, 3);
  assert.equal(examples.match(/class="ad-image"/g).length, 3);
  for (const [,url,key,index] of reports) assert.equal(url,caseGalleries[key].items[Number(index)].src);
  assert.match(examples,/по проекту за указанный период/);
  assert.doesNotMatch(examples,/training-/);
});

test('empty or unapproved testimonials render no section and approved text is escaped', () => {
  const fields = {niche:'A', problem:'B', result:'C', quote:'<x>', attribution:'D'};
  assert.equal(renderTestimonials(), '');
  assert.equal(renderTestimonials([{...fields, verified:true},{...fields, approved:true}]),'');
  const approved = {...fields, verified:true, approved:true};
  assert.equal(renderTestimonials([{...approved, attribution:' '}]),'');
  const html = renderTestimonials(Array(4).fill(approved));
  assert.equal(html.match(/<article>/g).length, 3);
  assert.match(html,/&lt;x&gt;/);
  assert.doesNotMatch(page,/id="reviews-title"/);
});
