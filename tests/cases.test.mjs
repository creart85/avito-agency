import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { caseStudies } from '../dist/cases-data.js';
import { caseGalleries } from '../dist/gallery.js';
import { renderCasesSection, renderCaseStudy } from '../build-cases.mjs';

test('the 17 existing and two new projects have complete stories and their own available evidence', () => {
  assert.equal(caseStudies.length, 19);
  assert.equal(new Set(caseStudies.map(study => study.id)).size, 19);
  assert.equal(new Set(caseStudies.map(study => study.galleryId)).size, 19);
  const frames = caseStudies.flatMap(study => {
    for (const field of ['task', 'work', 'result', 'benefit', 'category', 'summary', 'note']) {
      assert.ok(study[field]?.trim(), `${study.id}: missing ${field}`);
    }
    assert.ok(study.images[study.coverIndex ?? 0]);
    assert.deepEqual(caseGalleries[study.galleryId].items, study.images);
    return study.images;
  });
  assert.equal(frames.length, 46);
  assert.equal(new Set(frames.map(frame => frame.src)).size, 46);
  for (const frame of frames) {
    assert.match(frame.src, /^\.\/assets\/case-studies\/[a-z0-9-]+\.(png|jpg)$/);
    assert.ok(fs.existsSync(new URL(`../dist/${frame.src}`, import.meta.url)), frame.src);
    assert.ok(frame.caption && frame.alt && frame.width > 0 && frame.height > 0);
  }
});

test('published static stories and screenshot links stay synchronized with the catalog', () => {
  const html = fs.readFileSync(new URL('../dist/index.html', import.meta.url), 'utf8');
  const section = html.match(/<!-- CASES:START -->\n([\s\S]*?)\n    <!-- CASES:END -->/)?.[1];
  assert.equal(section, renderCasesSection(), 'Run node build-cases.mjs after editing the case catalog');
});

test('previous highlights retain their approved contact counts and evidence after reordering', () => {
  const section = renderCasesSection();
  const cards = [...section.matchAll(/<article[^>]+data-case-id="([\w-]+)"[\s\S]*?<\/article>/g)];
  assert.equal(cards.length, caseStudies.length);
  const highlights = [
    ['medical-equipment', '38 контактов', '413,6 ₽'],
    ['bankruptcy-law', '175 контактов', '236,8 ₽'],
    ['ozon-recruitment', '1 263 контакта', '88,1 ₽'],
  ];
  highlights.forEach(([id, value, price]) => {
    const [card, renderedId] = cards.find(([, key]) => key === id);
    const study = caseStudies.find(item => item.id === id);
    const evidence = study.images[study.coverIndex ?? 0];
    assert.equal(renderedId, id);
    assert.ok(card.includes(value) && card.includes(price));
    assert.ok(evidence.caption.includes(value) && evidence.caption.includes(price));
    assert.ok(card.includes(`src="${evidence.src}"`));
  });
});

test('private source references and editorial notes do not enter public case content', () => {
  const publicCopy = JSON.stringify(caseStudies) + renderCasesSection();
  assert.doesNotMatch(publicCopy, /drive\.google|docs\.google|source-\d+|внутренн[а-я]*\s+заметк/iu);
});

test('case prose is escaped before it becomes HTML', () => {
  const input = { ...caseStudies[0], summary: '<script>alert("unsafe")</script> & текст' };
  const rendered = renderCaseStudy(input);
  assert.doesNotMatch(rendered, /<script>/);
  assert.match(rendered, /&lt;script&gt;alert\(&quot;unsafe&quot;\)&lt;\/script&gt; &amp; текст/);
});

test('the first nine stories are ordered by business result and the old IDs stay reachable', () => {
  const section = renderCasesSection();
  const ids = [...section.matchAll(/data-case-id="([\w-]+)"/g)].map(([,id]) => id);
  const primary = ['semitrailers','retail-recruitment','math-tutor','online-business-lawyer','accounting',
    'car-alarms','medical-equipment','event-entertainment','motorcycles'];
  assert.deepEqual(ids.slice(0,9), primary);
  assert.deepEqual(ids.slice(9).sort(), ['bankruptcy-law','cosmetology','electricians-recruitment','food-production-recruitment',
    'furniture-novosibirsk','gates-crimea','industrial-equipment','ozon-recruitment','water-drilling','web-seo']);
  assert.match(section,/data-featured-count="9"/);
  assert.match(section,/Все 19 кейсов/);
  assert.equal(section.match(/Кейс и статистика/g).length, 19);
  for (const id of primary) {
    const study = caseStudies.find(item => item.id === id);
    const card = renderCaseStudy(study);
    for (const field of ['kind','before','after','action','period','budget','niche','metric','outcome']) {
      assert.ok(study[field].length > 2);
      assert.ok(card.includes(study[field].replaceAll('>','&gt;')), id+' '+field);
    }
    assert.ok(study.details.length && card.includes('Статистика Авито'));
    for (const frame of study.images) assert.ok(card.includes(frame.src));
  }
  assert.throws(() => renderCasesSection([caseStudies[0],caseStudies[0]]),/Duplicate/);
});

