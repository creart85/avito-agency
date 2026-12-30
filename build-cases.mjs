import fs from 'node:fs';
import { pathToFileURL } from 'node:url';
import { caseStudies } from './dist/cases-data.js';
import { profile } from './dist/data.js';
import { renderCasePreview, renderCaseVisual } from './case-visuals.mjs';
import { renderRates } from './offer-rates.mjs';
export { renderRates };

const escapeHtml = value => String(value).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]);
const icon = name => `<svg width="20" height="20" aria-hidden="true"><use href="#i-${name}"></use></svg>`;
const text = value => value.split(/\n\n+/).map(line => `<p>${escapeHtml(line)}</p>`).join('');
const safeId = id => /^[a-z0-9-]+$/.test(id);
const figures = count => `${count} ${count === 1 ? 'снимок' : count < 5 ? 'снимка' : 'снимков'}`;
const featured = ['semitrailers', 'retail-recruitment', 'math-tutor'];
const reviewLink = className => `<a class="action ${className}" data-contact="vk" data-action="review" href="${escapeHtml(profile.vk)}" target="_blank" rel="noopener noreferrer">Получить бесплатный разбор ${icon('diagonal')}</a>`;

function renderCaseHeadingArt(study) {
  if (study.id !== 'semitrailers') return icon(study.id);
  const {src, width, height, alt} = study.images[0];
  return `<a class="case-proof" href="${src}" data-gallery="${study.galleryId}" data-gallery-index="0" aria-haspopup="dialog" aria-label="Открыть отчёт Авито по спецтехнике за апрель 2025 года">
              <span>Отчёт</span>
              <img src="${src}" width="${Number(width)}" height="${Number(height)}" loading="lazy" decoding="async" alt="${escapeHtml(alt)}">
            </a>`;
}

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
  const meta = primary
    ? `<p class="project-kind">${escapeHtml(study.kind)} · ${escapeHtml(study.period)}</p>
                <p class="project-budget">${escapeHtml(study.budget)}</p>`
    : '';
  const compact = primary && !featured.includes(study.id);
  return `        <article class="project" id="case-${study.id}" data-case-id="${study.id}"${compact ? ' data-compact' : ''} aria-label="${title}">
          <div class="project-heading">
            <a class="project-name" href="#case-${study.id}"><span class="case-badge">КЕЙС</span><h3>${title}</h3></a>
            ${renderCaseHeadingArt(study)}
          </div>
          ${renderCasePreview(study)}
          <details class="case-story">
            <summary><span>Кейс и статистика</span>${icon('diagonal')}</summary>
            <div class="project-report">
              <div class="project-copy">
                <div class="detail-intro">
                  <button class="go-to-shots" type="button" hidden>К снимкам из Авито</button>
                  ${renderCaseVisual(study)}
                </div>
                ${reviewLink('case-booking')}
                ${meta}
                <p class="report-result"><strong>${escapeHtml(primary ? study.metric : study.value + study.suffix)}</strong> — ${escapeHtml(study.label)}</p>
                <dl class="project-steps">${story}</dl>
                ${text(study.summary)}${primary ? study.details.map(text).join('') : ''}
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

const filters = {
  'retail-recruitment': 'Найм в магазины', 'math-tutor': 'Репетитор', 'online-business-lawyer': 'Онлайн-юрист',
  accounting: 'Бухгалтерия', 'medical-equipment': 'Медоборудование', 'event-entertainment': 'Праздники',
  'gates-crimea': 'Ворота и маркизы', cosmetology: 'Косметология', 'water-drilling': 'Бурение',
  'furniture-novosibirsk': 'Мебель', 'electricians-recruitment': 'Электромонтажники',
  'ozon-recruitment': 'Найм на склады', 'food-production-recruitment': 'Найм на производство',
  'industrial-equipment': 'Станки', 'web-seo': 'Сайты и SEO', 'bankruptcy-law': 'Банкротство'
};

export function renderCasesSection(studies = caseStudies) {
  if (new Set(studies.map(item => item.id)).size !== studies.length) throw Error('Duplicate case IDs');
  const primary = studies.filter(item => item.niche);
  const ordered = [...primary, ...studies.filter(item => !item.niche)];
  const cards = ordered.map(renderCaseStudy);
  if (cards.length >= featured.length) {
    cards.splice(featured.length, 0, `        <aside class="cases-invite">
          <p>Хотите добиться результата в своей нише? <strong>Обсудим ваш проект</strong></p>
          ${reviewLink('cases-review')}
        </aside>`);
  }
  return `    <section class="results" id="cases" aria-labelledby="cases-title">
      <div class="container">
        <div class="results-head">
          <h2 id="cases-title">Результаты моих клиентов</h2>
          <div id="case-controls" hidden>
            <label class="sr-only" for="case-picker">Фильтр по нише</label>
            <select id="case-picker" aria-controls="cases-track">
              <option value="">Выбрать нишу</option>
