import fs from 'node:fs';
import { pathToFileURL } from 'node:url';
import { caseStudies } from './dist/cases-data.js';
import { packages } from './dist/data.js';
import { formatMoney } from './dist/calculator.js';

const escapeHtml = value => String(value).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]);
const icon = name => `<svg width="20" height="20" aria-hidden="true"><use href="#i-${name}"></use></svg>`;
const text = value => value.split(/\n\n+/).map(line => `<p>${escapeHtml(line)}</p>`).join('');
const safeId = id => /^[a-z0-9-]+$/.test(id);
const figures = count => `${count} ${count === 1 ? 'снимок' : count < 5 ? 'снимка' : 'снимков'}`;

export function renderCaseStudy(study) {
  if (!safeId(study.id) || !safeId(study.galleryId)) throw Error('Invalid case ID');
  const primary = Boolean(study.niche);
  if (primary && !study.details?.length) throw Error('Missing results: ' + study.id);
  const title = escapeHtml(study.category);
  const sections = primary
    ? [['Было', study.before], ['Что сделали', study.action], ['Стало', study.after]]
    : [['Задача клиента', study.task], ['Что сделали', study.work], ['Результат в цифрах', study.result], ['Что получил клиент', study.benefit]];
  if (sections.some(([, value]) => !value?.trim()) || !study.images[study.coverIndex ?? 0]) throw Error('Incomplete story: ' + study.id);
  const story = sections.map(([label, copy]) => `<div><dt>${label}</dt><dd>${escapeHtml(copy)}</dd></div>`).join('');
  const previews = study.images.map(({src, width, height, alt, caption}, index) => {
    if (!/^\.\/assets\/case-studies\/[a-z0-9-]+\.(jpg|png)$/.test(src)) throw Error('Invalid image address: ' + study.id);
    return `<a href="${src}" data-gallery="${study.galleryId}" data-gallery-index="${index}" aria-haspopup="dialog">
                    <img width="${Number(width)}" height="${Number(height)}" loading="lazy" decoding="async" src="${src}" alt="${escapeHtml(alt)}">
                    <span>${escapeHtml(caption)} ${icon('zoom')}</span>
                  </a>`;
  }).join('\n                  ');
  return `        <article class="project" id="case-${study.id}" data-case-id="${study.id}" aria-label="${title}">
          <div class="project-heading">
            <h3>${title}</h3>
            ${primary ? icon(study.id) : ''}
          </div>
          ${primary ? `<p class="project-kind">${escapeHtml(study.kind)}</p>` : ''}
          <div class="project-fact">
            <strong>${escapeHtml(primary ? study.metric : study.value + study.suffix)}</strong>
            <p>${escapeHtml(study.label)}</p>
          </div>
          ${primary ? `<dl class="project-steps">${story}</dl>
          <div class="project-cost">${escapeHtml(study.period)}<br>${escapeHtml(study.budget)}</div>` : text(study.summary)}
          <details class="case-story">
            <summary><span>Посмотреть кейс</span>${icon('diagonal')}</summary>
            <div class="project-report">
              <div class="project-copy">
                ${primary ? text(study.summary) + study.details.map(text).join('') : `<dl class="project-steps">${story}</dl>`}
                <p class="case-source">${escapeHtml(study.note)}</p>
              </div>
              <div class="project-shots">
                <h4>Статистика Авито <span>${figures(study.images.length)}</span></h4>
                ${previews}
              </div>
            </div>
          </details>
        </article>`.replace(/^ +$/gm, '');
}

export function renderCasesSection(studies = caseStudies) {
  if (new Set(studies.map(item => item.id)).size !== studies.length) throw Error('Duplicate case IDs');
  const primary = studies.filter(item => item.niche);
  const ordered = [...primary, ...studies.filter(item => !item.niche)];
  return `    <section class="results" id="cases" aria-labelledby="cases-title">
      <div class="container">
        <div class="results-head">
          <h2 id="cases-title">Результаты нашей работы</h2>
          <div id="case-controls" hidden>
            <label class="sr-only" for="case-picker">Перейти к кейсу по нише</label>
            <select id="case-picker" aria-controls="cases-track">
              <option value="">Выбрать нишу</option>
${ordered.map((item, index) => `              <option value="${index}">${escapeHtml(item.category)}</option>`).join('\n')}
            </select>
            <button type="button" class="view-all" id="cases-view-toggle" aria-controls="cases-track" aria-expanded="false">Все ${ordered.length} кейсов</button>
          </div>
        </div>
        <div id="cases-scroll" hidden>
          <span id="cases-position" aria-live="polite"></span>
          <input type="range" min="0" max="${primary.length - 1}" value="0" step="1" aria-label="Прокрутить кейсы" aria-controls="cases-track">
          <button type="button" id="cases-prev" aria-label="Предыдущие кейсы" aria-controls="cases-track">${icon('prev')}</button>
          <button type="button" id="cases-next" aria-label="Следующие кейсы" aria-controls="cases-track">${icon('next')}</button>
        </div>
        <div class="projects" id="cases-track" data-featured-count="${primary.length}">
${ordered.map(renderCaseStudy).join('\n')}
        </div>
        <button type="button" class="view-all" id="cases-view-collapse" aria-controls="cases-track" hidden>Свернуть список кейсов</button>
        <p class="case-note">Результаты отдельных проектов. Итог зависит от ниши, бюджета, спроса и работы с обращениями.</p>
      </div>
    </section>`;
}

export function renderRates() {
  const rates = packages.filter(plan => plan.type === 'monthly');
  return rates.map(plan => `          <article class="rate${plan.recommended ? ' recommended' : ''}">
            <h3>${escapeHtml(plan.name)}</h3>
            <p class="rate-price">${formatMoney(plan.price)} <span>/ месяц</span></p>
            <p class="rate-limit">${escapeHtml(plan.limits)}</p>
            <p>${escapeHtml(plan.description)} ${escapeHtml(plan.included)}</p>
            <a href="#calculator" data-monthly="${escapeHtml(plan.id)}">Рассчитать бюджет ${icon('next')}</a>
          </article>`).join('\n');
}

export function buildCasesPage() {
  const page = new URL('./dist/index.html', import.meta.url);
  let html = fs.readFileSync(page, 'utf8');
  for (const [key, render] of [['CASES', renderCasesSection], ['RATES', renderRates]]) {
    const marker = new RegExp(`<!-- ${key}:START -->[\\s\\S]*?<!-- ${key}:END -->`);
    if (!marker.test(html)) throw Error(key + ' markers are missing');
    html = html.replace(marker, () => `<!-- ${key}:START -->\n${render()}\n    <!-- ${key}:END -->`);
  }
  fs.writeFileSync(page, html, 'utf8');
  console.log(`Built ${caseStudies.length} cases and ${caseStudies.reduce((sum, study) => sum + study.images.length, 0)} screenshots and monthly rates.`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) buildCasesPage();
