import test from 'node:test';
import assert from 'node:assert/strict';
import { caseStudies } from '../dist/cases-data.js';
import { renderCaseStudy } from '../build-cases.mjs';

test('each project keeps its original statistical periods', () => {
  const groups = new Map(caseStudies.map(({id, reports}) => [id, reports]));
  assert.equal(groups.get('accounting').length, 1);
  for (const id of ['cosmetology', 'furniture', 'motorcycles']) {
    assert.equal(groups.get(id).length, 3);
  }
  assert.match(groups.get('furniture')[0].caption, /608/);
  assert.match(groups.get('furniture')[1].caption, /357/);
  assert.match(groups.get('cosmetology')[2].caption, /63/);
});

test('each story displays only its own reports as a text list, in order', () => {
  for (const study of caseStudies) {
    const card = renderCaseStudy(study);
    assert.match(card, /<details class="case-story"/, study.id);
    assert.match(card, /<button [^>]*class="go-to-stats"/, study.id);
    const stats = card.split('class="project-stats"')[1];
    assert.ok(stats, study.id);
    assert.match(stats, /<h4\b[^>]*>[^<]*Статистика/i, study.id);
    const list = stats.match(/<(?:ol|ul)\b[^>]*>([\s\S]*?)<\/(?:ol|ul)>/)?.[1];
    assert.ok(list, study.id);
    assert.doesNotMatch(list, /<(?:a|img|picture|svg|video|iframe)\b/i, study.id);
    const rows = [...list.matchAll(/<li\b[^>]*>([\s\S]*?)<\/li>/g)].map(([, row]) =>
      row.replace(/<\/strong>\s*<span>/, ' · ').replace(/<[^>]*>/g, '').trim());
    assert.deepEqual(rows, study.reports.map(({ caption }) => caption), study.id);
  }
});
