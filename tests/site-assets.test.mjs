import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';

const dist = new URL('../dist/', import.meta.url);
const html = readFileSync(new URL('index.html', dist), 'utf8');

test('old client files and gallery are neither served nor referenced by the site', () => {
  for (const path of ['assets/case-studies', 'assets/cases', 'assets/creatives', 'gallery.js']) {
    assert.equal(existsSync(new URL(path, dist)), false, path);
  }
  for (const name of readdirSync(dist, { recursive: true })) {
    if (!/\.(?:js|mjs|css|html|json)$/i.test(name)) continue;
    const source = readFileSync(new URL(name.replaceAll('\\', '/'), dist), 'utf8');
    assert.doesNotMatch(source, /(?:assets\/(?:case-studies|cases|creatives)\/|gallery\.js|data-gallery)/i, name);
  }
});

test('local src, srcset and href targets resolve and both downloads are PDFs', () => {
  const files = new Set();
  for (const [, attribute, , raw] of html.matchAll(/\s(src|srcset|href)\s*=\s*(["'])(.*?)\2/gis)) {
    const targets = attribute === 'srcset' ? raw.split(',').map(s => s.trim().split(/\s+/)[0]) : [raw.trim()];
    for (const target of targets) {
      if (/^(?:#|\/\/|[a-z][\w+.-]*:)/i.test(target)) continue;
      const file = new URL(target, dist);
      file.hash = file.search = '';
      assert.ok(target && file.href.startsWith(dist.href), target);
      files.add(file.pathname.endsWith('/') ? new URL('index.html', file).href : file.href);
    }
  }
  for (const href of files) {
    const stat = statSync(new URL(href), { throwIfNoEntry: false });
    assert.ok(stat?.isFile() && stat.size, `Missing or empty file: ${href}`);
  }
  for (const name of ['avito-account-checklist.pdf', 'agency-presentation.pdf']) {
    const pdf = new URL(`assets/materials/${name}`, dist);
    assert.ok(files.has(pdf.href), `Missing link to ${name}`);
    assert.equal(readFileSync(pdf).toString('ascii', 0, 5), '%PDF-', name);
  }
});