${ordered.map((item, index) => `              <option value="${index}">${escapeHtml(filters[item.id] ?? item.category)}</option>`).join('\n')}
            </select>
            <button type="button" class="view-all" id="cases-view-toggle" aria-controls="cases-track" aria-expanded="false">Все ${ordered.length} кейсов</button>
          </div>
        </div>
        <div class="projects" id="cases-track" data-featured-count="${primary.length}">
${cards.join('\n')}
        </div>
        <div class="case-more">
          <button type="button" class="view-all" id="cases-view-more" aria-controls="cases-track" hidden>Все ${ordered.length} кейсов ${icon('down')}</button>
          <button type="button" class="view-all" id="cases-view-collapse" aria-controls="cases-track" hidden>Свернуть список кейсов ${icon('up')}</button>
        </div>
        <p class="case-note">Результаты зависят от ниши, бюджета, спроса и обработки обращений.</p>
      </div>
    </section>`;
}

// Add only verified quotes with permission for the exact public attribution.
// Keep source documents and private correspondence outside the public repository.
const testimonials = [];
export function renderTestimonials(entries = testimonials) {
  const fields = ['niche', 'problem', 'result', 'quote', 'attribution'];
  const approved = entries.filter(entry => entry.verified === true && entry.approved === true &&
    fields.every(key => typeof entry[key] === 'string' && entry[key].trim())).slice(0, 3);
  if (!approved.length) return '';
  return `    <section class="client-reviews section-space" aria-labelledby="reviews-title">
      <div class="container">
        <h2 id="reviews-title">Отзывы клиентов</h2>
        <div class="reviews-grid">
${approved.map(entry => `          <article>
            <h3>${escapeHtml(entry.niche)}</h3>
            <p>${escapeHtml(entry.problem)}</p>
            <p><strong>${escapeHtml(entry.result)}</strong></p>
            <figure><blockquote>«${escapeHtml(entry.quote)}»</blockquote>
              <figcaption>${escapeHtml(entry.attribution)}</figcaption></figure>
          </article>`).join('\n')}
        </div>
      </div>
    </section>`;
}

export function buildCasesPage() {
  const page = new URL('./dist/index.html', import.meta.url);
  let html = fs.readFileSync(page, 'utf8');
  for (const [key, render] of [['CASES', renderCasesSection], ['REVIEWS', renderTestimonials], ['RATES', renderRates]]) {
    const marker = new RegExp(`<!-- ${key}:START -->[\\s\\S]*?<!-- ${key}:END -->`);
    if (!marker.test(html)) throw Error(key + ' markers are missing');
    html = html.replace(marker, () => `<!-- ${key}:START -->\n${render()}\n    <!-- ${key}:END -->`);
  }
  fs.writeFileSync(page, html, 'utf8');
  console.log(`Built ${caseStudies.length} cases and ${caseStudies.reduce((sum, study) => sum + study.images.length, 0)} screenshots and monthly rates.`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) buildCasesPage();
