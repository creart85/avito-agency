import fs from 'node:fs';
import { pathToFileURL } from 'node:url';
import { caseStudies } from './dist/cases-data.js';

const escapeHtml = value => String(value).replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);
const paragraphs = text => text.split(/\n\n+/).map(part => `<p>${escapeHtml(part)}</p>`).join('');
const imageCountLabel = count => `${count} ${count === 1 ? 'снимок' : count < 5 ? 'снимка' : 'снимков'}`;

const highlights = new Map([
  ['medical-equipment', { category: 'Товары', name: 'Медоборудование' }],
  ['bankruptcy-law', { category: 'Услуги', name: 'Банкротство' }],
  ['ozon-recruitment', { category: 'Найм', name: 'Склады Ozon' }],
]);

function caseHeading(study, cover) {
  const featured = highlights.get(study.id);
  if (!featured) {
    return `<span class="case-name">${escapeHtml(study.category)}</span>
              <strong class="case-result">${escapeHtml(study.value + study.suffix)}</strong>
              <span class="case-period">${escapeHtml(study.label)}</span>`;
  }

  // The chosen screenshot records the period, volume and price together.
  // For Ozon this is the second screenshot, after the campaign was connected.
  const measurement = cover.caption.match(/(\d[\d ]* контакт(?:ов|а)) по ([\d,]+ ₽)/);
  if (!measurement) throw new Error(`Check featured case evidence for ${study.id}`);
  const period = cover.caption.split(' · ')[0];
  return `<span class="case-sector">${featured.category}<svg width="26" height="26" aria-hidden="true"><use href="./assets/brand/agency-icons.svg#cases"></use></svg></span>
              <span class="case-name">${featured.name}</span>
              <strong class="case-result">${escapeHtml(measurement[1])}</strong>
              <span class="case-period">${escapeHtml(period)} · ${escapeHtml(measurement[2])} за контакт</span>`;
}

export function renderCaseStudy(study) {
  if (!/^[a-z0-9-]+$/.test(study.id)) throw new Error(`Invalid case ID: ${study.id}`);
  const coverIndex = study.coverIndex ?? 0;
  const cover = study.images[coverIndex];
  if (!cover) throw new Error(`Missing cover for ${study.id}`);
  const detailSections = [['Задача клиента', study.task], ['Что я сделал', study.work], ['Результат в цифрах', study.result], ['Что получил клиент', study.benefit]];
  if (detailSections.some(([, value]) => !value)) throw new Error(`Incomplete story: ${study.id}`);
  const galleryLabel = `Открыть статистику Авито: ${study.category}, ${imageCountLabel(study.images.length)}`;
  return `        <article class="case" id="case-${study.id}" data-case-id="${study.id}" aria-label="${escapeHtml(study.category)}">
          <details class="case-story">
            <summary>
              ${caseHeading(study, cover)}
              <span class="case-action"><span class="case-open">Смотреть кейс</span><span class="case-close">Свернуть кейс</span><span aria-hidden="true">↓</span></span>
            </summary>
            <div class="case-story-body">
              <p>${escapeHtml(study.summary)}</p>
              ${detailSections.map(([label, value]) => `<h3>${label}</h3>${paragraphs(value)}`).join('')}
              <p class="case-source">${escapeHtml(study.note)}</p>
            </div>
          </details>
          <a class="case-preview" href="${escapeHtml(cover.src)}" data-gallery="${escapeHtml(study.galleryId)}" data-gallery-index="${coverIndex}" aria-haspopup="dialog" aria-label="${escapeHtml(galleryLabel)}">
            <img src="${escapeHtml(cover.src)}" width="${cover.width}" height="${cover.height}" loading="lazy" decoding="async" alt="${escapeHtml(cover.alt)}">
            <span>Статистика Авито <span>${imageCountLabel(study.images.length)} ↗</span></span>
          </a>
        </article>`;
}

export function renderCasesSection(studies = caseStudies) {
  const byId = new Map(studies.map(study => [study.id, study]));
  if (byId.size !== studies.length) throw new Error('Duplicate case IDs');
  const featured = [...highlights.keys()].filter(id => byId.has(id)).map(id => byId.get(id));
  const ordered = [...featured, ...studies.filter(study => !highlights.has(study.id))];
  return `    <section class="cases-section cases-section--detailed" id="cases" aria-labelledby="cases-title"><div class="container">
      <div class="cases-heading">
        <div>
          <p class="section-label">02 / Результаты</p>
          <h2 id="cases-title">Кейсы на Авито</h2>
          <p class="cases-intro">Товары, услуги и найм. Цифры из кабинетов Авито.</p>
        </div>
        <button class="case-view-toggle" type="button" id="cases-view-toggle" aria-controls="cases-track" aria-expanded="false" hidden>Все ${ordered.length} кейсов</button>
      </div>
      <svg class="cases-route" viewBox="0 0 1260 42" preserveAspectRatio="none" fill="none" aria-hidden="true">
        <path d="M12 27 Q169 1 381 23 T676 26 T859 25 T1248 8" stroke="#80b8c2" stroke-width="2"/>
        <g fill="#edf3f7" stroke-width="2.5">
          <circle cx="35" cy="23.6" r="4.6" stroke="#438e99"/>
          <circle cx="465" cy="30.6" r="4.6" stroke="#6e9ecb"/>
          <circle cx="891" cy="27.3" r="4.6" stroke="#d19b54"/>
        </g>
      </svg>
      <div id="case-controls" hidden>
        <label for="case-picker">Перейти к кейсу по нише</label>
        <select id="case-picker" aria-controls="cases-track">
          <option value="">Выберите нишу</option>
${ordered.map((study, index) => `          <option value="${index}">${escapeHtml(study.category)}</option>`).join('\n')}
        </select>
      </div>
      <div class="cases-track" id="cases-track" data-featured-count="${featured.length}">
${ordered.map(renderCaseStudy).join('\n')}
      </div>
      <div id="cases-end" hidden>
        <button class="case-view-toggle" type="button" id="cases-view-collapse" aria-controls="cases-track">Свернуть список кейсов</button>
        <p>Показатели относятся к указанным периодам. Данные о продажах, договорах, доходе и закрытии вакансий предоставили клиенты.</p>
      </div>
    </div></section>`;
}

export function buildCasesPage() {
  const page = new URL('./dist/index.html', import.meta.url);
  const original = fs.readFileSync(page, 'utf8');
  const marker = /<!-- CASES:START -->[\s\S]*?<!-- CASES:END -->/;
  if (!marker.test(original)) throw new Error('Cases section markers are missing');
  const replacement = `<!-- CASES:START -->\n${renderCasesSection()}\n    <!-- CASES:END -->`;
  fs.writeFileSync(page, original.replace(marker, replacement), 'utf8');
  console.log(`Built ${caseStudies.length} cases and ${caseStudies.reduce((sum, study) => sum + study.images.length, 0)} screenshots.`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) buildCasesPage();