test('results distinguish money, hiring estimates, orders and historic periods', () => {
  const html = id => renderCaseStudy(caseStudies.find(item => item.id === id));
  assert.match(html('semitrailers'), /9 (сделок|продаж)/);
  assert.match(html('semitrailers'), /второй месяц[^.]*13/i);
  assert.match(html('retail-recruitment'), /608/);
  assert.match(html('retail-recruitment'), /оценк|расчёт/);
  assert.match(html('car-alarms'), /104 657,50/);
  assert.match(html('event-entertainment'), /64 039,55/);
  assert.match(html('medical-equipment'), /1 200/);
  assert.match(html('medical-equipment'), /2025/);
  assert.match(html('medical-equipment'), /2026/);
});

test('priority cases use anonymized industry labels', () => {
  assert.deepEqual(caseStudies.slice(0, 9).map(study => study.niche), [
    'Спецтехника', 'Найм в сеть магазинов', 'Репетитор по математике',
    'Юрист для онлайн-бизнеса', 'Бухгалтерские услуги', 'Автосигнализации',
    'Медицинское оборудование', 'Организация праздников', 'Мототехника',
  ]);
  assert.doesNotMatch(renderCasesSection(), /(?:drive|docs)\.google\.com|file:\/\/|\/research\//iu);
});

test('all case previews show results before the full report and use comparable scales', () => {
  const previews = caseStudies.map(study => renderCaseStudy(study).split('<details')[0]);
  for (const preview of previews) {
    assert.match(preview, /class="cv-visual/);
    assert.match(preview, /class="cv-metric"/);
    assert.doesNotMatch(preview, /class="project-report"/);
  }
  const bars = index => [...previews[index].matchAll(/--cv-part:([\d.]+)%/g)].map(hit => Number(hit[1]));
  assert.deepEqual(bars(1), [80, 98]);
  assert.deepEqual(bars(6), [100, Number((413.6 / 1682.9 * 100).toFixed(3))]);
  assert.match(previews[2], /Пример учебной недели/);
  assert.doesNotMatch(previews[2], /Иллюстрация/);
  assert.match(previews[7], /132 контакта[\s\S]*12 заказов/);
  assert.match(previews[8], /15 продаж[\s\S]*вместо 10[\s\S]*Рост продаж на 50%/);
  assert.match(renderCaseStudy(caseStudies[8]).split('<details')[1], /Июль[\s\S]*Август/);
  for (const preview of previews) {
    assert.match(preview,/class="case-badge">КЕЙС/);
    assert.doesNotMatch(preview,/по данным|по словам|со слов|cv-note|\. п\.|января|июня|октября|декабря/);
  }
  assert.match(previews[1],/С 80% до 98%[\s\S]*608/);
  assert.match(previews[5],/225 000 ₽[\s\S]*330 000 ₽[\s\S]*до прочих расходов и налогов/);
});

test('the first three previews lead to one invitation, then six compact priority cases', () => {
  const section = renderCasesSection();
  const [highlights, rest] = section.split('<aside class="cases-invite">');
  assert.equal(highlights.match(/data-case-id=/g).length, 3);
  assert.match(rest, /Хотите добиться результата в своей нише\? <strong>Обсудим ваш проект<\/strong>/);
  assert.match(rest, /class="action cases-review"[^>]+>Получить бесплатный разбор/);
  const compact = [...rest.matchAll(/data-case-id="([\w-]+)" data-compact/g)];
  assert.deepEqual(compact.map(([,id]) => id), caseStudies.slice(3, 9).map(item => item.id));
});

test('the flagship thumbnail opens the original April report and each story offers a direct review', () => {
  const first = caseStudies[0];
  const card = renderCaseStudy(first).split('<details')[0];
  assert.ok(card.includes(`class="case-proof" href="${first.images[0].src}" data-gallery="${first.galleryId}" data-gallery-index="0"`));
  assert.ok(card.includes(`<img src="${first.images[0].src}"`));
  for (const study of caseStudies) {
    const report = renderCaseStudy(study).split('<div class="project-report">')[1];
    assert.match(report, /class="action case-booking" data-contact="vk" data-action="review" href="https:\/\/vk\.me\/creart85"[^>]+>Получить бесплатный разбор/);
  }
});
